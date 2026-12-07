import json
from abc import ABC, abstractmethod
from collections.abc import Callable
from pathlib import Path
from typing import Any


class AbstractFileReader[T](ABC):
    def __init__(self, file_path: Path):
        self.file_path = file_path

    @abstractmethod
    def read_json(self) -> T:  # pragma: no cover
        pass


class JSONFileReader[T](AbstractFileReader[T]):
    def __init__(
        self, config_path: Path, postprocess_fn: Callable[[Any], T] | None = None
    ):
        super().__init__(config_path)
        self.postprocess_fn = postprocess_fn

    def read_json(self) -> T:
        if not self.file_path.exists():
            raise FileNotFoundError("File not found")
        with open(self.file_path) as f:
            data = json.load(f)
        if self.postprocess_fn:
            return self.postprocess_fn(data)
        return data
