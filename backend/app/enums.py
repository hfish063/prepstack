from enum import Enum


class InterviewStatus(Enum):
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class PhaseType(Enum):
    BEHAVIORAL = "behavioral"
    CONCEPTUAL = "conceptual"
    TECHNICAL = "technical"


class PhaseStatus(Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class MessageRole(Enum):
    USER = "user"
    SYSTEM = "system"
    ASSISTANT = "assistant"


class MessageKind(Enum):
    MESSAGE = "message"
    HINT = "hint"


class Difficulty(Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class ExperienceLevel(Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class FeedbackType(Enum):
    STRENGTH = "strength"
    IMPROVEMENT = "improvement"
