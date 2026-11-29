"""Make submission phase optional

Revision ID: f803ef26e036
Revises: 0fa68d18de53
Create Date: 2026-11-28 19:00:37.739934

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "f803ef26e036"
down_revision: Union[str, Sequence[str], None] = "0fa68d18de53"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column(
        "problem_submissions", "phase_id", existing_type=sa.INTEGER(), nullable=True
    )
    op.create_index(
        "ix_problem_submissions_user_problem",
        "problem_submissions",
        ["user_id", "problem_id"],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(
        "ix_problem_submissions_user_problem", table_name="problem_submissions"
    )
    # Playground submissions have no phase and cannot satisfy the NOT NULL constraint
    op.execute("DELETE FROM problem_submissions WHERE phase_id IS NULL")
    op.alter_column(
        "problem_submissions", "phase_id", existing_type=sa.INTEGER(), nullable=False
    )
