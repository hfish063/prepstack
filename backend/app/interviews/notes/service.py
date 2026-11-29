from datetime import datetime, timezone

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlmodel import Session, select

from app.exceptions import ResourceConflictError, ResourceNotFoundError
from app.interviews.sessions.models import InterviewSession
from app.interviews.notes.models import InterviewSessionNotes
from app.interviews.notes.schemas import (
    InterviewSessionNotesCreate,
    InterviewSessionNotesUpdate,
)


def get(db: Session, user_id: str, interview_id: int) -> InterviewSessionNotes:
    notes = db.exec(
        select(InterviewSessionNotes)
        .join(
            InterviewSession, InterviewSession.id == InterviewSessionNotes.interview_id
        )
        .where(
            InterviewSessionNotes.interview_id == interview_id,
            InterviewSession.user_id == user_id,
        )
    ).one_or_none()

    if not notes:
        raise ResourceNotFoundError("Interview notes with this id do not exist.")

    return notes


def save(
    db: Session, interview: InterviewSession, notes: InterviewSessionNotesCreate
) -> InterviewSessionNotes:
    interview_notes = InterviewSessionNotes(
        **notes.model_dump(), interview_id=interview.id
    )
    try:
        db.add(interview_notes)
        db.commit()
    except IntegrityError as e:
        db.rollback()
        raise ResourceConflictError("Notes already exist for this interview.") from e
    except SQLAlchemyError:
        db.rollback()
        raise

    db.refresh(interview_notes)
    return interview_notes


def update(
    db: Session,
    notes: InterviewSessionNotes,
    notes_update: InterviewSessionNotesUpdate,
) -> InterviewSessionNotes:
    update_data = notes_update.model_dump(exclude_unset=True)
    notes.sqlmodel_update(update_data)
    notes.updated_at = datetime.now(timezone.utc)

    db.add(notes)
    db.commit()
    db.refresh(notes)

    return notes


def delete(db: Session, user_id: str, interview_id: int) -> None:
    notes = get(db, user_id, interview_id)

    db.delete(notes)
    db.commit()
