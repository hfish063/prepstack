from datetime import datetime
from typing import Optional

from pydantic import Field
from app.enums import PhaseType
from app.schemas import CamelModel


class SavedQuestionRead(CamelModel):
    id: int
    content: str
    phase_type: PhaseType
    source_question_id: Optional[int]
    tags: list[SavedQuestionTagRead]
    analysis: Optional[SavedQuestionAnalysisRead]
    created_at: datetime


class SavedQuestionCreate(CamelModel):
    content: str = Field(max_length=500, min_length=1)
    phase_type: PhaseType
    source_question_id: Optional[int] = None
    tags: Optional[list[SavedQuestionTagCreate]] = Field(default=None, max_length=10)


class SavedQuestionTagRead(CamelModel):
    content: str
    created_at: datetime


class SavedQuestionTagCreate(CamelModel):
    content: str = Field(max_length=64, min_length=1)


class SavedQuestionAnalysisRead(CamelModel):
    example_response: str
    follow_ups: list[SavedQuestionAnalysisFollowUpRead]
    tips: list[SavedQuestionAnalysisTipRead]
    created_at: datetime


class SavedQuestionAnalysisFollowUpRead(CamelModel):
    content: str


class SavedQuestionAnalysisTipRead(CamelModel):
    content: str


class SavedQuestionAnalysisCreate(CamelModel):
    example_response: str
    follow_ups: list[str]
    tips: list[str]
