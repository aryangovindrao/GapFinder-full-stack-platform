from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class TrendOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    category: str
    week_start: date
    launch_count: int
    gap_count: int
    saturation_score: float
    avg_upvotes: float
    created_at: datetime


class TrendListResponse(BaseModel):
    items: list[TrendOut]
    heatmap: dict[str, dict[str, float]]


class CategorySummary(BaseModel):
    category: str
    product_count: int
    gap_count: int
    avg_saturation_score: float
