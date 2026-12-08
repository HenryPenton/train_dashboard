from enum import StrEnum


class DepartureStatus(StrEnum):
    ON_TIME = "On time"
    LATE = "Late"
    EARLY = "Early"
    CANCELLED = "Cancelled"
