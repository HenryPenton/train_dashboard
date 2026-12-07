from pydantic import BaseModel


class StatusItemDTO(BaseModel):
    status: str
    reason: str | None = None


class LineDTO(BaseModel):
    name: str
    statuses: list[StatusItemDTO]
    statusSeverity: int
