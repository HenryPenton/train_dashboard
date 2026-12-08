from typing import Literal

from pydantic import BaseModel


class Location(BaseModel):
    description: str


class DepartureDAO(BaseModel):
    origin: list[Location] = []
    destination: list[Location] = []
    gbttBookedDeparture: str
    serviceUid: str
    runDate: str
    realtimeDeparture: str | None = None
    gbttBookedArrival: str | None = None
    realtimeArrival: str | None = None
    platform: str | None = None
    displayAs: (
        Literal[
            "CALL",
            "PASS",
            "ORIGIN",
            "DESTINATION",
            "STARTS",
            "TERMINATES",
            "CANCELLED_CALL",
            "CANCELLED_PASS",
        ]
        | None
    ) = None

    @property
    def origins(self) -> list[str]:
        return [o.description for o in self.origin]

    @property
    def destinations(self) -> list[str]:
        return [d.description for d in self.destination]

    @property
    def scheduled_departure(self) -> str:
        return self.gbttBookedDeparture

    @property
    def real_departure(self) -> str | None:
        return self.realtimeDeparture
