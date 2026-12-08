import httpx
from fastapi import APIRouter, Depends

from src.adapters.clients.rttclient_v2 import RTTClientV2
from src.application.rail_service import RailService
from src.DTOs.rail.departure_dto import DepartureDTO
from src.shared.errors import http_500_on_error
from src.shared.logging.logger_utils import configure_logger, get_logger

logger_name = "rail_logger"
router = APIRouter()


def get_rtt_client() -> RTTClientV2:
    return RTTClientV2(httpx.AsyncClient())


def get_rail_service(rtt_client: RTTClientV2 = Depends(get_rtt_client)) -> RailService:
    logger = configure_logger(logger_name)
    logger.debug("Creating RailService")
    return RailService(rtt_client)


@router.get("/rail/departures/{origin_station_code}/to/{destination_station_code}")
@http_500_on_error(logger_name, "Error getting rail departures")
async def get_departures(
    origin_station_code: str,
    destination_station_code: str,
    rail_service: RailService = Depends(get_rail_service),
):
    get_logger(logger_name).info(
        f"Getting rail departures from {origin_station_code} "
        f"to {destination_station_code}"
    )
    rail_departure_models = await rail_service.get_departures(
        origin_station_code, destination_station_code
    )
    return [
        DepartureDTO(**departure_model.as_dict())
        for departure_model in rail_departure_models
    ]
