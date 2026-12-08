from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse

from src.adapters.file_handlers.json.json_file_read import JSONFileReader
from src.adapters.file_handlers.json.json_file_write import JSONFileWriter
from src.application.schedule_service import ScheduleService
from src.DTOs.schedules_dto import SchedulesDTO
from src.shared.errors import http_500_on_error
from src.shared.logging.logger_utils import configure_logger, get_logger

logger_name = "schedules_logger"
router = APIRouter()


def get_schedules_service():
    SCHEDULES_PATH = Path(__file__).parents[3] / "config/schedules.json"
    reader = JSONFileReader(SCHEDULES_PATH)
    writer = JSONFileWriter(SCHEDULES_PATH)
    logger = configure_logger(logger_name)
    logger.debug("Creating ScheduleService")
    return ScheduleService(
        reader=reader, writer=writer, schedules_path=SCHEDULES_PATH, logger=logger
    )


@router.post("/schedules")
@http_500_on_error(logger_name, "Error setting schedules")
async def set_schedules(
    schedules: SchedulesDTO,
    schedules_service: ScheduleService = Depends(get_schedules_service),
):
    schedules_service.set_schedules(schedules.model_dump())
    get_logger(logger_name).info("Setting schedules")
    return JSONResponse(content={"status": "ok"})


@router.get("/schedules", response_model=SchedulesDTO)
@http_500_on_error(logger_name, "Error getting schedules")
def get_schedules(
    schedules_service: ScheduleService = Depends(get_schedules_service),
):
    logger = get_logger(logger_name)
    try:
        schedules = schedules_service.get_schedules()
    except FileNotFoundError:
        logger.error("Schedules file not found")
        raise HTTPException(
            status_code=404, detail="Schedules file not found"
        ) from None
    logger.info("Getting schedules")
    return schedules
