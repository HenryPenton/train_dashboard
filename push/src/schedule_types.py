from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from src.jobs.jobs import job_best_route, job_rail_departures, job_tube_line_statuses
from src.models.models import (
    BestRouteSchedule,
    RailSchedule,
    ScheduleBase,
    TubeLineStatusSchedule,
)


@dataclass(frozen=True)
class ScheduleType:
    """Everything the push service needs to know about one schedule type."""

    model: type[ScheduleBase]
    topic_env: str
    job: Callable[[Any], None]
    job_id: Callable[[Any], str]


SCHEDULE_TYPES: dict[str, ScheduleType] = {
    "rail_departure": ScheduleType(
        model=RailSchedule,
        topic_env="RAIL_TOPIC",
        job=job_rail_departures,
        job_id=lambda s: (
            f"rail_{s.from_station_code}_{s.to_station_code}_{s.time}_{s.day_of_week}"
        ),
    ),
    "best_route": ScheduleType(
        model=BestRouteSchedule,
        topic_env="BEST_ROUTE_TOPIC",
        job=job_best_route,
        job_id=lambda s: (
            f"best_route_{s.from_code}_{s.to_code}_{s.time}_{s.day_of_week}"
        ),
    ),
    "tube_line_status": ScheduleType(
        model=TubeLineStatusSchedule,
        topic_env="LINE_STATUS_TOPIC",
        job=job_tube_line_statuses,
        job_id=lambda s: f"tube_line_status_{s.time}_{s.day_of_week}",
    ),
}
