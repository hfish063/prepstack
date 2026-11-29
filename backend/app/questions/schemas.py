from typing import Annotated, Optional

from pydantic import Field, StringConstraints

from app.schemas import CamelModel


class InterviewQuestionRead(CamelModel):
    id: int
    phase_id: int
    text: str
    ordinal: int


class InterviewQuestionCreate(CamelModel):
    text: str
    ordinal: int


QuestionText = Annotated[str, StringConstraints(min_length=1, max_length=500)]


class CustomQuestionAdd(CamelModel):
    text: QuestionText
    save_to_question_bank: bool = False


class CustomQuestionBatchAdd(CamelModel):
    texts: list[QuestionText] = Field(min_length=1, max_length=20)
