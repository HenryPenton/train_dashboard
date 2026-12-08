import logging
from pathlib import Path

from pydantic import BaseModel

from src.adapters.file_handlers.json.json_file_read import AbstractFileReader
from src.adapters.file_handlers.json.json_file_write import AbstractFileWriter


class JsonDocumentService[DAO: BaseModel, DTO: BaseModel]:
    """Reads and writes one JSON document, writing the DAO's defaults if it is missing."""

    dao_cls: type[DAO]
    dto_cls: type[DTO]

    def __init__(
        self,
        reader: AbstractFileReader[dict],
        writer: AbstractFileWriter,
        path: Path,
        logger: logging.Logger,
    ):
        self.reader = reader
        self.writer = writer
        self.path = path
        self.logger = logger

    def _write(self, dao: DAO) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.writer.write_json(dao.model_dump())

    def save(self, new: DTO) -> bool:
        dao = self.dao_cls(**new.model_dump())
        self.logger.debug("Writing %s", dao)
        self._write(dao)
        self.logger.info("Wrote %s", self.path)
        return True

    def load(self) -> DTO:
        if not self.path.exists():
            self.logger.info("%s not found, writing defaults", self.path)
            self._write(self.dao_cls())
        document = self.dto_cls(**self.reader.read_json())
        self.logger.debug("Loaded %s", document)
        return document
