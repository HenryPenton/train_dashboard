from enum import StrEnum
from pathlib import Path

from fastapi import APIRouter, Depends, Query

from src.adapters.file_handlers.json.generators.station_model_generator import (
    naptan_postprocess,
)
from src.adapters.file_handlers.json.json_file_read import JSONFileReader
from src.application.station_service import StationService
from src.DTOs.station.station_dto import StationDTO
from src.shared.errors import http_500_on_error
from src.shared.logging.logger_utils import configure_logger, get_logger


class StationType(StrEnum):
    naptan = "naptan"
    tube = "tube"


router = APIRouter()
logger_name = "station_codes_logger"


def get_reader(
    station_type: StationType = Query(
        StationType.naptan,
        description="Type of stations: 'naptan' for all stations, 'tube' for tube stations only",
    ),
):
    filename = "tube.json" if station_type == StationType.tube else "naptan.json"
    STATIONS_PATH = Path(__file__).resolve().parents[3] / f"data/{filename}"
    return JSONFileReader(STATIONS_PATH, postprocess_fn=naptan_postprocess)


def get_station_service(reader: JSONFileReader = Depends(get_reader)):
    logger = configure_logger(logger_name)
    return StationService(reader, logger)


@router.get("/tfl/station-codes", response_model=list[StationDTO])
@http_500_on_error(logger_name, "Error getting station codes")
def get_station_codes(
    station_service: StationService = Depends(get_station_service),
):
    station_models = station_service.get_stations()
    get_logger(logger_name).info("Getting station codes")
    return [
        StationDTO(naptanID=station.naptanID, commonName=station.commonName)
        for station in station_models
    ]
