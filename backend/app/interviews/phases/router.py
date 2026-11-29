from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session
from starlette import status

from app.auth.clerk import get_current_user_id
from app.coding_problems.flows import submit_candidate_code
from app.coding_problems.schemas import RunCodeRequest
from app.database.database import get_db
from app.enums import PhaseType
from app.interviews.phases.exceptions import InvalidPhaseTypeError
from app.interviews.phases.models import InterviewPhase
from app.interviews.phases.schemas import InterviewPhaseRead
from app.interviews.phases import service as phase_service
from app.judge0.dependencies import Judge0ExecutionDeps
from app.messages.schemas import MessageRead
from app.messages import service as message_service
from app.submissions.schemas import (
    ProblemSubmissionHistoryRead,
    ProblemSubmissionSummaryRead,
)
from app.submissions import service as submission_service

router = APIRouter(prefix="/phases")


def get_technical_phase(
    phase_id: int, db: Session = Depends(get_db), user_id=Depends(get_current_user_id)
) -> InterviewPhase:
    return _require_coding_problem(
        phase_service.get_phase_for_user(db, phase_id, user_id)
    )


def get_mutable_technical_phase(
    phase_id: int, db: Session = Depends(get_db), user_id=Depends(get_current_user_id)
) -> InterviewPhase:
    return _require_coding_problem(
        phase_service.get_mutable_phase_for_user(db, phase_id, user_id)
    )


def _require_coding_problem(phase: InterviewPhase) -> InterviewPhase:
    if phase.phase_type != PhaseType.TECHNICAL or phase.coding_problem_id is None:
        raise InvalidPhaseTypeError(
            "This interview phase does not support code execution."
        )

    return phase


TechnicalPhase = Annotated[InterviewPhase, Depends(get_technical_phase)]
MutableTechnicalPhase = Annotated[InterviewPhase, Depends(get_mutable_technical_phase)]


@router.get("/{phase_id}/messages", response_model=list[MessageRead])
def find_messages_for_phase(
    phase_id: int, db: Session = Depends(get_db), user_id=Depends(get_current_user_id)
):
    phase = phase_service.get_phase_for_user(db, phase_id, user_id)

    return message_service.get_all_by_phase(db, phase)


@router.post(
    "/{phase_id}/advance/{target_phase_index}", response_model=InterviewPhaseRead
)
def advance_phase(
    phase_id: int,
    target_phase_index: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    current_phase = phase_service.get_mutable_phase_for_user(db, phase_id, user_id)

    return phase_service.advance_phase_to_target(
        db, user_id, current_phase, target_phase_index
    )


@router.post("/{phase_id}/submit", response_model=ProblemSubmissionSummaryRead)
def submit_phase_code(
    phase: MutableTechnicalPhase,
    run_code_request: RunCodeRequest,
    deps: Judge0ExecutionDeps = Depends(Judge0ExecutionDeps),
    user_id=Depends(get_current_user_id),
) -> ProblemSubmissionSummaryRead:
    return submit_candidate_code(
        deps, user_id, phase.coding_problem_id, run_code_request, phase_id=phase.id
    )


@router.get(
    "/{phase_id}/submissions", response_model=list[ProblemSubmissionHistoryRead]
)
def find_submissions_for_phase(phase: TechnicalPhase, db: Session = Depends(get_db)):
    return submission_service.get_all_for_phase(db, phase.id)


@router.delete(
    "/{phase_id}/submissions",
    response_model=None,
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_submissions_for_phase(
    phase: MutableTechnicalPhase, db: Session = Depends(get_db)
):
    return submission_service.delete_all_for_phase(db, phase.id)
