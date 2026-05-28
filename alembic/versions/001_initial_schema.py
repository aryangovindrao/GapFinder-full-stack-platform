"""Initial schema

Revision ID: 001
Revises:
Create Date: 2026-05-28
"""

from alembic import op
import sqlalchemy as sa
from datetime import datetime

revision = "001"
down_revision = None
branch_labels = None
depends_on = None

_CATEGORY_SEEDS = [
    {"name": "developer-tools",  "display_name": "Developer Tools",  "icon_slug": "code",          "scrape_priority": 8},
    {"name": "ai-ml",            "display_name": "AI / ML",          "icon_slug": "cpu",           "scrape_priority": 10},
    {"name": "productivity",     "display_name": "Productivity",      "icon_slug": "lightning",     "scrape_priority": 7},
    {"name": "marketing",        "display_name": "Marketing",         "icon_slug": "megaphone",     "scrape_priority": 6},
    {"name": "design-tools",     "display_name": "Design Tools",      "icon_slug": "brush",         "scrape_priority": 6},
    {"name": "no-code",          "display_name": "No-Code",           "icon_slug": "puzzle",        "scrape_priority": 7},
    {"name": "health-fitness",   "display_name": "Health & Fitness",  "icon_slug": "heart",         "scrape_priority": 5},
    {"name": "fintech",          "display_name": "Fintech",           "icon_slug": "dollar",        "scrape_priority": 6},
    {"name": "education",        "display_name": "Education",         "icon_slug": "book",          "scrape_priority": 6},
    {"name": "e-commerce",       "display_name": "E-Commerce",        "icon_slug": "cart",          "scrape_priority": 5},
    {"name": "social-media",     "display_name": "Social Media",      "icon_slug": "share",         "scrape_priority": 5},
    {"name": "devops",           "display_name": "DevOps",            "icon_slug": "server",        "scrape_priority": 7},
]


def upgrade() -> None:
    products_table = op.create_table(
        "products",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("ph_id", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("tagline", sa.String(512)),
        sa.Column("description", sa.Text),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column("upvotes", sa.Integer, server_default="0"),
        sa.Column("comments_count", sa.Integer, server_default="0"),
        sa.Column("maker_name", sa.String(255)),
        sa.Column("maker_twitter", sa.String(100)),
        sa.Column("launch_date", sa.Date, nullable=False),
        sa.Column("ph_url", sa.String(512), nullable=False, unique=True),
        sa.Column("thumbnail_url", sa.String(512)),
        sa.Column("sentiment_score", sa.Float),
        sa.Column("gap_relevance", sa.Float, server_default="0.0"),
        sa.Column("is_analyzed", sa.Boolean, server_default="0"),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.Column("updated_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )

    op.create_index("idx_products_category", "products", ["category"])
    op.create_index("idx_products_launch_date", "products", [sa.text("launch_date DESC")])
    op.create_index("idx_products_upvotes", "products", [sa.text("upvotes DESC")])
    op.create_index("idx_products_sentiment", "products", ["sentiment_score"])
    op.create_index("idx_products_category_date", "products", ["category", sa.text("launch_date DESC")])

    comments_table = op.create_table(
        "comments",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False),
        sa.Column("body", sa.Text, nullable=False),
        sa.Column("author", sa.String(255)),
        sa.Column("upvotes", sa.Integer, server_default="0"),
        sa.Column("sentiment", sa.Float),
        sa.Column("keywords", sa.Text),
        sa.Column("is_complaint", sa.Boolean, server_default="0"),
        sa.Column("missing_features", sa.Text),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )

    op.create_index("idx_comments_product_id", "comments", ["product_id"])
    op.create_index("idx_comments_sentiment", "comments", ["sentiment"])
    op.create_index(
        "idx_comments_is_complaint",
        "comments",
        ["is_complaint"],
        postgresql_where=sa.text("is_complaint = TRUE"),
    )

    gaps_table = op.create_table(
        "gaps",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("title", sa.String(512), nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column("complaint_frequency", sa.Integer, server_default="0"),
        sa.Column("opportunity_score", sa.Float, server_default="0.0"),
        sa.Column("priority", sa.String(10), server_default="MEDIUM"),
        sa.Column("affected_product_ids", sa.Text),
        sa.Column("example_complaints", sa.Text),
        sa.Column("missing_features", sa.Text),
        sa.Column("ai_recommendation", sa.Text),
        sa.Column("ai_severity", sa.String(10)),
        sa.Column("cluster_id", sa.Integer),
        sa.Column("embedding_hash", sa.String(64)),
        sa.Column("is_active", sa.Boolean, server_default="1"),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.Column("updated_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )
    op.create_check_constraint(
        "ck_gaps_priority", "gaps", "priority IN ('HIGH', 'MEDIUM', 'LOW')"
    )

    op.create_index("idx_gaps_category", "gaps", ["category"])
    op.create_index("idx_gaps_opportunity_score", "gaps", [sa.text("opportunity_score DESC")])
    op.create_index("idx_gaps_priority", "gaps", ["priority"])
    op.create_index(
        "idx_gaps_active",
        "gaps",
        ["is_active"],
        postgresql_where=sa.text("is_active = TRUE"),
    )

    trends_table = op.create_table(
        "trends",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column("week_start", sa.Date, nullable=False),
        sa.Column("launch_count", sa.Integer, server_default="0"),
        sa.Column("gap_count", sa.Integer, server_default="0"),
        sa.Column("saturation_score", sa.Float, server_default="0.0"),
        sa.Column("avg_upvotes", sa.Float, server_default="0.0"),
        sa.Column("avg_sentiment", sa.Float, server_default="0.0"),
        sa.Column("top_gap_id", sa.String(36), sa.ForeignKey("gaps.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.UniqueConstraint("category", "week_start", name="uq_trends_category_week"),
    )

    op.create_index("idx_trends_category_week", "trends", ["category", sa.text("week_start DESC")])

    op.create_table(
        "analysis_tasks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("category", sa.String(100)),
        sa.Column("status", sa.String(20), server_default="pending"),
        sa.Column("started_at", sa.DateTime),
        sa.Column("completed_at", sa.DateTime),
        sa.Column("error_msg", sa.Text),
        sa.Column("products_found", sa.Integer, server_default="0"),
        sa.Column("gaps_found", sa.Integer, server_default="0"),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )
    op.create_check_constraint(
        "ck_analysis_tasks_status",
        "analysis_tasks",
        "status IN ('pending', 'running', 'completed', 'failed')",
    )

    op.create_table(
        "saved_ideas",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("gap_id", sa.String(36), sa.ForeignKey("gaps.id", ondelete="CASCADE"), nullable=True),
        sa.Column("user_session", sa.String(64)),
        sa.Column("idea_text", sa.Text, nullable=False),
        sa.Column("rating", sa.Integer),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )
    op.create_check_constraint(
        "ck_saved_ideas_rating", "saved_ideas", "rating BETWEEN 1 AND 5"
    )

    category_configs_table = op.create_table(
        "category_configs",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False, unique=True),
        sa.Column("display_name", sa.String(255)),
        sa.Column("description", sa.Text),
        sa.Column("icon_slug", sa.String(50)),
        sa.Column("is_enabled", sa.Boolean, server_default="1"),
        sa.Column("scrape_priority", sa.Integer, server_default="5"),
        sa.Column("created_at", sa.DateTime, server_default=sa.text("CURRENT_TIMESTAMP")),
    )

    import uuid
    now = datetime.utcnow().isoformat()
    seed_rows = [
        {
            "id": str(uuid.uuid4()),
            "name": cat["name"],
            "display_name": cat["display_name"],
            "description": None,
            "icon_slug": cat["icon_slug"],
            "is_enabled": True,
            "scrape_priority": cat["scrape_priority"],
            "created_at": now,
        }
        for cat in _CATEGORY_SEEDS
    ]
    op.bulk_insert(category_configs_table, seed_rows)


def downgrade() -> None:
    op.drop_table("saved_ideas")
    op.drop_table("analysis_tasks")
    op.drop_table("trends")
    op.drop_table("gaps")
    op.drop_table("comments")
    op.drop_table("products")
    op.drop_table("category_configs")
