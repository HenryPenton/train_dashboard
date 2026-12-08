from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse

from src.adapters.file_handlers.json.json_file_read import JSONFileReader
from src.adapters.file_handlers.json.json_file_write import JSONFileWriter
from src.application.config_service import ConfigService
from src.DAOs.config.config_dao import ConfigDAO
from src.DTOs.config.config_dto import ConfigDTO
from src.shared.errors import http_500_on_error
from src.shared.logging.logger_utils import configure_logger, get_logger

logger_name = "config_logger"
router = APIRouter()


def get_config_service():
    CONFIG_PATH = Path(__file__).parents[3] / "config/config.json"
    logger = configure_logger(logger_name)

    logger.debug("Creating ConfigService")
    return ConfigService(
        reader=JSONFileReader[ConfigDAO](CONFIG_PATH),
        writer=JSONFileWriter(CONFIG_PATH),
        config_path=CONFIG_PATH,
        logger=logger,
    )


@router.post("/config")
@http_500_on_error(logger_name, "Error setting config")
async def set_config(
    request: ConfigDTO,
    config_service: ConfigService = Depends(get_config_service),
):
    config_service.set_config(request)
    get_logger(logger_name).info("Setting config")
    return JSONResponse(content={"status": "ok"})


@router.get("/config", response_model=ConfigDTO)
@http_500_on_error(logger_name, "Error getting config")
def get_config(
    config_service: ConfigService = Depends(get_config_service),
):
    logger = get_logger(logger_name)
    try:
        config_data = config_service.get_config()
    except FileNotFoundError:
        logger.error("Config file not found")
        raise HTTPException(status_code=404, detail="Config file not found") from None
    logger.info("Getting config")
    return config_data
