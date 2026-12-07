from pydantic import BaseModel


class RouteLegDTO(BaseModel):
    mode: str
    instruction: str
    departure: str
    arrival: str
    line: str


class RouteDTO(BaseModel):
    duration: int
    arrival: str
    legs: list[RouteLegDTO]
    fare: int | None
