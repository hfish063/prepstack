from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session
from starlette import status

from app.auth.clerk import get_current_user_id
from app.coding_problems.flows import (
    get_coding_problem_details,
    list_coding_problems,
    run_against_examples,
    submit_candidate_code,
)
from app.coding_problems.models import CodingProblem
from app.coding_problems.schemas import (
    CodingProblemRead,
    CodingProblemSummaryRead,
    RunCodeRequest,
)
from app.coding_problems import service as coding_problem_service
from app.database.database import get_db
from app.exceptions import ResourceNotFoundError
from app.judge0.dependencies import Judge0ExecutionDeps
from app.language_templates.schemas import ProblemLanguageTemplateRead
from app.language_templates import service as language_template_service
from app.submissions.schemas import (
    ProblemSubmissionHistoryRead,
    ProblemSubmissionSummaryRead,
    SubmissionResultRead,
)
from app.submissions import service as submission_service

router = APIRouter(prefix="/coding-problems")


def get_current_coding_problem(
    problem_id: int, db: Session = Depends(get_db)
) -> CodingProblem:
    problem = coding_problem_service.get_published(db, problem_id)

    if not problem:
        raise ResourceNotFoundError("Coding problem with this id does not exist.")

    return problem


CurrentCodingProblem = Annotated[CodingProblem, Depends(get_current_coding_problem)]


@router.get("", response_model=list[CodingProblemSummaryRead])
def find_all_coding_problems(
    db: Session = Depends(get_db), user_id=Depends(get_current_user_id)
):
    return list_coding_problems(db, user_id)


@router.get("/{problem_id}", response_model=CodingProblemRead)
def find_coding_problem(problem: CurrentCodingProblem, db: Session = Depends(get_db)):
    return get_coding_problem_details(db, problem)


@router.get("/{problem_id}/template", response_model=ProblemLanguageTemplateRead)
def find_coding_problem_language_template(
    problem: CurrentCodingProblem,
    language_id: int,
    db: Session = Depends(get_db),
):
    return language_template_service.get_for_problem(db, problem.id, language_id)


@router.post("/{problem_id}/run")
def run_code(
    problem: CurrentCodingProblem,
    run_code_request: RunCodeRequest,
    deps: Judge0ExecutionDeps = Depends(Judge0ExecutionDeps),
    user_id=Depends(get_current_user_id),
) -> list[SubmissionResultRead]:
    return run_against_examples(deps, problem.id, run_code_request)


@router.post("/{problem_id}/submit", response_model=ProblemSubmissionSummaryRead)
def submit_code(
    problem: CurrentCodingProblem,
    run_code_request: RunCodeRequest,
    deps: Judge0ExecutionDeps = Depends(Judge0ExecutionDeps),
    user_id=Depends(get_current_user_id),
) -> ProblemSubmissionSummaryRead:
    return submit_candidate_code(deps, user_id, problem.id, run_code_request)


@router.get(
    "/{problem_id}/submissions", response_model=list[ProblemSubmissionHistoryRead]
)
def find_problem_submissions(
    problem: CurrentCodingProblem,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    return submission_service.get_all_for_problem(db, user_id, problem.id)


@router.delete(
    "/{problem_id}/submissions",
    response_model=None,
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_problem_submissions(
    problem: CurrentCodingProblem,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    return submission_service.delete_all_for_problem(db, user_id, problem.id)
