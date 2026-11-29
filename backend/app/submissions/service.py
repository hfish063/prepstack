from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session, delete, select

from app.submissions.models import ProblemSubmission
from app.submissions.schemas import (
    ProblemSubmissionCreate,
    SubmissionAttemptRead,
    SubmissionStatsRead,
)

MAX_ATTEMPTS_SHOWN = 20


def get_all_for_phase(db: Session, phase_id: int) -> list[ProblemSubmission]:
    return db.exec(
        select(ProblemSubmission)
        .where(ProblemSubmission.phase_id == phase_id)
        .order_by(ProblemSubmission.created_at, ProblemSubmission.id)
    ).all()


def get_all_for_problem(
    db: Session, user_id: str, problem_id: int
) -> list[ProblemSubmission]:
    """Retrieve the user's playground submissions, excluding interview submissions."""
    return db.exec(
        select(ProblemSubmission)
        .where(
            ProblemSubmission.user_id == user_id,
            ProblemSubmission.problem_id == problem_id,
            ProblemSubmission.phase_id == None,
        )
        .order_by(ProblemSubmission.created_at, ProblemSubmission.id)
    ).all()


def get_solved_problem_ids(db: Session, user_id: str) -> set[int]:
    """Retrieve ids of problems the user has an accepted playground submission for."""
    return set(
        db.exec(
            select(ProblemSubmission.problem_id)
            .where(
                ProblemSubmission.user_id == user_id,
                ProblemSubmission.phase_id == None,
                ProblemSubmission.accepted == True,
            )
            .distinct()
        ).all()
    )


def get_stats_for_phase(db: Session, phase_id: int) -> SubmissionStatsRead:
    submissions = get_all_for_phase(db, phase_id)

    attempts = [
        SubmissionAttemptRead(attempt_number=number, **submission.model_dump())
        for number, submission in enumerate(submissions, start=1)
    ]

    accepted_on_attempt = None
    for attempt in attempts:
        if attempt.accepted:
            accepted_on_attempt = attempt.attempt_number
            break

    return SubmissionStatsRead(
        attempt_count=len(attempts),
        accepted_on_attempt=accepted_on_attempt,
        attempts=attempts[-MAX_ATTEMPTS_SHOWN:],
    )


def save(
    db: Session, user_id: str, submission_create: ProblemSubmissionCreate
) -> ProblemSubmission:
    submission = ProblemSubmission(user_id=user_id, **submission_create.model_dump())

    try:
        db.add(submission)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise

    db.refresh(submission)
    return submission


def delete_all_for_phase(db: Session, phase_id: int) -> None:
    _delete_where(db, ProblemSubmission.phase_id == phase_id)


def delete_all_for_problem(db: Session, user_id: str, problem_id: int) -> None:
    """Delete the user's playground submissions, leaving interview submissions intact."""
    _delete_where(
        db,
        ProblemSubmission.user_id == user_id,
        ProblemSubmission.problem_id == problem_id,
        ProblemSubmission.phase_id == None,
    )


def _delete_where(db: Session, *conditions) -> None:
    statement = delete(ProblemSubmission).where(*conditions)

    try:
        db.exec(statement)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise
