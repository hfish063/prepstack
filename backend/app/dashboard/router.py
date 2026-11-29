from zoneinfo import ZoneInfo

from clerk_backend_api import Session
from fastapi import APIRouter, Depends

from app.auth.clerk import get_current_user_id
from app.dashboard.dependencies import valid_timezone
from app.dashboard.schemas import ActivityRead, DashboardSummaryRead
from app.database.database import get_db
from app.dashboard import service as dashboard_service

router = APIRouter(prefix="/dashboard")


@router.get("", response_model=DashboardSummaryRead)
def get_dashboard_summary(
    db: Session = Depends(get_db), user_id=Depends(get_current_user_id)
):
    return dashboard_service.get(db, user_id)


@router.get("/activity", response_model=list[ActivityRead])
def get_activity(
    tz: ZoneInfo = Depends(valid_timezone),
    db: Session = Depends(get_db),
    user_id=Depends(get_current_user_id),
):
    return dashboard_service.get_activity(db, user_id, tz)
