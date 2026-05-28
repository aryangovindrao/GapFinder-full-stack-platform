from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    product_id: str
    body: str
    author: Optional[str] = None
    upvotes: int = 0
    sentiment: Optional[float] = None
    keywords: Optional[list] = None
    created_at: datetime


class ProductBase(BaseModel):
    name: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    category: str
    upvotes: int = 0
    comments_count: int = 0
    maker_name: Optional[str] = None
    launch_date: date
    ph_url: str
    thumbnail_url: Optional[str] = None
    sentiment_score: Optional[float] = None


class ProductCreate(ProductBase):
    ph_id: Optional[str] = None


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ph_id: Optional[str] = None
    created_at: datetime


class ProductDetail(ProductOut):
    comments: list[CommentOut] = []
    associated_gap_ids: list[str] = []


class PaginatedProducts(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    limit: int
