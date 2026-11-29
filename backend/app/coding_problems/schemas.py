from datetime import datetime

from pydantic import Field

from app.enums import Difficulty
from app.schemas import CamelModel
from app.test_cases.schemas import ProblemExampleRead
from app.programming_languages.schemas import ProgrammingLanguageRead


class CodingProblemRead(CamelModel):
    id: int
    title: str
    prompt: str
    difficulty: Difficulty
    examples: list[ProblemExampleRead]
    languages: list[
        ProgrammingLanguageRead
    ]  # Languages w/ enabled support for this problem, derived via ProblemLanguageTemplate
    created_at: datetime
    updated_at: datetime


class CodingProblemSummaryRead(CamelModel):
    id: int
    title: str
    difficulty: Difficulty
    solved: bool
    created_at: datetime
    updated_at: datetime


class RunCodeRequest(CamelModel):
    source_code: str = Field(min_length=1, max_length=50_000)
    language_id: int
