from sqlmodel import Session

from app.enums import PhaseType
from app.interviews.phases.models import InterviewPhase
from app.openai.service import generate_questions_for_interview_phase
from app.questions import service as question_service
from app.questions.models import InterviewQuestion
from app.questions.saved import flows as saved_question_flows
from app.questions.saved.schemas import SavedQuestionCreate
from app.questions.schemas import (
    CustomQuestionAdd,
    CustomQuestionBatchAdd,
    InterviewQuestionCreate,
)


def generate_questions(phase: InterviewPhase) -> list[InterviewQuestionCreate]:
    """Generates questions for provided interview phase."""
    if not supports_questions(phase):
        raise ValueError("Questions are not supported for this interview phase.")

    return generate_questions_for_interview_phase(phase)


def supports_questions(phase: InterviewPhase) -> bool:
    """Checks if the interview phase supports questions.

    i.e. technical phase supports coding problems, not traditional questions.
    """
    return bool(phase.question_count) and phase.phase_type != PhaseType.TECHNICAL


def add_question_to_interview(
    db: Session, phase: InterviewPhase, question_add: CustomQuestionAdd, user_id: str
) -> InterviewQuestion:
    """Add a custom question to a pre-existing interview phase.

    Optionally saves the question to the user's question bank.
    """
    next_ordinal = _get_next_ordinal(db, phase)

    question_create = InterviewQuestionCreate(
        text=question_add.text, ordinal=next_ordinal
    )

    question = question_service.save(db, phase, question_create)

    if question_add.save_to_question_bank:
        saved_question_flows.create_saved_question(
            db,
            SavedQuestionCreate(
                content=question.text,
                phase_type=phase.phase_type,
                source_question_id=question.id,
            ),
            user_id,
        )

    return question


def add_questions_to_interview(
    db: Session, phase: InterviewPhase, batch_add: CustomQuestionBatchAdd
) -> list[InterviewQuestion]:
    """Add several custom questions to a pre-existing interview phase, in order."""
    next_ordinal = _get_next_ordinal(db, phase)

    questions_create = [
        InterviewQuestionCreate(text=text, ordinal=next_ordinal + offset)
        for offset, text in enumerate(batch_add.texts)
    ]

    return question_service.save_all(db, phase, questions_create)


def _get_next_ordinal(db: Session, phase: InterviewPhase) -> int:
    """Custom questions are placed at the end of the ordinal list."""
    questions = question_service.get_all_for_phase(db, phase)

    return questions[-1].ordinal + 1 if questions else 1
