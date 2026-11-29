from typing import Optional

from pydantic import Field

from app.schemas import CamelModel


class InterviewQuestionRead(CamelModel):
    id: int
    phase_id: int
    text: str
    ordinal: int


class InterviewQuestionCreate(CamelModel):
    text: str
    ordinal: int


class CustomQuestionAdd(CamelModel):
    text: str
    save_to_question_bank: bool = False


class CustomQuestionBatchAdd(CamelModel):
    texts: list[str] = Field(min_length=1)
