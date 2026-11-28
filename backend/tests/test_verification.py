import base64
from uuid import UUID

import pytest
from sqlalchemy import text

from app.core.config import get_settings
from app.db.session import engine
from app.services import verification_service as service
from test_dashboard import api, create
from test_projects import payload


async def setup(client, owner):
    workspace = await create(client, owner)
    response = await client.post(f"workspaces/{workspace['id']}/projects", headers=owner, json=payload())
    assert response.status_code == 201, response.text
    project = response.json()
    response = await client.get(f"projects/{project['id']}/environments", headers=owner)
    env = response.json()["items"][0]
    return workspace, project, env, f"projects/{project['id']}/environments/{env['id']}"


async def declare(client, headers, path):
    response = await client.post(path + "/authorization", headers=headers, json={"confirmed": True})
    assert response.status_code == 200, response.text


async def challenge(client, headers, path, method="dns"):
    response = await client.post(path + "/verification/challenges", headers=headers, json={"method": method})
    assert response.status_code == 201, response.text
    return response.json()


async def reset_cooldown(env):
    async with engine.begin() as conn:
        await conn.execute(text("UPDATE project_environments SET last_verification_attempt_at=NULL WHERE id=:id"),
                           {"id": UUID(env["id"])})


@pytest.mark.asyncio
async def test_dns_failure_success_revoke_and_history(api, monkeypatch):
    client, _, (owner, other, *_) = api
    workspace, project, env, path = await setup(client, owner)
    url = path + "/verification"
    assert not (await client.get(url, headers=owner)).json()["eligibility"]["eligible"]
    assert (await client.get(url, headers=other)).status_code == 404
    assert (await client.post(url+"/challenges", headers=owner, json={"method":"dns"})).status_code == 409
    await declare(client, owner, path)
    item = await challenge(client, owner, path)
    assert item["proof"]["record_name"] == "_bugpilot-verification.example.com"
    token = item["proof"]["value"].split("=", 1)[1]
    assert len(base64.urlsafe_b64decode(token + "=")) == 32
    detail = (await client.get(url+"/challenges/"+item["id"], headers=owner)).json()
    assert "token_hash" not in detail and "proof" not in detail

    async def wrong(origin):
        return [b"incorrect"]

    monkeypatch.setattr(service, "txt_tokens", wrong)
    attempt = url + "/challenges/" + item["id"] + "/verify"
    response = await client.post(attempt, headers=owner)
    assert response.status_code == 200, response.text
    assert response.json()["status"] == "failed"
    assert (await client.post(attempt, headers=owner)).status_code == 429
    await reset_cooldown(env)

    async def correct(origin):
        return [token.encode()]

    monkeypatch.setattr(service, "txt_tokens", correct)
    result = await client.post(attempt, headers=owner)
    assert result.status_code == 200, result.text
    assert result.json()["status"] == "verified"
    state = (await client.get(url, headers=owner)).json()
    assert state["status"] == "verified" and state["eligibility"]["eligible"]
    assert (await client.get(f"projects/{project['id']}", headers=owner)).json()["verification_status"] == "verified"
    assert (await client.get("dashboard/overview", headers=owner, params={"workspace_id":workspace["id"]})).json()["metrics"]["verified_projects"]["value"] == 1
    assert [row["status"] for row in (await client.get(url+"/history", headers=owner)).json()["items"]] == ["verified", "failed"]
    assert (await client.post(url+"/revoke", headers=other)).status_code == 404
    assert (await client.post(url+"/revoke", headers=owner)).json()["status"] == "revoked"
    assert not (await client.get(url, headers=owner)).json()["eligibility"]["eligible"]
    assert (await client.post(path+"/authorization/revoke", headers=owner)).json()["authorized"] is False


@pytest.mark.asyncio
async def test_replacement_expiration_cross_environment_and_role(api, monkeypatch):
    client, users, (owner, _, viewer, *_) = api
    workspace, project, env, path = await setup(client, owner)
    await declare(client, owner, path)
    envs = f"projects/{project['id']}/environments"
    secondary = (await client.post(envs, headers=owner, json={"name":"Backup","base_url":"https://other.example.com/"})).json()
    async with engine.begin() as conn:
        from uuid import uuid4
        await conn.execute(text("INSERT INTO workspace_members (id,workspace_id,user_id,role,joined_at) VALUES (:id,:w,:u,'viewer',now())"),
                           {"id":uuid4(),"w":UUID(workspace["id"]),"u":users[2]})
    assert (await client.get(path+"/verification", headers=viewer)).status_code == 200
    assert (await client.post(path+"/verification/challenges", headers=viewer,json={"method":"dns"})).status_code == 403
    assert (await client.post(path+"/verification/challenges", headers=owner,json={"method":"file"})).status_code == 503
    a = await challenge(client, owner, path)
    b = await challenge(client, owner, path)
    assert a["proof"] != b["proof"]
    old = path+"/verification/challenges/"+a["id"]
    assert (await client.post(old+"/verify", headers=owner)).status_code == 409
    assert (await client.get(f"{envs}/{secondary['id']}/verification/challenges/{b['id']}", headers=owner)).status_code == 404
    async with engine.begin() as conn:
        await conn.execute(text("UPDATE website_verification_challenges SET expires_at=now()-interval '1 hour' WHERE id=:id"), {"id":UUID(b["id"])})
    assert (await client.get(path+"/verification", headers=owner)).json()["status"] == "expired"
    assert (await client.post(path+"/verification/challenges/"+b["id"]+"/verify", headers=owner)).status_code == 409
    latest = await challenge(client, owner, path)
    assert (await client.patch(path, headers=owner,json={"base_url":"https://new.example.com/"})).status_code == 200
    state = (await client.get(path+"/verification", headers=owner)).json()
    assert state["status"] == "unverified" and not state["authorized"]
    assert (await client.post(path+"/verification/challenges/"+latest["id"]+"/verify", headers=owner)).status_code == 409
    await declare(client, owner, path)
    monkeypatch.setattr(get_settings(), "verification_challenges_per_hour", 1)
    assert (await client.post(path+"/verification/challenges",headers=owner,json={"method":"dns"})).status_code == 429


@pytest.mark.asyncio
async def test_expired_verification_is_excluded_before_status_refresh(api, monkeypatch):
    client, _, (owner, *_) = api
    workspace, project, env, path = await setup(client, owner)
    await declare(client, owner, path)
    item = await challenge(client, owner, path)
    async def publish(origin):
        return [item["proof"]["value"].split("=",1)[1].encode()]
    monkeypatch.setattr(service, "txt_tokens", publish)
    response = await client.post(path+"/verification/challenges/"+item["id"]+"/verify", headers=owner)
    assert response.json()["status"] == "verified"
    async with engine.begin() as conn:
        await conn.execute(text("UPDATE project_environments SET verification_expires_at=now()-interval '1 hour' WHERE id=:id"),
                           {"id":UUID(env["id"])})
    assert (await client.get(f"projects/{project['id']}", headers=owner)).json()["verification_status"] == "expired"
    assert (await client.get(path+"/verification", headers=owner)).json()["status"] == "expired"
    inbox = (await client.get("notifications", headers=owner)).json()["items"]
    assert any(row["type"] == "verification.expired" for row in inbox)


@pytest.mark.asyncio
@pytest.mark.parametrize("method", ["meta", "file"])
async def test_bounded_http_methods_with_injected_proof(api, monkeypatch, method):
    client, _, (owner, *_) = api
    _, _, _, path = await setup(client, owner)
    await declare(client, owner, path)
    monkeypatch.setattr(get_settings(), "verification_http_enabled", True)
    item = await challenge(client, owner, path, method)

    async def present(origin, *, file):
        assert origin == "https://example.com" and file == (method == "file")
        value = item["proof"]["value"]
        return (value + "\n" if file else f"<html><head>{value}</head></html>").encode()

    monkeypatch.setattr(service, "fetch_proof", present)
    response = await client.post(path+"/verification/challenges/"+item["id"]+"/verify", headers=owner)
    assert response.status_code == 200, response.text
    assert response.json()["status"] == "verified"


@pytest.mark.asyncio
async def test_inflight_proof_cannot_verify_changed_origin(api, monkeypatch):
    import asyncio

    client, _, (owner, *_) = api
    _, _, _, path = await setup(client, owner)
    await declare(client, owner, path)
    item = await challenge(client, owner, path)
    entered = asyncio.Event()
    resumed = asyncio.Event()

    async def pause(method, origin, expected):
        entered.set()
        await resumed.wait()

    monkeypatch.setattr(service, "check_proof", pause)
    checking = asyncio.create_task(client.post(path+"/verification/challenges/"+item["id"]+"/verify", headers=owner))
    try:
        await asyncio.wait_for(entered.wait(), timeout=5)
        updated = await client.patch(path, headers=owner, json={"base_url": "https://changed.example.com"})
        assert updated.status_code == 200, updated.text
    finally:
        resumed.set()
    assert (await checking).status_code == 409
    state = (await client.get(path+"/verification", headers=owner)).json()
    assert state["status"] == "unverified" and not state["eligibility"]["eligible"]
    assert (await client.get(path+"/verification/history", headers=owner)).json()["items"][0]["status"] == "cancelled"


@pytest.mark.asyncio
async def test_transaction_rolls_back_when_success_audit_fails(api, monkeypatch):
    client, _, (owner, *_) = api
    _, _, _, path = await setup(client, owner)
    await declare(client, owner, path)
    item = await challenge(client, owner, path)
    saved = service.audit

    async def publish(origin):
        return [item["proof"]["value"].split("=", 1)[1].encode()]

    async def fail_success(*args, **kwargs):
        if args[-1] == "verification.succeeded":
            raise RuntimeError("Injected verification audit failure")
        await saved(*args, **kwargs)

    monkeypatch.setattr(service, "txt_tokens", publish)
    monkeypatch.setattr(service, "audit", fail_success)
    with pytest.raises(RuntimeError, match="Injected verification audit failure"):
        await client.post(path+"/verification/challenges/"+item["id"]+"/verify", headers=owner)
    state = (await client.get(path+"/verification", headers=owner)).json()
    assert state["status"] == "pending" and not state["eligibility"]["eligible"]
