import logging
import os

import requests
from pydantic import ValidationError

from src.models.models import (
    BestRouteSchedule,
    RailSchedule,
    SchedulesResponse,
    TubeLineStatusSchedule,
)
from src.schedule_types import SCHEDULE_TYPES
from src.settings import api_base

logger = logging.getLogger(__name__)


def get_schedules():
    url = f"{api_base()}/schedules"
    logger.debug(f"Fetching schedules from: {url}")

    try:
        resp = requests.get(url, timeout=30)
        logger.debug(f"Schedules API response status: {resp.status_code}")
        resp.raise_for_status()

        data = resp.json()
        schedules_response = SchedulesResponse(**data)
        logger.info(
            f"Successfully fetched {len(schedules_response.schedules)} schedules from API"
        )
        return schedules_response.schedules

    except ValidationError as e:
        logger.error(f"Invalid data format from {url}: {str(e)}")
        return []
    except Exception as e:
        logger.error(f"Error fetching from {url}: {str(e)}")
        return []


def get_schedules_with_topic() -> list[
    BestRouteSchedule | RailSchedule | TubeLineStatusSchedule
]:
    schedules = get_schedules()
    schedule_models = []

    for sched in schedules:
        try:
            schedule_type = SCHEDULE_TYPES.get(sched.get("type"))
            if not schedule_type:
                logger.warning(
                    f"Unknown schedule type: {sched.get('type', 'missing type')}"
                )
                continue

            topic = os.environ.get(schedule_type.topic_env, "")
            model = schedule_type.model(**sched, topic=topic)
            schedule_models.append(model)
            logger.debug(
                f"Created {sched['type']} schedule: {schedule_type.job_id(model)}"
            )

        except Exception as e:
            logger.error(f"Failed to create schedule model for {sched}: {str(e)}")

    logger.info(
        f"Created {len(schedule_models)} schedule models from {len(schedules)} raw schedules"
    )
    return schedule_models
