from enum import StrEnum

from pydantic import BaseModel


class DepartureStatus(StrEnum):
    ON_TIME = "On time"
    LATE = "Late"
    EARLY = "Early"
    CANCELLED = "Cancelled"


class DepartureDTO(BaseModel):
    url: str
    delay: int
    status: DepartureStatus
    actual: str
    arrival: str | None = None
    origin: str
    destination: str
    platform: str
