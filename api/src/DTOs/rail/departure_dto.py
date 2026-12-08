from pydantic import BaseModel

from src.shared.departure_status import DepartureStatus


class DepartureDTO(BaseModel):
    url: str
    delay: int
    status: DepartureStatus
    actual: str
    arrival: str | None = None
    origin: str
    destination: str
    platform: str
