import inspect

import pytest
from fastapi import HTTPException

from src.shared.errors import http_500_on_error

decorate = http_500_on_error("test_logger", "Something failed")


def test_sync_route_stays_sync_and_returns_value():
    @decorate
    def route(x: int) -> int:
        return x * 2

    assert not inspect.iscoroutinefunction(route)
    assert route(2) == 4


def test_sync_route_maps_exception_to_500():
    @decorate
    def route():
        raise ValueError("boom")

    with pytest.raises(HTTPException) as e:
        route()
    assert e.value.status_code == 500
    assert e.value.detail == "boom"
    assert isinstance(e.value.__cause__, ValueError)


@pytest.mark.asyncio
async def test_async_route_maps_exception_to_500():
    @decorate
    async def route():
        raise ValueError("async boom")

    assert inspect.iscoroutinefunction(route)
    with pytest.raises(HTTPException) as e:
        await route()
    assert e.value.status_code == 500
    assert e.value.detail == "async boom"


@pytest.mark.asyncio
async def test_http_exception_passes_through():
    @decorate
    async def route():
        raise HTTPException(status_code=404, detail="missing")

    with pytest.raises(HTTPException) as e:
        await route()
    assert e.value.status_code == 404
    assert e.value.detail == "missing"


def test_keeps_signature_for_fastapi():
    def route(a: int, b: str = "x"):
        return a

    assert inspect.signature(decorate(route)) == inspect.signature(route)
