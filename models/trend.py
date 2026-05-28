import uuid
from datetime import datetime, date
from sqlalchemy import Column, Date, Float, ForeignKey, Integer, String, DateTime, UniqueConstraint
from sqlalchemy.orm import relationship
from models import Base


def _uuid():
    return str(uuid.uuid4())


class Trend(Base):
    __tablename__ = "trends"
    __table_args__ = (
        UniqueConstraint("category", "week_start", name="uq_trends_category_week"),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    category = Column(String(100), nullable=False)
    week_start = Column(Date, nullable=False)
    launch_count = Column(Integer, default=0)
    gap_count = Column(Integer, default=0)
    saturation_score = Column(Float, default=0.0)
    avg_upvotes = Column(Float, default=0.0)
    avg_sentiment = Column(Float, default=0.0)
    top_gap_id = Column(String(36), ForeignKey("gaps.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    top_gap = relationship("Gap", back_populates="trends")
