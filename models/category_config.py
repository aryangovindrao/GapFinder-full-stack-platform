import uuid
from datetime import datetime
from sqlalchemy import Boolean, Column, Integer, String, Text, DateTime
from models import Base


def _uuid():
    return str(uuid.uuid4())


class CategoryConfig(Base):
    __tablename__ = "category_configs"

    id = Column(String(36), primary_key=True, default=_uuid)
    name = Column(String(100), unique=True, nullable=False)
    display_name = Column(String(255))
    description = Column(Text)
    icon_slug = Column(String(50))
    is_enabled = Column(Boolean, default=True)
    scrape_priority = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.utcnow)
