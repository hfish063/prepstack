from datetime import datetime
from typing import Optional

from app.enums import PhaseStatus, PhaseType
from app.schemas import CamelModel


class InterviewPhaseRead(CamelModel):
    id: int
    interview_id: int
    coding_problem_id: Optional[int]
    phase_type: PhaseType
    order_index: int
    status: PhaseStatus
    question_count: int
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
