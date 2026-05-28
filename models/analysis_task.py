import uuid
from datetime import datetime
from sqlalchemy import CheckConstraint, Column, Integer, String, Text, DateTime
from models import Base


def _uuid():
    return str(uuid.uuid4())


class AnalysisTask(Base):
    __tablename__ = "analysis_tasks"
    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'running', 'completed', 'failed')",
            name="ck_analysis_tasks_status",
        ),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    category = Column(String(100))
    status = Column(String(20), default="pending")
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    error_msg = Column(Text)
    products_found = Column(Integer, default=0)
    gaps_found = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
