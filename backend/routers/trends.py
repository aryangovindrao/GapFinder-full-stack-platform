from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import distinct, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models.gap import Gap
from models.product import Product
from models.trend import Trend
from schemas.trend import CategorySummary, TrendListResponse, TrendOut
from utils.helpers import get_week_start
from datetime import date, timedelta

router = APIRouter(tags=["trends"])


@router.get("/trends", response_model=TrendListResponse)
async def list_trends(
    category: Optional[str] = Query(None),
    weeks_back: int = Query(12, ge=1, le=52),
    db: AsyncSession = Depends(get_db),
) -> TrendListResponse:
    cutoff: date = date.today() - timedelta(weeks=weeks_back)

    stmt = select(Trend).where(Trend.week_start >= cutoff).order_by(Trend.week_start)
    if category:
        stmt = stmt.where(Trend.category == category)
    rows = await db.execute(stmt)
    trends = list(rows.scalars().all())

    heatmap: dict[str, dict[str, float]] = {}
    for t in trends:
        iso = t.week_start.strftime("%Y-%W")
        heatmap.setdefault(t.category, {})[iso] = t.saturation_score

    return TrendListResponse(
        items=[TrendOut.model_validate(t) for t in trends],
        heatmap=heatmap,
    )


@router.get("/categories", response_model=list[CategorySummary])
async def list_categories(db: AsyncSession = Depends(get_db)) -> list[CategorySummary]:
    product_counts_result = await db.execute(
        select(Product.category, func.count(Product.id).label("cnt")).group_by(Product.category)
    )
    product_map: dict[str, int] = {r.category: r.cnt for r in product_counts_result}

    gap_counts_result = await db.execute(
        select(Gap.category, func.count(Gap.id).label("cnt")).group_by(Gap.category)
    )
    gap_map: dict[str, int] = {r.category: r.cnt for r in gap_counts_result}

    sat_result = await db.execute(
        select(Trend.category, func.avg(Trend.saturation_score).label("avg_sat"))
        .group_by(Trend.category)
    )
    sat_map: dict[str, float] = {r.category: r.avg_sat or 0.0 for r in sat_result}

    all_cats = sorted(set(product_map) | set(gap_map) | set(sat_map))
    return [
        CategorySummary(
            category=cat,
            product_count=product_map.get(cat, 0),
            gap_count=gap_map.get(cat, 0),
            avg_saturation_score=round(sat_map.get(cat, 0.0), 2),
        )
        for cat in all_cats
    ]
