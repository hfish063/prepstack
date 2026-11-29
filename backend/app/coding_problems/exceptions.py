from http import HTTPStatus

from app.exceptions import PrepStackError


class NoTestCasesConfiguredError(PrepStackError):
    status_code = HTTPStatus.BAD_REQUEST
