from pydantic import BaseModel


class ArrivalDAO(BaseModel):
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
