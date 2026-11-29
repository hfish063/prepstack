import math
from collections import Counter
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from clerk_backend_api import Session
from sqlmodel import func, select

from app.dashboard.schemas import ActivityRead, DashboardSummaryRead
from app.enums import InterviewStatus, MessageKind, MessageRole
from app.interviews.phases.models import InterviewPhase
from app.interviews.sessions.models import InterviewSession
from app.messages.models import Message
from app.submissions.models import ProblemSubmission


def get(db: Session, user_id: str) -> DashboardSummaryRead:
    interviews_count = _count_interviews(db, user_id)
    completed_interviews_count = _count_completed_interviews(db, user_id)
    messages_sent = _count_messages_sent(db, user_id)
    hints_used = _count_hints(db, user_id)
    submissions_accepted = _count_accepted_interview_submissions(db, user_id)
    total_submissions = _count_interview_submissions(db, user_id)

    return DashboardSummaryRead(
        interviews_created=interviews_count,
        interviews_completed=completed_interviews_count,
        messages_sent=messages_sent,
        hints_used=hints_used,
        submissions_accepted=submissions_accepted,
        total_submissions=total_submissions,
    )


def get_activity(db: Session, user_id: str, tz: ZoneInfo) -> list[ActivityRead]:
    end = datetime.now(tz).date()
    start = end - timedelta(days=365)
    since = datetime.combine(start, time.min, tzinfo=tz)

    counts = Counter(_count_messages_by_day(db, user_id, tz, since))
    counts.update(_count_submissions_by_day(db, user_id, tz, since))
    max_count = max(counts.values(), default=0)

    days = (start + timedelta(days=i) for i in range((end - start).days + 1))
    return [
        ActivityRead(
            date=day,
            count=counts[day],
            level=math.ceil(counts[day] / max_count * 4) if max_count else 0,
        )
        for day in days
    ]


def _count_messages_by_day(
    db: Session, user_id: str, tz: ZoneInfo, since: datetime
) -> dict[date, int]:
    day = func.date(func.timezone(tz.key, Message.created_at))
    rows = db.exec(
        select(day, func.count())
        .join(InterviewPhase, Message.phase_id == InterviewPhase.id)
        .join(InterviewSession, InterviewSession.id == InterviewPhase.interview_id)
        .where(
            InterviewSession.user_id == user_id,
            Message.role == MessageRole.USER,
            Message.created_at >= since,
        )
        .group_by(day)
    ).all()
    return dict(rows)


def _count_submissions_by_day(
    db: Session, user_id: str, tz: ZoneInfo, since: datetime
) -> dict[date, int]:
    day = func.date(func.timezone(tz.key, ProblemSubmission.created_at))
    rows = db.exec(
        select(day, func.count())
        .where(
            ProblemSubmission.user_id == user_id,
            ProblemSubmission.created_at >= since,
        )
        .group_by(day)
    ).all()
    return dict(rows)


def _count_interviews(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(InterviewSession)
        .where(InterviewSession.user_id == user_id)
    ).one()


def _count_completed_interviews(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(InterviewSession)
        .where(
            InterviewSession.user_id == user_id,
            InterviewSession.status == InterviewStatus.COMPLETED,
        )
    ).one()


def _count_messages_sent(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(Message)
        .join(InterviewPhase, Message.phase_id == InterviewPhase.id)
        .join(InterviewSession, InterviewSession.id == InterviewPhase.interview_id)
        .where(InterviewSession.user_id == user_id, Message.role == MessageRole.USER)
    ).one()


def _count_hints(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(Message)
        .join(InterviewPhase, Message.phase_id == InterviewPhase.id)
        .join(InterviewSession, InterviewSession.id == InterviewPhase.interview_id)
        .where(InterviewSession.user_id == user_id, Message.kind == MessageKind.HINT)
    ).one()


def _count_accepted_interview_submissions(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(ProblemSubmission)
        .where(
            ProblemSubmission.accepted,
            ProblemSubmission.user_id == user_id,
            ProblemSubmission.phase_id != None,
        )
    ).one()


def _count_interview_submissions(db: Session, user_id: str) -> int:
    return db.exec(
        select(func.count())
        .select_from(ProblemSubmission)
        .where(ProblemSubmission.user_id == user_id, ProblemSubmission.phase_id != None)
    ).one()
