from typing import Literal

from pydantic import BaseModel


class TubeRoute(BaseModel):
    origin: str
    originNaPTANOrATCO: str
    destination: str
    destinationNaPTANOrATCO: str
    col_2_position: int = 1
    col_3_position: int = 1
    importance: int = 1


class RailDeparture(BaseModel):
    origin: str
    originCode: str
    destination: str
    destinationCode: str
    col_2_position: int = 1
    col_3_position: int = 1
    importance: int = 1


class TubeDeparture(BaseModel):
    stationName: str
    stationId: str
    col_2_position: int = 1
    col_3_position: int = 1
    importance: int = 1


class TflLineStatus(BaseModel):
    enabled: bool = False
    col_2_position: int = 1
    col_3_position: int = 1
    importance: int = 1


DEFAULT_REFRESH_TIMER = 300


class ConfigDAO(BaseModel):
    tfl_best_routes: list[TubeRoute] = []
    rail_departures: list[RailDeparture] = []
    tube_departures: list[TubeDeparture] = []
    tfl_line_status: TflLineStatus = TflLineStatus()
    refresh_timer: int = DEFAULT_REFRESH_TIMER
    theme: Literal["dark", "light", "retro"] = "dark"
    time_display: Literal["departure", "arrival"] = "departure"
