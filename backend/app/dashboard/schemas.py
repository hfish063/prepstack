import datetime

from pydantic import Field

from app.schemas import CamelModel


class DashboardSummaryRead(CamelModel):
    interviews_created: int
    interviews_completed: int
    messages_sent: int
    hints_used: int
    submissions_accepted: int
    total_submissions: int


class ActivityRead(CamelModel):
    date: datetime.date
    count: int
    level: int = Field(ge=0, le=4)
