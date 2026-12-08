from src.application.json_document_service import JsonDocumentService
from src.DAOs.schedules_dao import SchedulesDAO
from src.DTOs.schedules_dto import SchedulesDTO


class ScheduleService(JsonDocumentService[SchedulesDAO, SchedulesDTO]):
    dao_cls = SchedulesDAO
    dto_cls = SchedulesDTO
