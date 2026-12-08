import logging
from collections.abc import Callable
from typing import Any

import requests
from pydantic import ValidationError

from src.models.models import BestRoute, RailDeparture, TubeLineStatus
from src.settings import api_base

logger = logging.getLogger(__name__)


def _get_json(url: str) -> Any:
    logger.debug(f"Fetching from URL: {url}")
    resp = requests.get(url, timeout=30)
    logger.debug(f"API response status: {resp.status_code}")
    resp.raise_for_status()
    return resp.json()


def _fetch[T](path: str, parse: Callable[[Any], T]) -> T:
    url = f"{api_base()}{path}"
    try:
        return parse(_get_json(url))
    except ValidationError as e:
        logger.error(f"Invalid data format from {url}: {str(e)}")
        raise
    except Exception as e:
        logger.error(f"Error fetching from {url}: {str(e)}")
        raise


def fetch_rail_departures(from_station, to_station) -> list[RailDeparture]:
    return _fetch(
        f"/rail/departures/{from_station}/to/{to_station}",
        lambda data: [RailDeparture(**item) for item in data],
    )


def fetch_best_route(from_station, to_station) -> BestRoute:
    return _fetch(
        f"/tfl/best-route/{from_station}/{to_station}",
        lambda data: BestRoute(**data),
    )


def fetch_tube_line_statuses() -> list[TubeLineStatus]:
    return _fetch(
        "/tfl/line-status",
        lambda data: [TubeLineStatus(**item) for item in data],
    )
