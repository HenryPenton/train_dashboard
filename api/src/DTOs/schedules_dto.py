from src.DAOs.schedules_dao import (
    BestRouteScheduleDAO,
    RailScheduleDAO,
    SchedulesDAO,
    TubeLineStatusScheduleDAO,
)


class SchedulesDTO(SchedulesDAO):
    """The schedules as the API exposes them; unlike the stored document, `schedules` is required."""

    schedules: list[BestRouteScheduleDAO | RailScheduleDAO | TubeLineStatusScheduleDAO]
