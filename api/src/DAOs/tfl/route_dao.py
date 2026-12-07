from pydantic import BaseModel


class ModeDAO(BaseModel):
    name: str


class InstructionDAO(BaseModel):
    summary: str


class PointDAO(BaseModel):
    commonName: str


class RouteOptionDAO(BaseModel):
    name: str


class LegDAO(BaseModel):
    mode: ModeDAO
    instruction: InstructionDAO
    departurePoint: PointDAO
    arrivalPoint: PointDAO
    routeOptions: list[RouteOptionDAO]


class FareDAO(BaseModel):
    totalCost: int | None = None


class JourneyDAO(BaseModel):
    legs: list[LegDAO] = []
    duration: int
    arrivalDateTime: str
    fare: FareDAO | None = None

    @property
    def arrival(self) -> str:
        return self.arrivalDateTime

    @property
    def fare_total_cost(self) -> int | None:
        if self.fare is not None:
            return self.fare.totalCost
        return None
