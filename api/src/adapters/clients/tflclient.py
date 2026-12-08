from collections.abc import Callable
from typing import Any

import httpx

from src.DAOs.tfl.arrival_dao import ArrivalDAO
from src.DAOs.tfl.line_dao import LineDAO
from src.DAOs.tfl.route_dao import JourneyDAO


class TFLClientError(Exception):
    pass


class TFLClient:
    def __init__(self, client: httpx.AsyncClient):
        self.client = client
        self.api_root = "https://api.tfl.gov.uk"

    async def _get[T](self, path: str, parse: Callable[[Any], T]) -> T:
        """GET a TfL path and parse its JSON body; any failure is a TFLClientError."""
        try:
            response = await self.client.get(f"{self.api_root}{path}")
            response.raise_for_status()
            return parse(response.json())
        except Exception as e:
            raise TFLClientError(f"TFLClient failed: {str(e)}") from e

    async def get_possible_route_journeys(
        self, from_station: str, to_station: str
    ) -> list[JourneyDAO]:
        return await self._get(
            f"/Journey/JourneyResults/{from_station}/to/{to_station}",
            lambda data: [JourneyDAO(**j) for j in data.get("journeys", [])],
        )

    async def get_all_lines_status(self) -> list[LineDAO]:
        return await self._get(
            "/Line/Mode/tube,overground,dlr,elizabeth-line,tram/status",
            lambda data: [LineDAO(**line) for line in data],
        )

    async def get_arrivals_at_station(self, station_id: str) -> list[ArrivalDAO]:
        return await self._get(
            f"/StopPoint/{station_id}/Arrivals",
            lambda data: [ArrivalDAO(**arrival) for arrival in data],
        )
