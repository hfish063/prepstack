from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.exceptions import PrepStackError


def valid_timezone(timezone: str = "UTC") -> ZoneInfo:
    try:
        return ZoneInfo(timezone)
    except (ZoneInfoNotFoundError, ValueError):
        raise PrepStackError(f"Invalid timezone: {timezone}")