from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class GapBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    complaint_frequency: int = 0
    opportunity_score: float = Field(default=0.0, ge=0.0, le=100.0)
    affected_products: Optional[list] = None
    example_complaints: Optional[list] = None
    ai_recommendation: Optional[str] = None


class GapOut(GapBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
    updated_at: datetime


class PaginatedGaps(BaseModel):
    items: list[GapOut]
    total: int
    page: int
    limit: int


class GenerateIdeaRequest(BaseModel):
    gap_id: Optional[str] = None
    prompt: Optional[str] = None

    def validate_input(self) -> None:
        if not self.gap_id and not self.prompt:
            raise ValueError("Either gap_id or prompt must be provided")


class AnalyzeRequest(BaseModel):
    category: str
    force_refresh: bool = False
