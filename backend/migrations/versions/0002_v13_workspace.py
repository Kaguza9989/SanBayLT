"""V13 dual-mode demo sessions, applications with history, partner posts, and moderated scam reports."""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.create_table(
        "v13_demo_sessions",
        sa.Column("code", sa.String(12), primary_key=True),
        sa.Column("expires_at", sa.Integer, nullable=False, index=True),
        sa.Column("created_at", sa.String(25), nullable=False),
    )
    op.create_table(
        "v13_applications",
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
        sa.Column("idempotency_key", sa.String(64), nullable=True, index=True),
        sa.Column("job_id", sa.String(64), nullable=False),
        sa.Column("job_title", sa.String(200), nullable=False),
        sa.Column("company", sa.String(200), nullable=False),
        sa.Column("applicant_name", sa.String(120), nullable=False),
        sa.Column("phone", sa.String(60), nullable=False),
        sa.Column("area_id", sa.String(40), nullable=False),
        sa.Column("experience_summary", sa.String(2000), nullable=False),
        sa.Column("skills_text", sa.String(600), nullable=False),
        sa.Column("shared_with_employer", sa.Boolean, nullable=False),
        sa.Column("status", sa.String(16), nullable=False),
        sa.Column("status_history", sa.JSON, nullable=False),
        sa.Column("submitted_at", sa.String(25), nullable=False),
        sa.Column("updated_at", sa.String(25), nullable=False),
        sa.CheckConstraint("scope_type IN ('demo','operational')"),
        sa.CheckConstraint("status IN ('submitted','viewed','interview','accepted')"),
    )
    op.create_table(
        "v13_partner_posts",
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
        sa.Column("kind", sa.String(12), nullable=False),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("shield_score", sa.Integer, nullable=False),
        sa.Column("created_at", sa.String(25), nullable=False),
        sa.CheckConstraint("scope_type IN ('demo','operational')"),
        sa.CheckConstraint("kind IN ('job','course')"),
    )
    op.create_table(
        "v13_scam_reports",
        sa.Column("id", sa.String(40), primary_key=True),
        sa.Column("scope_type", sa.String(12), nullable=False, index=True),
        sa.Column("session_code", sa.String(12), nullable=True, index=True),
        sa.Column("source_channel", sa.String(120), nullable=False),
        sa.Column("excerpt_redacted", sa.String(500), nullable=False),
        sa.Column("risk_level", sa.String(20), nullable=False),
        sa.Column("score", sa.Integer, nullable=False),
        sa.Column("moderation_status", sa.String(16), nullable=False),
        sa.Column("reported_at", sa.String(25), nullable=False),
        sa.CheckConstraint("scope_type IN ('demo','operational')"),
        sa.CheckConstraint("moderation_status IN ('pending','approved','rejected')"),
    )


def downgrade() -> None:
    for name in (
        "v13_scam_reports",
        "v13_partner_posts",
        "v13_applications",
        "v13_demo_sessions",
    ):
        op.drop_table(name)
