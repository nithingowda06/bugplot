"""Integration tests for a disposable PostgreSQL database migrated through 0003."""
from datetime import datetime, timezone
from uuid import uuid4

import httpx
import pytest
import pytest_asyncio
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import Encoding, NoEncryption, PrivateFormat
from jose import jwt
from sqlalchemy import text

from app.core import security
from app.db.session import engine
from app.main import app


@pytest_asyncio.fixture
async def api(monkeypatch):
    assert security.settings.app_env == "test", "Use APP_ENV=test with a disposable PostgreSQL database"
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    pem = key.private_bytes(Encoding.PEM, PrivateFormat.PKCS8, NoEncryption())
    from jose import jwk

    jwks = security.JWKSResponse(keys=[{
        **jwk.construct(pem, "RS256").to_dict(), "kid": "test", "alg": "RS256",
    }])

    async def keys(force=False):
        return jwks

    monkeypatch.setattr(security, "fetch_jwks", keys)
    users = [uuid4() for _ in range(4)]
    async with engine.begin() as connection:
        await connection.execute(text("CREATE SCHEMA IF NOT EXISTS auth"))
        await connection.execute(text("""
            CREATE TABLE IF NOT EXISTS auth.users (
                id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz,
                raw_user_meta_data jsonb NOT NULL DEFAULT '{}'
            )
        """))
        for index, user in enumerate(users):
            values = {"id": user, "email": f"user-{user}@example.com", "name": f"Test user {index}"}
            await connection.execute(text("""
                INSERT INTO auth.users (id, email, email_confirmed_at)
                VALUES (:id, :email, now())
            """), values)
            await connection.execute(text("""
                INSERT INTO profiles (id, email, full_name) VALUES (:id, :email, :name)
                ON CONFLICT (id) DO UPDATE SET full_name = excluded.full_name
            """), values)

    def headers(user):
        now = int(datetime.now(timezone.utc).timestamp())
        token = jwt.encode({
            "sub": str(user), "email": f"user-{user}@example.com", "iss": security.settings.supabase_jwt_issuer,
            "aud": security.settings.supabase_jwt_audience, "iat": now, "exp": now + 300,
        }, pem, algorithm="RS256", headers={"kid": "test"})
        return {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test/api/v1") as client:
        yield client, users, [headers(user) for user in users]
    async with engine.begin() as connection:
        for user in users:
            await connection.execute(text("""
                DELETE FROM activity_logs WHERE workspace_id IN (SELECT id FROM workspaces WHERE owner_id=:id)
            """), {"id": user})
            await connection.execute(text("DELETE FROM activity_logs WHERE actor_user_id=:id"), {"id": user})
            await connection.execute(text("DELETE FROM profiles WHERE id=:id"), {"id": user})
            await connection.execute(text("DELETE FROM auth.users WHERE id=:id"), {"id": user})


async def create(client, headers, name="Test workspace", key=None):
    response = await client.post("workspaces", headers=headers, json={
        "name": name, "creation_key": str(key or uuid4()), "workspace_type": "team",
    })
    assert response.status_code == 201, response.text
    return response.json()


@pytest.mark.asyncio
async def test_dashboard_authentication_and_isolation(api):
    client, _, (owner, stranger, *_rest) = api
    assert (await client.get("dashboard/overview")).status_code == 401
    assert (await client.get("dashboard/overview", headers={"Authorization": "Bearer bad"})).status_code == 401
    workspace = await create(client, owner)
    params = {"workspace_id": workspace["id"]}
    response = await client.get("dashboard/overview", params=params, headers=owner)
    assert response.json()["workspace"]["id"] == workspace["id"]
    assert response.json()["metrics"]["total_websites"]["value"] is None
    assert (await client.get("dashboard/overview", params=params, headers=stranger)).status_code == 404
    assert (await client.get(f"workspaces/{workspace['id']}/members", headers=stranger)).status_code == 404
    assert (await client.get("dashboard/activity", params=params, headers=stranger)).status_code == 404
    checklist = (await client.get("dashboard/getting-started", headers=owner)).json()
    assert checklist["email_verified"] and checklist["workspace_created"]
    assert not checklist["website_added"]


@pytest.mark.asyncio
async def test_workspace_create_switch_settings_and_preferences(api):
    import asyncio

    client, _, (owner, stranger, *_rest) = api
    key = uuid4()
    workspace, retry = await asyncio.gather(
        create(client, owner, key=key), create(client, owner, key=key),
    )
    assert workspace["id"] == retry["id"]
    assert workspace["role"] == "owner"
    another = await create(client, owner)
    assert workspace["slug"] != another["slug"]
    path = f"workspaces/{another['id']}"
    assert (await client.post(f"{path}/switch", headers=stranger)).status_code == 404
    assert (await client.post(f"{path}/switch", headers=owner)).status_code == 200
    prefs = await client.patch("users/me/ui-preferences", headers=owner, json={
        "theme": "dark", "default_workspace_id": workspace["id"],
        "sidebar_collapsed": True, "getting_started_dismissed": True,
    })
    assert prefs.status_code == 200, prefs.text
    persisted = (await client.get("users/me/ui-preferences", headers=owner)).json()
    assert persisted["active_workspace_id"] == another["id"]
    assert persisted["default_workspace_id"] == workspace["id"]
    assert persisted["theme"] == "dark" and persisted["sidebar_collapsed"] and persisted["getting_started_dismissed"]
    assert (await client.patch("users/me/ui-preferences", headers=stranger,
                               json={"default_workspace_id": workspace["id"]})).status_code == 404
    assert (await client.patch(path, headers=owner, json={"owner_id": str(uuid4())})).status_code == 422
    updated = await client.patch(path, headers=owner, json={"name": "Renamed team", "timezone": "Asia/Kolkata"})
    assert updated.status_code == 200, updated.text
    assert updated.json()["name"] == (await client.get(path, headers=owner)).json()["name"] == "Renamed team"
    activity = (await client.get(f"{path}/activity", headers=owner)).json()["items"]
    assert {item["event_type"] for item in activity} == {"workspace.created", "workspace.updated"}
    assert activity[0]["metadata"]["changed_fields"] == ["name", "timezone"]


@pytest.mark.asyncio
async def test_rbac_archive_restore_and_last_workspace(api):
    client, users, (owner, admin, viewer, outsider) = api
    entry = await create(client, owner)
    path = f"workspaces/{entry['id']}"
    async with engine.begin() as connection:
        for index, role in ((1, "admin"), (2, "viewer")):
            await connection.execute(text("""
                INSERT INTO workspace_members (id, workspace_id, user_id, role, joined_at)
                VALUES (:id, :workspace, :user, :role, now())
            """), {"id": uuid4(), "workspace": entry["id"], "user": users[index], "role": role})
    assert (await client.patch(path, headers=owner, json={"description": "Owner edit"})).status_code == 200
    assert (await client.patch(path, headers=admin, json={"description": "Admin edit"})).status_code == 200
    assert (await client.patch(path, headers=viewer, json={"description": "Viewer edit"})).status_code == 403
    assert (await client.get(path, headers=outsider)).status_code == 404
    members = (await client.get(f"{path}/members", headers=viewer)).json()["items"]
    assert sum(item["email"] is not None for item in members) == 1
    assert (await client.post(f"{path}/archive", headers=admin, json={})).status_code == 403
    assert (await client.post(f"{path}/archive", headers=owner, json={})).status_code == 409
    replacement = await create(client, owner, "Replacement workspace")
    archived = await client.post(f"{path}/archive", headers=owner,
                                 json={"replacement_workspace_id": replacement["id"]})
    assert archived.status_code == 200, archived.text
    assert archived.json()["status"] == "archived"
    assert (await client.post(f"{path}/switch", headers=owner)).status_code == 409
    assert (await client.patch(path, headers=owner, json={"name": "Archived edit"})).status_code == 409
    prefs = (await client.get("users/me/ui-preferences", headers=owner)).json()
    assert prefs["active_workspace_id"] == replacement["id"]
    assert (await client.post(f"{path}/restore", headers=admin)).status_code == 403
    restored = await client.post(f"{path}/restore", headers=owner)
    assert restored.status_code == 200 and restored.json()["status"] == "active"
    activity = (await client.get(f"{path}/activity", headers=owner)).json()["items"]
    assert {"workspace.archived", "workspace.restored", "membership.changed"} <= {item["event_type"] for item in activity}


@pytest.mark.asyncio
async def test_notifications_and_search(api):
    client, _, (owner, other, *_rest) = api
    workspace = await create(client, owner, "Private Cypress Studio")
    results = await client.get("search", params={"q": "Cypress"}, headers=owner)
    assert results.json()["items"][0]["href"].endswith(workspace["id"])
    results = await client.get("search", params={"q": "Cypress"}, headers=other)
    assert results.json()["items"] == []
    notifications = (await client.get("notifications", headers=owner)).json()["items"]
    item = next(entry for entry in notifications if entry["type"] == "workspace.created")
    assert (await client.patch(f"notifications/{item['id']}/read", headers=other)).status_code == 404
    assert (await client.patch(f"notifications/{item['id']}/read", headers=owner)).status_code == 200
    assert (await client.post("notifications/read-all", headers=owner)).status_code == 200
    assert (await client.get("notifications/unread-count", headers=owner)).json() == {"count": 0}
    assert (await client.get("notifications/unread-count", headers=other)).json() == {"count": 1}


@pytest.mark.asyncio
async def test_onboarding_workspace_and_completion(api):
    client, _, (owner, other, *_rest) = api
    assert (await client.get("onboarding/status", headers=owner)).status_code == 200
    assert (await client.post("onboarding/complete", headers=owner, json={})).status_code == 409
    for headers in (owner, other):
        for path, data in [
            ("personal-information", {"full_name": "QA Engineer", "professional_role": "QA", "experience_level": "senior"}),
            ("organization", {"workspace_name": "Shared display name", "workspace_slug": "same-slug",
                              "role_in_organization": "QA", "team_size": "small"}),
            ("testing-preferences", {"test_types": ["functional"], "browsers": ["chromium"],
                                     "viewports": ["desktop"], "test_frequency": "manual"}),
        ]:
            response = await client.patch(f"onboarding/{path}", headers=headers, json=data)
            assert response.status_code == 200, response.text
        response = await client.post("onboarding/complete", headers=headers, json={"confirm": True})
        assert response.status_code == 200, response.text
        assert (await client.get("users/me", headers=headers)).json()["onboarding_completed"]
    first = (await client.get("workspaces", headers=owner)).json()[0]
    second = (await client.get("workspaces", headers=other)).json()[0]
    assert first["id"] != second["id"] and first["slug"] != second["slug"]


@pytest.mark.asyncio
async def test_event_preferences_and_database_rls(api):
    client, _, (owner, *_rest) = api
    original = await client.get("notifications", headers=owner)
    assert [item["type"] for item in original.json()["items"]] == ["account.welcome"]
    response = await client.patch("users/me/ui-preferences", headers=owner, json={
        "notification_preferences": {"workspace_updates": False, "onboarding_updates": True},
    })
    assert response.status_code == 200
    workspace = await create(client, owner)
    path = f"workspaces/{workspace['id']}"
    assert (await client.patch(path, headers=owner, json={"description": "Activity only"})).status_code == 200
    inbox = (await client.get("notifications", headers=owner)).json()["items"]
    assert [item["type"] for item in inbox] == ["account.welcome"]
    async with engine.begin() as connection:
        rows = await connection.execute(text("""
            SELECT relname, relrowsecurity FROM pg_class
            WHERE oid IN ('workspaces'::regclass, 'workspace_members'::regclass,
                          'activity_logs'::regclass, 'notifications'::regclass, 'user_preferences'::regclass)
        """))
        flags = dict(rows.tuples().all())
        assert len(flags) == 5 and all(flags.values())
