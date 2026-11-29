from datetime import datetime

from pydantic import Field

from app.enums import MessageKind, MessageRole
from app.schemas import CamelModel


class MessageCreate(CamelModel):
    content: str = Field(min_length=1, max_length=5000)


class MessageRead(CamelModel):
    id: int
    phase_id: int
    question_id: int
    role: MessageRole
    kind: MessageKind
    content: str
    created_at: datetime
