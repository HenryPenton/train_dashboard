import pytest
from pydantic import ValidationError

from src.application.schedule_service import ScheduleService
from src.DTOs.schedules_dto import SchedulesDTO
from src.test.utils.dummy_logger import DummyLogger


# In-memory mock file writer/reader
class MockFileWriter:
    def __init__(self, path, store):
        self.path = path
        self.store = store

    def write_json(self, data: dict):
        self.store["data"] = data


class MockFileReader:
    def __init__(self, path, store):
        self.path = path
        self.store = store

    def read_json(self):
        if "data" not in self.store:
            raise FileNotFoundError("File not found")
        return self.store["data"]


# Example valid and invalid payloads
valid_schedules = {
    "schedules": [
        {
            "type": "rail_departure",
            "from_station_code": "GLC",
            "to_station_code": "EUS",
            "from_station_name": "Glasgow Central",
            "to_station_name": "Euston",
            "day_of_week": "mon",
            "time": "17:38",
        }
    ]
}

invalid_schedules = {
    "schedules": [
        {
            "type": "rail_departure",
            # missing required fields
            "from_station_code": "GLC",
        }
    ]
}


class DummyParentPath:
    def mkdir(self, parents=True, exist_ok=True):
        pass


class DummyPath:
    def __init__(self, exists=True):
        self._exists = exists
        self.parent = DummyParentPath()

    def exists(self):
        return self._exists


def test_set_schedules_happy():
    store = {}
    dummy_path = DummyPath(exists=True)
    reader = MockFileReader(dummy_path, store)
    writer = MockFileWriter(dummy_path, store)
    logger = DummyLogger()
    service = ScheduleService(
        reader=reader, writer=writer, path=dummy_path, logger=logger
    )
    # Set schedules
    assert service.save(SchedulesDTO(**valid_schedules)) is True


def test_get_schedules_happy():
    store = {"data": valid_schedules}
    dummy_path = DummyPath(exists=True)
    reader = MockFileReader(dummy_path, store)
    writer = MockFileWriter(dummy_path, store)

    logger = DummyLogger()
    service = ScheduleService(
        reader=reader, writer=writer, path=dummy_path, logger=logger
    )
    # Get schedules
    result = service.load().model_dump()
    assert result["schedules"] == [
        {
            "day_of_week": "mon",
            "from_station_code": "GLC",
            "from_station_name": "Glasgow Central",
            "time": "17:38",
            "to_station_code": "EUS",
            "to_station_name": "Euston",
            "type": "rail_departure",
        },
    ]


# model_construct leaves the DTO partial on purpose, so dumping it warns
@pytest.mark.filterwarnings("ignore:Pydantic serializer warnings")
def test_set_schedules_unhappy():
    store = {}
    dummy_path = DummyPath(exists=True)
    reader = MockFileReader(dummy_path, store)
    writer = MockFileWriter(dummy_path, store)
    logger = DummyLogger()
    service = ScheduleService(
        reader=reader, writer=writer, path=dummy_path, logger=logger
    )
    # Should raise error due to missing required fields
    with pytest.raises(ValidationError):
        # Bypass DTO validation so the missing fields reach the DAO in save
        service.save(SchedulesDTO.model_construct(**invalid_schedules))


def test_get_schedules_creates_file():
    store = {}
    dummy_path = DummyPath(exists=False)
    reader = MockFileReader(dummy_path, store)
    writer = MockFileWriter(dummy_path, store)
    logger = DummyLogger()
    service = ScheduleService(
        reader=reader, writer=writer, path=dummy_path, logger=logger
    )
    # Should create file and return default
    result = service.load().model_dump()
    assert "schedules" in result
