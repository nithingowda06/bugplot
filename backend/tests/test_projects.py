import asyncio
from uuid import UUID, uuid4

import pytest
from sqlalchemy import text

from app.db.session import engine
from app.services.url_validation_service import normalize_url
from test_dashboard import api, create


def payload(name="Public Shop", **changes):
    return {
        "name": name, "website_url": "https://EXAMPLE.COM:443/store#section",
        "environment": {"name": "Production", "base_url": "https://example.com/store", "environment_type": "production"},
        "application_type": "ecommerce", "tags": ["Store", "Core"], "creation_key": str(uuid4()),
        "authorization_confirmed": True, **changes,
    }


@pytest.mark.parametrize("url", [
    "http://127.0.0.1", "http://127.1", "http://0x7f000001", "http://2130706433",
    "https://[::1]", "http://[::ffff:192.168.1.1]", "http://169.254.169.254",
    "http://localhost", "http://foo.localhost", "https://user:pass@example.com",
    "ftp://example.com", "file:///tmp/index", "https://example.com\\foo", "https://example.com:0",
])
def test_rejects_unsafe_or_ambiguous_urls(url):
    with pytest.raises(ValueError):
        normalize_url(url)


def test_normalizes_public_urls_without_network():
    assert normalize_url("https://BÜCHER.de:443/shop?q=one#menu") == "https://xn--bcher-kva.de/shop?q=one"
    assert normalize_url("https://[2606:4700:4700::1111]:443") == "https://[2606:4700:4700::1111]/"


@pytest.mark.asyncio
async def test_project_creation_listing_isolation_and_lifecycle(api):
    client, users, (owner, outsider, viewer, _) = api
    workspace = await create(client, owner, "Project team")
    base = f"workspaces/{workspace['id']}/projects"
    data = payload()
    assert (await client.post(base, json=data)).status_code == 401
    assert (await client.post(base, headers=outsider, json=data)).status_code == 404
    assert (await client.post(base, headers=owner, json=payload(website_url="http://10.0.0.1"))).status_code == 422
    assert (await client.post(base, headers=owner, json=payload(authorization_confirmed=False))).status_code == 422
    first, retry = await asyncio.gather(*[client.post(base, headers=owner, json=data) for _ in range(2)])
    assert first.status_code == retry.status_code == 201, first.text
    row = first.json()
    assert retry.json()["id"] == row["id"]
    assert row["verification_status"] == "unverified"
    assert row["website_url"] == "https://example.com/store"
    path = f"projects/{row['id']}"
    assert (await client.get(path, headers=outsider)).status_code == 404
    assert (await client.post(base, headers=owner, json=payload("Second project"))).status_code == 201
    listing = (await client.get(base, params={"limit":1,"sort":"name_asc","tag":"STORE","environment_type":"production"}, headers=owner)).json()
    assert listing["has_more"] and listing["summary"]["active"] == 2
    assert (await client.get(base, params={"q":"Public Shop"}, headers=owner)).json()["items"][0]["id"] == row["id"]
    assert (await client.get("search", params={"q":"Public Shop"}, headers=outsider)).json()["items"] == []
    assert (await client.get("search", params={"q":"Public Shop"}, headers=owner)).json()["items"][0]["type"] == "project"
    async with engine.begin() as conn:
        await conn.execute(text("INSERT INTO workspace_members (id, workspace_id, user_id, role, joined_at) VALUES (:id,:w,:u,'viewer',now())"),
                           {"id":uuid4(),"w":UUID(workspace["id"]),"u":users[2]})
    assert (await client.get(path, headers=viewer)).status_code == 200
    assert (await client.patch(path, headers=viewer, json={"name":"Forbidden"})).status_code == 403
    assert (await client.patch(path, headers=owner, json={"created_by":str(users[1])})).status_code == 422
    assert (await client.patch(path, headers=owner, json={"name":"Updated Shop"})).json()["name"] == "Updated Shop"
    assert (await client.post(path+"/archive", headers=viewer)).status_code == 403
    assert (await client.post(path+"/archive", headers=owner)).json()["status"] == "archived"
    assert (await client.patch(path, headers=owner, json={"name":"Archived edit"})).status_code == 409
    assert (await client.post(path+"/restore", headers=owner)).json()["status"] == "active"
    dashboard = (await client.get("dashboard/overview", headers=owner, params={"workspace_id":workspace["id"]})).json()
    assert dashboard["metrics"]["total_websites"]["value"] == 2
    assert dashboard["metrics"]["total_test_runs"]["value"] is None
    assert (await client.get("dashboard/getting-started", headers=owner)).json()["website_added"]


@pytest.mark.asyncio
async def test_environment_rules_configuration_activity_and_tags(api):
    client, _, (owner, outsider, *_) = api
    workspace = await create(client, owner)
    base = f"workspaces/{workspace['id']}/projects"
    project = (await client.post(base, headers=owner, json=payload())).json()
    other = (await client.post(base, headers=owner, json=payload("Other project"))).json()
    path = f"projects/{project['id']}"
    envs = path+"/environments"
    primary = (await client.get(envs, headers=owner)).json()["items"][0]
    primary_path = f"{envs}/{primary['id']}"
    assert (await client.post(primary_path+"/archive", headers=owner)).status_code == 409
    assert (await client.get(primary_path, headers=outsider)).status_code == 404
    assert (await client.get(f"projects/{other['id']}/environments/{primary['id']}", headers=owner)).status_code == 404
    body = {"name":"Staging","base_url":"https://staging.example.com","environment_type":"staging"}
    created = await client.post(envs, headers=owner, json=body)
    assert created.status_code == 201, created.text
    secondary_path = f"{envs}/{created.json()['id']}"
    assert (await client.post(envs, headers=owner, json={**body,"name":"staging"})).status_code == 409
    assert (await client.post(secondary_path+"/set-default", headers=owner)).json()["is_default"]
    assert (await client.post(secondary_path+"/archive", headers=owner)).json()["status"] == "archived"
    assert (await client.get(primary_path, headers=owner)).json()["is_default"]
    assert (await client.post(secondary_path+"/restore", headers=owner)).json()["status"] == "active"
    assert (await client.patch(primary_path, headers=owner, json={"verification_status":"verified"})).status_code == 422
    async with engine.begin() as conn:
        await conn.execute(text("UPDATE project_environments SET verification_status='verified', verified_at=now() WHERE id=:id"),
                           {"id":UUID(primary["id"])})
    changed = await client.patch(primary_path, headers=owner, json={"base_url":"https://other.example.com"})
    assert changed.json()["verification_status"] == "unverified" and changed.json()["verified_at"] is None
    assert (await client.patch(path+"/testing-preferences", headers=owner, json={"max_concurrency":9})).status_code == 422
    assert (await client.patch(path+"/testing-preferences", headers=owner, json={"max_pages":50})).json()["max_pages"] == 50
    assert (await client.patch(path+"/scope", headers=owner, json={"allowed_http_methods":["DELETE"]})).status_code == 422
    assert (await client.patch(path+"/scope", headers=owner, json={"allowed_origins":["https://other.example.com"]})).json()["allowed_origins"] == ["https://other.example.com"]
    tag = (await client.post(path+"/tags", headers=owner, json={"name":"New tag"})).json()
    assert (await client.delete(path+"/tags/"+tag["id"], headers=owner)).status_code == 204
    activity = (await client.get(path+"/activity", headers=owner)).json()["items"]
    assert {"environment.default_changed","testing_preferences.updated","testing_scope.updated","tag.removed"} <= {row["event_type"] for row in activity}


@pytest.mark.asyncio
async def test_draft_conversion_is_transactional_and_idempotent(api):
    client, _, (owner, *_) = api
    workspace = await create(client, owner)
    draft_path = "onboarding/website-draft"
    response = await client.patch("onboarding/website", headers=owner,
                                  json={"url":"https://example.com","name":"Onboarding draft"})
    assert response.status_code == 200, response.text
    assert (await client.get(draft_path, headers=owner)).json()["draft"]["name"] == "Onboarding draft"
    invalid = {**payload(), "workspace_id":workspace["id"],"environment":{"name":"Bad","base_url":"http://localhost"}}
    assert (await client.post(draft_path+"/convert", headers=owner, json=invalid)).status_code == 422
    assert (await client.get(draft_path, headers=owner)).json()["draft"] is not None
    assert (await client.get(f"workspaces/{workspace['id']}/projects", headers=owner)).json()["summary"]["total"] == 0
    data = {**payload("Converted draft"), "workspace_id":workspace["id"]}
    a,b = await asyncio.gather(*[client.post(draft_path+"/convert", headers=owner, json=data) for _ in range(2)])
    assert a.status_code == b.status_code == 201, a.text
    assert a.json()["id"] == b.json()["id"]
    assert (await client.get(draft_path, headers=owner)).json()["draft"] is None


@pytest.mark.asyncio
async def test_late_project_creation_failure_rolls_back(api, monkeypatch):
    from app.services import project_service

    client, _, (owner, *_) = api
    workspace = await create(client, owner)
    base = f"workspaces/{workspace['id']}/projects"

    async def fail(*args, **kwargs):
        raise RuntimeError("Injected failure after project and environment inserts")

    with monkeypatch.context() as patch:
        patch.setattr(project_service, "event", fail)
        with pytest.raises(RuntimeError, match="Injected failure"):
            await client.post(base, headers=owner, json=payload())
    result = (await client.get(base, headers=owner)).json()
    assert result["summary"]["total"] == 0 and result["items"] == []
