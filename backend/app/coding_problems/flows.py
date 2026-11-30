import json
from typing import Any

from sqlmodel import Session

from app.coding_problems.models import CodingProblem
from app.coding_problems.exceptions import (
    NoTestCasesConfiguredError,
)
from app.coding_problems.schemas import (
    CodingProblemRead,
    CodingProblemSummaryRead,
    RunCodeRequest,
)
from app.coding_problems import service as coding_problem_service
from app.language_templates import service as language_template_service
from app.programming_languages.service import (
    get_available_languages_for_problem,
    get_programming_language,
)
from app.test_cases.models import ProblemTestCase
from app.test_cases.service import (
    get_example_cases_for_problem,
    get_test_cases_for_problem,
)
from app.judge0.client import (
    poll_submission_batch,
    create_submission_batch,
)
from app.judge0.dependencies import Judge0ExecutionDeps
from app.submissions import service as submissions_service
from app.submissions.schemas import (
    ProblemSubmissionCreate,
    ProblemSubmissionSummaryRead,
    SubmissionResultRead,
)

CANDIDATE_CODE_STUB = "##CANDIDATE_CODE##"


def get_coding_problem_details(
    db: Session, problem: CodingProblem
) -> CodingProblemRead:
    examples = get_example_cases_for_problem(db, problem.id)
    languages = get_available_languages_for_problem(db, problem.id)

    return CodingProblemRead(
        **problem.model_dump(), examples=examples, languages=languages
    )


def list_coding_problems(db: Session, user_id: str) -> list[CodingProblemSummaryRead]:
    problems = coding_problem_service.get_all(db)
    solved_ids = submissions_service.get_solved_problem_ids(db, user_id)

    return [
        CodingProblemSummaryRead(
            **problem.model_dump(), solved=problem.id in solved_ids
        )
        for problem in problems
    ]


def run_against_examples(
    deps: Judge0ExecutionDeps,
    problem_id: int,
    request: RunCodeRequest,
) -> list[SubmissionResultRead]:
    """Runs candidate code against the non-hidden (example) test cases

    Ephemeral process, results are not persisted to the database at any stage.
    """
    language_id = request.language_id

    template = language_template_service.get_for_problem(
        deps.db, problem_id, language_id
    )

    examples = get_example_cases_for_problem(deps.db, problem_id)
    if not examples:
        return []

    # Insert the candidate's code into our driver code to ensure it has an execution point
    source_code = _splice_driver_code(template.driver_code, request.source_code)

    problem = coding_problem_service.get(deps.db, problem_id)

    results = _execute_code(
        deps, source_code, language_id, examples, problem.order_insensitive
    )

    return results


def submit_candidate_code(
    deps: Judge0ExecutionDeps,
    user_id: str,
    problem_id: int,
    request: RunCodeRequest,
    phase_id: int | None = None,
) -> ProblemSubmissionSummaryRead:
    """Runs candidate code against all test cases for the problem.

    Submissions without a phase belong to the playground, outside of any interview.
    """
    template = language_template_service.get_for_problem(
        deps.db, problem_id, request.language_id
    )

    test_cases = get_test_cases_for_problem(deps.db, problem_id)

    if not test_cases:
        raise NoTestCasesConfiguredError("This problem has no test cases configured.")

    source_code = _splice_driver_code(template.driver_code, request.source_code)

    problem = coding_problem_service.get(deps.db, problem_id)

    results = _execute_code(
        deps,
        source_code,
        request.language_id,
        test_cases,
        problem.order_insensitive,
    )
    stderr, compile_err = _get_submission_errors(results)

    passed_cases = sum(1 for result in results if result.passed == True)

    submission = submissions_service.save(
        deps.db,
        user_id=user_id,
        submission_create=ProblemSubmissionCreate(
            problem_id=problem_id,
            language_id=request.language_id,
            phase_id=phase_id,
            source_code=request.source_code,
            passed_test_cases=passed_cases,
            total_test_cases=len(test_cases),
            accepted=all(result.passed for result in results),
        ),
    )

    return ProblemSubmissionSummaryRead(
        accepted=submission.accepted,
        total_test_cases=len(test_cases),
        passed_test_cases=passed_cases,
        stderr=stderr,
        compile_output=compile_err,
    )


def _splice_driver_code(driver_code: str, candidate_code: str) -> str:
    if CANDIDATE_CODE_STUB not in driver_code:
        raise ValueError("Driver code is missing the candidate code placeholder.")

    return driver_code.replace(CANDIDATE_CODE_STUB, candidate_code)


def _execute_code(
    deps: Judge0ExecutionDeps,
    source_code: str,
    language_id: int,
    test_cases: list[ProblemTestCase],
    order_insensitive: bool = False,
) -> list[SubmissionResultRead]:
    if not test_cases:
        return []

    language = get_programming_language(deps.db, language_id)

    expected_inputs = [json.dumps(case.input) for case in test_cases]

    tokens = create_submission_batch(
        deps.client, source_code, language.judge0_language_id, expected_inputs
    )

    judge0_results = poll_submission_batch(deps.client, tokens)

    if len(judge0_results) != len(test_cases):
        raise RuntimeError(
            "Judge0 returned an unexpected number of submission results."
        )

    results = []
    for test_case, result in zip(test_cases, judge0_results):
        actual_output = None

        if result.stdout:
            try:
                actual_output = json.loads(result.stdout)
            except json.JSONDecodeError:
                pass

        passed = _outputs_match(
            test_case.expected_output, actual_output, order_insensitive
        )

        results.append(
            SubmissionResultRead(
                test_case_id=test_case.id,
                passed=passed,
                output=actual_output,
                stderr=result.stderr,
                compile_output=result.compile_output,
            )
        )

    return results


def _normalize(value: Any) -> Any:
    """Recursively sort lists so element order is ignored at every level."""
    if isinstance(value, list):
        return sorted((_normalize(v) for v in value), key=json.dumps)
    return value


def _outputs_match(expected: Any, actual: Any, order_insensitive: bool) -> bool:
    if order_insensitive:
        return _normalize(expected) == _normalize(actual)
    return expected == actual


def _get_submission_errors(
    results: list[SubmissionResultRead],
) -> tuple[str | None, str | None]:
    for result in results:
        if result.stderr or result.compile_output:
            return (result.stderr, result.compile_output)

    return (None, None)
