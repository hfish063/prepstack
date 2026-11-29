from http import HTTPStatus

from app.exceptions import PrepStackError


class InvalidPhaseTypeError(PrepStackError):
    status_code = HTTPStatus.UNPROCESSABLE_CONTENT
