from sqlmodel import Session, func, select

from app.coding_problems.models import CodingProblem


def get_all(db: Session) -> list[CodingProblem]:
    return db.exec(
        select(CodingProblem).where(CodingProblem.is_published == True)
    ).all()


def get(db: Session, problem_id: int) -> CodingProblem | None:
    """Retrieve a problem regardless of its published state, e.g. for interview phases."""
    return db.exec(
        select(CodingProblem).where(CodingProblem.id == problem_id)
    ).one_or_none()


def get_published(db: Session, problem_id: int) -> CodingProblem | None:
    return db.exec(
        select(CodingProblem).where(
            CodingProblem.id == problem_id, CodingProblem.is_published == True
        )
    ).one_or_none()


def get_random_published(db: Session) -> CodingProblem | None:
    return db.exec(
        select(CodingProblem)
        .where(CodingProblem.is_published == True)
        .order_by(func.random())
        .limit(1)
    ).one_or_none()
