from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


from models.product import Product
from models.comment import Comment
from models.gap import Gap
from models.trend import Trend
from models.analysis_task import AnalysisTask
from models.saved_idea import SavedIdea
from models.category_config import CategoryConfig

__all__ = [
    "Base",
    "Product",
    "Comment",
    "Gap",
    "Trend",
    "AnalysisTask",
    "SavedIdea",
    "CategoryConfig",
]
