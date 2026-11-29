"""Convert experience level to enum

Revision ID: 0fa68d18de53
Revises: 6511631c484f
Create Date: 2026-11-28 15:58:10.972774

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "0fa68d18de53"
down_revision: Union[str, Sequence[str], None] = "6511631c484f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

experience_level = postgresql.ENUM(
    "BEGINNER", "INTERMEDIATE", "ADVANCED", name="experiencelevel"
)


def upgrade() -> None:
    """Upgrade schema."""
    experience_level.create(op.get_bind())

    # Existing free-text values (e.g. "Beginner") map onto the enum names;
    # any value outside the enum fails the cast and aborts the migration.
    op.alter_column(
        "interview_sessions",
        "experience_level",
        type_=experience_level,
        existing_type=sa.VARCHAR(),
        existing_nullable=False,
        postgresql_using="upper(trim(experience_level))::experiencelevel",
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column(
        "interview_sessions",
        "experience_level",
        type_=sa.VARCHAR(),
        existing_type=experience_level,
        existing_nullable=False,
        postgresql_using="initcap(experience_level::text)",
    )

    experience_level.drop(op.get_bind())
