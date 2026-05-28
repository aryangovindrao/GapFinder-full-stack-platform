import uuid
from datetime import date, datetime
from sqlalchemy import Boolean, Column, Date, Float, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from models import Base


def _uuid():
    return str(uuid.uuid4())


class Product(Base):
    __tablename__ = "products"

    id = Column(String(36), primary_key=True, default=_uuid)
    ph_id = Column(String(64), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    tagline = Column(String(512))
    description = Column(Text)
    category = Column(String(100), nullable=False)
    upvotes = Column(Integer, default=0)
    comments_count = Column(Integer, default=0)
    maker_name = Column(String(255))
    maker_twitter = Column(String(100))
    launch_date = Column(Date, nullable=False)
    ph_url = Column(String(512), unique=True, nullable=False)
    thumbnail_url = Column(String(512))
    sentiment_score = Column(Float)
    gap_relevance = Column(Float, default=0.0)
    is_analyzed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    comments = relationship("Comment", back_populates="product", cascade="all, delete-orphan")
