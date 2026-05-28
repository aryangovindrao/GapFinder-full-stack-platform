from __future__ import annotations

import json
from datetime import date, datetime, timedelta
from typing import Optional

from sqlalchemy import func, select, update, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from models.product import Product
from models.comment import Comment
from models.gap import Gap
from models.trend import Trend


async def get_products_paginated(
    session: AsyncSession,
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_upvotes: Optional[int] = None,
    sentiment: Optional[float] = None,
    page: int = 1,
    limit: int = 20,
) -> tuple[list[Product], int]:
    filters = []
    if category:
        filters.append(Product.category == category)
    if search:
        term = f"%{search}%"
        filters.append(or_(Product.name.ilike(term), Product.tagline.ilike(term)))
    if min_upvotes is not None:
        filters.append(Product.upvotes >= min_upvotes)
    if sentiment is not None:
        filters.append(Product.sentiment_score >= sentiment)

    count_stmt = select(func.count()).select_from(Product)
    if filters:
        count_stmt = count_stmt.where(and_(*filters))
    total_result = await session.execute(count_stmt)
    total = total_result.scalar_one()

    stmt = select(Product).order_by(Product.launch_date.desc())
    if filters:
        stmt = stmt.where(and_(*filters))
    stmt = stmt.offset((page - 1) * limit).limit(limit)
    result = await session.execute(stmt)
    products = list(result.scalars().all())

    return products, total


async def get_gaps_by_category(
    session: AsyncSession,
    category: str,
    min_score: float = 0.0,
) -> list[Gap]:
    stmt = (
        select(Gap)
        .where(
            Gap.category == category,
            Gap.opportunity_score >= min_score,
            Gap.is_active == True,
        )
        .order_by(Gap.opportunity_score.desc())
    )
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def upsert_product(session: AsyncSession, data: dict) -> Product:
    stmt = select(Product).where(Product.ph_id == data["ph_id"])
    result = await session.execute(stmt)
    existing = result.scalar_one_or_none()

    if existing:
        for key, value in data.items():
            if hasattr(existing, key) and key not in ("id", "created_at"):
                setattr(existing, key, value)
        existing.updated_at = datetime.utcnow()
        await session.flush()
        return existing

    product = Product(**data)
    session.add(product)
    await session.flush()
    return product


async def upsert_trend(
    session: AsyncSession,
    category: str,
    week_start: date,
    data: dict,
) -> Trend:
    stmt = select(Trend).where(
        Trend.category == category,
        Trend.week_start == week_start,
    )
    result = await session.execute(stmt)
    existing = result.scalar_one_or_none()

    if existing:
        for key, value in data.items():
            if hasattr(existing, key) and key not in ("id", "created_at", "category", "week_start"):
                setattr(existing, key, value)
        await session.flush()
        return existing

    trend = Trend(category=category, week_start=week_start, **data)
    session.add(trend)
    await session.flush()
    return trend


async def get_saturation_heatmap(
    session: AsyncSession,
    weeks_back: int = 12,
) -> dict[str, dict[str, float]]:
    cutoff = date.today() - timedelta(weeks=weeks_back)
    stmt = select(Trend).where(Trend.week_start >= cutoff).order_by(Trend.week_start)
    result = await session.execute(stmt)
    rows = result.scalars().all()

    heatmap: dict[str, dict[str, float]] = {}
    for row in rows:
        iso = row.week_start.strftime("%Y-%W")
        heatmap.setdefault(row.category, {})[iso] = row.saturation_score
    return heatmap


async def get_top_gaps(session: AsyncSession, limit: int = 10) -> list[Gap]:
    stmt = (
        select(Gap)
        .where(Gap.is_active == True)
        .order_by(Gap.opportunity_score.desc())
        .limit(limit)
    )
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def get_category_summary(session: AsyncSession) -> list[dict]:
    product_stmt = select(Product.category, func.count(Product.id).label("cnt")).group_by(Product.category)
    product_result = await session.execute(product_stmt)
    product_map: dict[str, int] = {row.category: row.cnt for row in product_result}

    gap_stmt = (
        select(
            Gap.category,
            func.count(Gap.id).label("cnt"),
            func.avg(Gap.opportunity_score).label("avg_score"),
        )
        .where(Gap.is_active == True)
        .group_by(Gap.category)
    )
    gap_result = await session.execute(gap_stmt)
    gap_map: dict[str, tuple[int, float]] = {
        row.category: (row.cnt, row.avg_score or 0.0) for row in gap_result
    }

    all_categories = sorted(set(product_map) | set(gap_map))
    return [
        {
            "category": cat,
            "product_count": product_map.get(cat, 0),
            "gap_count": gap_map.get(cat, (0, 0.0))[0],
            "avg_score": gap_map.get(cat, (0, 0.0))[1],
        }
        for cat in all_categories
    ]


async def mark_products_analyzed(
    session: AsyncSession,
    product_ids: list[str],
) -> None:
    stmt = (
        update(Product)
        .where(Product.id.in_(product_ids))
        .values(is_analyzed=True, updated_at=datetime.utcnow())
    )
    await session.execute(stmt)
    await session.flush()


async def get_complaint_comments(
    session: AsyncSession,
    category: Optional[str] = None,
    limit: int = 500,
) -> list[Comment]:
    stmt = select(Comment).where(Comment.is_complaint == True)

    if category:
        stmt = stmt.join(Product, Comment.product_id == Product.id).where(
            Product.category == category
        )

    stmt = stmt.order_by(Comment.upvotes.desc()).limit(limit)
    result = await session.execute(stmt)
    return list(result.scalars().all())
