from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session, select

from app.exceptions import ResourceConflictError, ResourceNotFoundError
from app.enums import InterviewStatus
from app.interviews.sessions.models import InterviewSession
from app.interviews.sessions.schemas import InterviewSessionCreate


def mark_interview_complete(
    db: Session, interview: InterviewSession
) -> InterviewSession:
    interview.status = InterviewStatus.COMPLETED

    try:
        db.add(interview)
        db.commit()
        db.refresh(interview)
    except SQLAlchemyError:
        db.rollback()
        raise

    return interview


def get_all(
    db: Session,
    user_id: str,
    status: InterviewStatus | None = None,
    limit: int | None = None,
) -> list[InterviewSession]:
    statement = select(InterviewSession).where(InterviewSession.user_id == user_id)

    if status:
        statement = statement.where(InterviewSession.status == status)

    return db.exec(
        statement.order_by(
            InterviewSession.created_at.desc(), InterviewSession.id.desc()
        ).limit(limit)
    ).all()


def get(db: Session, user_id: str, interview_id: int) -> InterviewSession:
    interview = db.exec(
        select(InterviewSession).where(
            InterviewSession.id == interview_id, InterviewSession.user_id == user_id
        )
    ).one_or_none()

    if not interview:
        raise ResourceNotFoundError("Interview session with this id does not exist.")

    return interview


def get_mutable(db: Session, user_id: str, interview_id: int) -> InterviewSession:
    """Retrieve an in-progress interview.

    Completed interviews are read-only, and cannot be modified.
    """
    interview = get(db, user_id, interview_id)

    if interview.status == InterviewStatus.COMPLETED:
        raise ResourceConflictError(
            "This interview has already been completed and can no longer be modified."
        )

    return interview


def save(
    db: Session, interview_create: InterviewSessionCreate, user_id: str
) -> InterviewSession:
    interview = InterviewSession(
        **interview_create.model_dump(exclude={"question_counts"}), user_id=user_id
    )

    try:
        db.add(interview)
        db.commit()
        db.refresh(interview)
    except SQLAlchemyError:
        db.rollback()
        raise

    return interview


def delete(db: Session, interview: InterviewSession) -> None:
    try:
        db.delete(interview)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise
