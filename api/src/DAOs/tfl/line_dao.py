from pydantic import BaseModel


class LineStatusDAO(BaseModel):
    statusSeverity: int
    statusSeverityDescription: str
    reason: str | None = None


class LineDAO(BaseModel):
    name: str
    lineStatuses: list[LineStatusDAO]

    @property
    def line_statuses(self) -> list[LineStatusDAO]:
        return self.lineStatuses
