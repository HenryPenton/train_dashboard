from pydantic import BaseModel


class ArrivalDTO(BaseModel):
    id: str
    lineId: str
    lineName: str
    platformName: str
    timeToStation: int
    expectedArrival: str
    towards: str
    currentLocation: str | None = None
    destinationName: str | None = None
    direction: str | None = None


class LineArrivalsDTO(BaseModel):
    lineName: str
    arrivals: dict[str, list[ArrivalDTO]]


class StationArrivalsDTO(BaseModel):
    lines: dict[str, LineArrivalsDTO]
