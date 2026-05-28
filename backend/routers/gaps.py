from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models.gap import Gap
from schemas.gap import GapOut, PaginatedGaps

router = APIRouter(prefix="/gaps", tags=["gaps"])


@router.get("", response_model=PaginatedGaps)
async def list_gaps(
    category: Optional[str] = Query(None),
    min_opportunity_score: Optional[float] = Query(None, ge=0.0, le=100.0),
    priority: Optional[str] = Query(None, pattern="^(HIGH|MEDIUM|LOW)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> PaginatedGaps:
    filters = []
    if category:
        filters.append(Gap.category == category)
    if min_opportunity_score is not None:
        filters.append(Gap.opportunity_score >= min_opportunity_score)

    count_stmt = select(func.count()).select_from(Gap)
    if filters:
        count_stmt = count_stmt.where(and_(*filters))
    total = (await db.execute(count_stmt)).scalar_one()

    stmt = select(Gap).order_by(Gap.opportunity_score.desc())
    if filters:
        stmt = stmt.where(and_(*filters))
    stmt = stmt.offset((page - 1) * limit).limit(limit)
    rows = await db.execute(stmt)
    items = list(rows.scalars().all())

    # Priority filter applied in Python since it is not stored in the model
    if priority:
        thresholds = {"HIGH": 70.0, "MEDIUM": 40.0, "LOW": 0.0}
        ceilings = {"HIGH": 100.0, "MEDIUM": 70.0, "LOW": 40.0}
        lo = thresholds[priority]
        hi = ceilings[priority]
        items = [g for g in items if lo <= g.opportunity_score < hi or (priority == "HIGH" and g.opportunity_score >= 70)]

    return PaginatedGaps(
        items=[GapOut.model_validate(g) for g in items],
        total=total,
        page=page,
        limit=limit,
    )


@router.get("/{gap_id}", response_model=GapOut)
async def get_gap(gap_id: str, db: AsyncSession = Depends(get_db)) -> GapOut:
    result = await db.execute(select(Gap).where(Gap.id == gap_id))
    gap = result.scalar_one_or_none()
    if gap is None:
        raise HTTPException(status_code=404, detail="Gap not found")
    return GapOut.model_validate(gap)
