from fastapi import APIRouter, Depends, Query, status
from sqlmodel import Session

from app.auth.clerk import get_current_user_id
from app.database.database import get_db
from app.enums import InterviewStatus
from app.interviews.evaluations import flows as evaluation_flows
from app.interviews.evaluations.schemas import InterviewSummaryRead
from app.interviews.sessions.flows import (
    complete_interview,
    create_interview_with_phases,
)
from app.interviews.notes.router import router as notes_router
from app.interviews.sessions.schemas import (
    InterviewSessionCreate,
    InterviewSessionRead,
    TopicRecommendationRequest,
)
from app.interviews.sessions import service as interview_session_service
from app.interviews.phases.schemas import InterviewPhaseRead
from app.interviews.phases.service import get_phases_for_interview
from app.openai import service as openai_service

router = APIRouter(prefix="/interviews")
router.include_router(notes_router)


@router.get("/all", response_model=list[InterviewSessionRead])
def find_all_interview_sessions(
    interview_status: InterviewStatus | None = Query(alias="status", default=None),
    limit: int | None = None,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    return interview_session_service.get_all(db, user_id, interview_status, limit)


@router.get("/{interview_id}", response_model=InterviewSessionRead)
def find_interview_session(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    return interview


@router.post(
    "/save", response_model=InterviewSessionRead, status_code=status.HTTP_201_CREATED
)
def save_interview_session(
    interview_create: InterviewSessionCreate,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    return create_interview_with_phases(db, interview_create, user_id)


@router.post("/topics/recommend", response_model=list[str])
def recommend_topics(
    request: TopicRecommendationRequest, user_id=Depends(get_current_user_id)
):
    return openai_service.generate_topic_recommendations(
        request.role, request.experience_level
    )


@router.delete("/delete/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interview_session(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    interview_session_service.delete(db, interview)


@router.get("/{interview_id}/phases", response_model=list[InterviewPhaseRead])
def find_phases_for_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    return get_phases_for_interview(db, interview)


@router.post("/{interview_id}/complete", response_model=InterviewSessionRead)
def complete_interview_session(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    return complete_interview(db, interview)


@router.get("/{interview_id}/evaluate", response_model=InterviewSummaryRead)
def get_interview_summary(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    return evaluation_flows.get_interview_summary(db, interview)


@router.post("/{interview_id}/evaluate", response_model=InterviewSummaryRead)
def evaluate_interview_session(
    interview_id: int,
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    interview = interview_session_service.get(db, user_id, interview_id)

    return evaluation_flows.evaluate_interview(db, interview)
