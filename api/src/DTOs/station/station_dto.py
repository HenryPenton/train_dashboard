from pydantic import BaseModel


class StationDTO(BaseModel):
    naptanID: str
    commonName: str
