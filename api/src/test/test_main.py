import importlib

import pytest
from fastapi.testclient import TestClient

import src.main as main_module
from src.adapters.routers import (
    config_router,
    rail_handlers_router,
    schedules_router,
    tfl_handlers_router,
)
from src.adapters.routers.tfl import station_codes_router

DEFAULT_ORIGIN = "http://localhost:3000"
CUSTOM_ORIGIN = "https://dashboard.example.com"


def _preflight(client, origin):
    return client.options(
        "/config",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
        },
    )


@pytest.fixture
def load_app(monkeypatch):
    """Reload src.main with a given APP_URL (None = unset), ignoring any .env."""

    def _load(app_url=None):
        monkeypatch.setattr("dotenv.load_dotenv", lambda *a, **k: False)
        if app_url is None:
            monkeypatch.delenv("APP_URL", raising=False)
        else:
            monkeypatch.setenv("APP_URL", app_url)
        return importlib.reload(main_module)

    yield _load
    monkeypatch.undo()
    importlib.reload(main_module)


@pytest.fixture
def app(load_app):
    return load_app(None).app


@pytest.fixture
def client(app):
    yield TestClient(app)
    app.dependency_overrides.clear()


class FakeConfigService:
    def load(self):
        return {
            "stations": [],
            "tubeStations": [],
            "lines": [],
            "refreshRate": 30,
            "darkMode": False,
        }


class TestRouters:
    def test_config_router_registered(self, app, client, monkeypatch):
        class Service:
            def load(self):
                return {}

        app.dependency_overrides[config_router.get_config_service] = lambda: Service()
        # Registered if the route resolves (not 404/405), whatever the payload
        assert client.get("/config").status_code != 404

    def test_station_codes_router_registered(self, app, client):
        class Service:
            def get_stations(self):
                return []

        app.dependency_overrides[station_codes_router.get_station_service] = lambda: (
            Service()
        )
        response = client.get("/tfl/station-codes")
        assert response.status_code == 200
        assert response.json() == []

    def test_rail_router_registered(self, app, client):
        class Service:
            async def get_departures(self, origin, destination):
                return []

        app.dependency_overrides[rail_handlers_router.get_rail_service] = lambda: (
            Service()
        )
        response = client.get("/rail/departures/EDB/to/GLQ")
        assert response.status_code == 200
        assert response.json() == []

    def test_tfl_router_registered(self, app, client):
        class Service:
            async def get_line_statuses(self):
                return []

        app.dependency_overrides[tfl_handlers_router.get_tfl_service] = lambda: (
            Service()
        )
        response = client.get("/tfl/line-status")
        assert response.status_code == 200
        assert response.json() == []

    def test_schedules_router_registered(self, app, client):
        class Service:
            def load(self):
                return {"schedules": []}

        app.dependency_overrides[schedules_router.get_schedules_service] = lambda: (
            Service()
        )
        assert client.get("/schedules").status_code != 404


class TestCors:
    def test_allowed_origin(self, client):
        response = _preflight(client, DEFAULT_ORIGIN)
        assert response.headers["access-control-allow-origin"] == DEFAULT_ORIGIN

    def test_other_origin_not_allowed(self, client):
        response = _preflight(client, "https://evil.example.com")
        assert "access-control-allow-origin" not in response.headers

    def test_credentials_not_allowed(self, client):
        response = _preflight(client, DEFAULT_ORIGIN)
        assert "access-control-allow-credentials" not in response.headers


class TestAppUrl:
    def test_default_origin_when_unset(self, load_app):
        module = load_app(None)
        assert module.origins == [DEFAULT_ORIGIN]
        response = _preflight(TestClient(module.app), DEFAULT_ORIGIN)
        assert response.headers["access-control-allow-origin"] == DEFAULT_ORIGIN

    def test_custom_origin_when_set(self, load_app):
        module = load_app(CUSTOM_ORIGIN)
        assert module.origins == [CUSTOM_ORIGIN]
        client = TestClient(module.app)
        allowed = _preflight(client, CUSTOM_ORIGIN)
        assert allowed.headers["access-control-allow-origin"] == CUSTOM_ORIGIN
        default = _preflight(client, DEFAULT_ORIGIN)
        assert "access-control-allow-origin" not in default.headers


class TestGzip:
    @staticmethod
    def _override_stations(app, count):
        class Station:
            def __init__(self, i):
                self.naptanID = f"id{i}"
                self.commonName = f"Station number {i}"

        class Service:
            def get_stations(self):
                return [Station(i) for i in range(count)]

        app.dependency_overrides[station_codes_router.get_station_service] = lambda: (
            Service()
        )

    def test_large_response_is_compressed(self, app, client):
        self._override_stations(app, 200)
        response = client.get("/tfl/station-codes", headers={"Accept-Encoding": "gzip"})
        assert response.headers["content-encoding"] == "gzip"

    def test_small_response_is_not_compressed(self, app, client):
        self._override_stations(app, 1)
        response = client.get("/tfl/station-codes", headers={"Accept-Encoding": "gzip"})
        assert "content-encoding" not in response.headers
