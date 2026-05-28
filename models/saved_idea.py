import uuid
from datetime import datetime
from sqlalchemy import CheckConstraint, Column, ForeignKey, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from models import Base


def _uuid():
    return str(uuid.uuid4())


class SavedIdea(Base):
    __tablename__ = "saved_ideas"
    __table_args__ = (
        CheckConstraint("rating BETWEEN 1 AND 5", name="ck_saved_ideas_rating"),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    gap_id = Column(String(36), ForeignKey("gaps.id", ondelete="CASCADE"))
    user_session = Column(String(64))
    idea_text = Column(Text, nullable=False)
    rating = Column(Integer)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    gap = relationship("Gap", back_populates="saved_ideas")
