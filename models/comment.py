import uuid
import json
from datetime import datetime
from sqlalchemy import Boolean, Column, Float, ForeignKey, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from models import Base


def _uuid():
    return str(uuid.uuid4())


class Comment(Base):
    __tablename__ = "comments"

    id = Column(String(36), primary_key=True, default=_uuid)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    body = Column(Text, nullable=False)
    author = Column(String(255))
    upvotes = Column(Integer, default=0)
    sentiment = Column(Float)
    keywords = Column(Text)  # JSON string; JSONB on PostgreSQL via migration override
    is_complaint = Column(Boolean, default=False)
    missing_features = Column(Text)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="comments")

    def get_keywords(self) -> list:
        if self.keywords is None:
            return []
        if isinstance(self.keywords, list):
            return self.keywords
        return json.loads(self.keywords)

    def set_keywords(self, value: list):
        self.keywords = json.dumps(value)

    def get_missing_features(self) -> list:
        if self.missing_features is None:
            return []
        if isinstance(self.missing_features, list):
            return self.missing_features
        return json.loads(self.missing_features)

    def set_missing_features(self, value: list):
        self.missing_features = json.dumps(value)
