from datetime import datetime
from typing import Optional

from sqlmodel import Field

from app.enums import ExperienceLevel, InterviewStatus
from app.schemas import CamelModel


class PhaseQuestionConfig(CamelModel):
    behavioral: int = Field(default=5, ge=1, le=20)
    conceptual: int = Field(default=5, ge=1, le=20)


class InterviewSessionCreate(CamelModel):
    role: str = Field(min_length=1, max_length=100)
    experience_level: ExperienceLevel
    topics: Optional[str] = Field(default=None, max_length=300)
    description: Optional[str] = Field(default=None, max_length=2000)
    question_counts: PhaseQuestionConfig = PhaseQuestionConfig()


class InterviewSessionRead(CamelModel):
    id: int
    role: str
    experience_level: ExperienceLevel
    topics: str | None
    description: str | None
    user_id: str
    status: InterviewStatus
    created_at: datetime
    updated_at: datetime


class TopicRecommendationRequest(CamelModel):
    role: str = Field(min_length=1, max_length=100)
    experience_level: ExperienceLevel
