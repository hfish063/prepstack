from sqlmodel import Session, select

from app.coding_problems.models import CodingProblem
from app.exceptions import ResourceNotFoundError
from app.interviews.phases.models import InterviewPhase


def get_all(db: Session) -> list[CodingProblem]:
    return db.exec(
        select(CodingProblem).where(CodingProblem.is_published == True)
    ).all()


def get(db: Session, problem_id: int) -> CodingProblem | None:
    statement = select(CodingProblem).where(
        CodingProblem.id == problem_id, CodingProblem.is_published == True
    )
    return db.exec(statement).one_or_none()


def get_for_phase(db: Session, phase: InterviewPhase) -> CodingProblem:
    problem = None

    if phase.coding_problem_id:
        problem = db.exec(
            select(CodingProblem).where(CodingProblem.id == phase.coding_problem_id)
        ).one_or_none()

    if not problem:
        raise ResourceNotFoundError("No coding problems exist for this phase.")

    return problem
