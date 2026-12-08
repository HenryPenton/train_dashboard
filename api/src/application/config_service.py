from src.application.json_document_service import JsonDocumentService
from src.DAOs.config.config_dao import ConfigDAO
from src.DTOs.config.config_dto import ConfigDTO


class ConfigService(JsonDocumentService[ConfigDAO, ConfigDTO]):
    dao_cls = ConfigDAO
    dto_cls = ConfigDTO
