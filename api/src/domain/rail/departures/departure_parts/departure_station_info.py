from src.DAOs.rail.departure_dao import DepartureDAO
from src.shared.utils.check_group_of_properties_exist import (
    check_group_of_properties_exist,
)


class RailDepartureStationInfo:
    def __init__(self, departure: DepartureDAO) -> None:
        self.origin = self._join_descriptions(departure.origins)
        self.destination = self._join_descriptions(departure.destinations)
        self.platform = self._get_platform(departure)
        self.url = self._get_url(departure)

    @staticmethod
    def _join_descriptions(descriptions: list[str]) -> str | None:
        if not descriptions:
            return None
        return ", ".join(descriptions)

    @staticmethod
    def _get_platform(departure: DepartureDAO) -> str:
        platform = departure.platform
        if platform is None:
            return "?"
        return platform

    @staticmethod
    def _get_url(departure: DepartureDAO) -> str:
        return f"https://www.realtimetrains.co.uk/service/gb-nr:{departure.serviceUid}/{departure.runDate}"

    def is_valid(self) -> bool:
        return check_group_of_properties_exist(
            self.origin,
            self.destination,
            self.platform,
        )

    def get_rail_departure_station_info(self) -> dict:
        return {
            "origin": self.origin,
            "destination": self.destination,
            "platform": self.platform,
            "url": self.url,
        }
