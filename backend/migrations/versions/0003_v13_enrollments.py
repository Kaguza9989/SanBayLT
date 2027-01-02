"""V13 course enrollments & anonymized career/skill-gap aggregation."""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    op.create_table(
        "v13_course_enrollments",
        sa.Column("id", sa.String(40), primary_key=True),
        sa.Column("scope_type", sa.String(12), nullable=False, index=True),
        sa.Column("session_code", sa.String(12), nullable=True, index=True),
        sa.Column(
            "owner_user_id",
            sa.Integer,
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
            index=True,
        ),
        sa.Column("course_id", sa.String(64), nullable=False, index=True),
        sa.Column("course_title", sa.String(200), nullable=False),
        sa.Column("career_id", sa.String(64), nullable=False),
        sa.Column("missing_skills", sa.JSON, nullable=False),
        sa.Column("created_at", sa.String(25), nullable=False),
        sa.CheckConstraint("scope_type IN ('demo','operational')"),
    )


def downgrade() -> None:
    op.drop_table("v13_course_enrollments")
