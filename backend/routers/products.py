from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from database import get_db
from models.comment import Comment
from models.gap import Gap
from models.product import Product
from schemas.product import PaginatedProducts, ProductDetail, ProductOut

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=PaginatedProducts)
async def list_products(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    min_upvotes: Optional[int] = Query(None, ge=0),
    sentiment: Optional[str] = Query(None, pattern="^(pos|neg|mixed)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> PaginatedProducts:
    filters = []
    if category:
        filters.append(Product.category == category)
    if search:
        term = f"%{search}%"
        filters.append(or_(Product.name.ilike(term), Product.tagline.ilike(term)))
    if min_upvotes is not None:
        filters.append(Product.upvotes >= min_upvotes)
    if sentiment == "pos":
        filters.append(Product.sentiment_score > 0.1)
    elif sentiment == "neg":
        filters.append(Product.sentiment_score < -0.1)
    elif sentiment == "mixed":
        filters.append(Product.sentiment_score.between(-0.1, 0.1))

    count_stmt = select(func.count()).select_from(Product)
    if filters:
        from sqlalchemy import and_
        count_stmt = count_stmt.where(and_(*filters))
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    stmt = select(Product).order_by(Product.launch_date.desc())
    if filters:
        from sqlalchemy import and_
        stmt = stmt.where(and_(*filters))
    stmt = stmt.offset((page - 1) * limit).limit(limit)
    rows = await db.execute(stmt)
    items = list(rows.scalars().all())

    return PaginatedProducts(
        items=[ProductOut.model_validate(p) for p in items],
        total=total,
        page=page,
        limit=limit,
    )


@router.get("/{product_id}", response_model=ProductDetail)
async def get_product(
    product_id: str,
    db: AsyncSession = Depends(get_db),
) -> ProductDetail:
    stmt = (
        select(Product)
        .options(selectinload(Product.comments))
        .where(Product.id == product_id)
    )
    result = await db.execute(stmt)
    product = result.scalar_one_or_none()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    gaps_result = await db.execute(
        select(Gap).where(Gap.category == product.category)
    )
    associated_gap_ids = [
        g.id
        for g in gaps_result.scalars().all()
        if g.affected_products and product_id in g.affected_products
    ]

    detail = ProductDetail.model_validate(product)
    detail.associated_gap_ids = associated_gap_ids
    return detail
