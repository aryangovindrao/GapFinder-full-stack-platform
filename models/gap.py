import uuid
import json
from datetime import datetime
from sqlalchemy import Boolean, CheckConstraint, Column, Float, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from models import Base


def _uuid():
    return str(uuid.uuid4())


class Gap(Base):
    __tablename__ = "gaps"
    __table_args__ = (
        CheckConstraint("priority IN ('HIGH', 'MEDIUM', 'LOW')", name="ck_gaps_priority"),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    title = Column(String(512), nullable=False)
    description = Column(Text)
    category = Column(String(100), nullable=False)
    complaint_frequency = Column(Integer, default=0)
    opportunity_score = Column(Float, default=0.0)
    priority = Column(String(10), default="MEDIUM")
    affected_product_ids = Column(Text)  # JSON string
    example_complaints = Column(Text)   # JSON string (max 5)
    missing_features = Column(Text)     # JSON string
    ai_recommendation = Column(Text)
    ai_severity = Column(String(10))
    cluster_id = Column(Integer)
    embedding_hash = Column(String(64))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    saved_ideas = relationship("SavedIdea", back_populates="gap", cascade="all, delete-orphan")
    trends = relationship("Trend", back_populates="top_gap")

    def get_affected_product_ids(self) -> list:
        if self.affected_product_ids is None:
            return []
        if isinstance(self.affected_product_ids, list):
            return self.affected_product_ids
        return json.loads(self.affected_product_ids)

    def set_affected_product_ids(self, value: list):
        self.affected_product_ids = json.dumps(value)

    def get_example_complaints(self) -> list:
        if self.example_complaints is None:
            return []
        if isinstance(self.example_complaints, list):
            return self.example_complaints
        return json.loads(self.example_complaints)

    def set_example_complaints(self, value: list):
        self.example_complaints = json.dumps(value[:5])

    def get_missing_features(self) -> list:
        if self.missing_features is None:
            return []
        if isinstance(self.missing_features, list):
            return self.missing_features
        return json.loads(self.missing_features)

    def set_missing_features(self, value: list):
        self.missing_features = json.dumps(value)
