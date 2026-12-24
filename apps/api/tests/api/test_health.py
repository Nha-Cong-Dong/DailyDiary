import pytest

pytestmark = pytest.mark.anyio


async def test_health_ok(anon):
    r = await anon.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "db": "ok"}


async def test_cors_allows_frontend_origin_with_credentials(anon):
    r = await anon.get("/health")
    assert r.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert r.headers["access-control-allow-credentials"] == "true"


async def test_cors_rejects_unknown_origin(anon):
    r = await anon.get("/health", headers={"Origin": "http://evil.example"})
    assert "access-control-allow-origin" not in r.headers


async def test_health_returns_503_quickly_when_db_is_down(app, anon):
    import time

    from app.db.client import get_db, make_client

    dead = make_client("mongodb://127.0.0.1:1/?serverSelectionTimeoutMS=500")
    app.dependency_overrides[get_db] = lambda: dead["x"]
    start = time.perf_counter()
    r = await anon.get("/health")
    await dead.close()
    assert r.status_code == 503
    assert r.json()["error"]["code"] == "DB_UNAVAILABLE"
    assert time.perf_counter() - start < 5


async def test_openapi_hidden_in_production_but_schema_still_exportable(monkeypatch):
    from httpx import ASGITransport, AsyncClient

    from app.core.config import settings
    from app.main import create_app

    monkeypatch.setattr(settings, "env", "production")
    monkeypatch.setattr(settings, "dev_login", False)
    monkeypatch.setattr(settings, "session_secret", "x" * 48)  # CI không có .env
    prod = create_app()
    async with AsyncClient(transport=ASGITransport(app=prod), base_url="http://test") as client:
        assert (await client.get("/openapi.json")).status_code == 404
        assert (await client.get("/docs")).status_code == 404
    assert "/entries/{day}" in prod.openapi()["paths"]  # npm run gen:api vẫn chạy
