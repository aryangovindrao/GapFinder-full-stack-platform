from __future__ import annotations

import json
import uuid
from datetime import date, datetime, timedelta

import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from models import Base
from models.product import Product
from models.comment import Comment
from models.gap import Gap

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"


@pytest_asyncio.fixture(scope="function")
async def async_engine():
    engine = create_async_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        echo=False,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def async_session(async_engine) -> AsyncSession:
    session_factory = async_sessionmaker(
        bind=async_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
        autocommit=False,
    )
    async with session_factory() as session:
        await _seed_test_data(session)
        await session.commit()
        yield session
        await session.rollback()


async def _seed_test_data(session: AsyncSession) -> None:
    launch_base = date.today() - timedelta(days=30)

    products = [
        Product(
            id=str(uuid.uuid4()),
            ph_id=f"ph_{i}",
            name=f"Test Product {i}",
            tagline=f"Tagline for product {i}",
            description=f"Full description of product {i}. It does something useful.",
            category="developer-tools",
            upvotes=100 * i,
            comments_count=10 * i,
            maker_name=f"Maker {i}",
            maker_twitter=f"@maker{i}",
            launch_date=launch_base + timedelta(days=i),
            ph_url=f"https://producthunt.com/posts/test-product-{i}",
            thumbnail_url=f"https://example.com/thumb-{i}.png",
            sentiment_score=round(0.1 * i - 0.2, 2),
            gap_relevance=round(0.2 * i, 2),
            is_analyzed=i % 2 == 0,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        for i in range(1, 6)
    ]
    session.add_all(products)
    await session.flush()

    product_ids = [p.id for p in products]
    comments = []
    for idx in range(20):
        pid = product_ids[idx % len(product_ids)]
        sentiment = round(-0.5 + 0.05 * idx, 2)
        upvotes = idx * 2
        is_complaint = sentiment < -0.1 and upvotes > 2
        c = Comment(
            id=str(uuid.uuid4()),
            product_id=pid,
            body=f"Comment body number {idx}. This product {'lacks features' if is_complaint else 'is great'}.",
            author=f"user_{idx}",
            upvotes=upvotes,
            sentiment=sentiment,
            keywords=json.dumps(["feature", "bug"] if is_complaint else ["great", "love"]),
            is_complaint=is_complaint,
            missing_features=json.dumps(["better UI", "API access"] if is_complaint else []),
            created_at=datetime.utcnow(),
        )
        comments.append(c)
    session.add_all(comments)
    await session.flush()

    gaps = [
        Gap(
            id=str(uuid.uuid4()),
            title=f"Gap {i}: Missing {['authentication', 'export', 'collaboration'][i - 1]} features",
            description=f"Users frequently complain about missing {['auth', 'export', 'collab'][i - 1]} functionality.",
            category="developer-tools",
            complaint_frequency=10 * i,
            opportunity_score=float(30 * i),
            priority=["LOW", "MEDIUM", "HIGH"][i - 1],
            affected_product_ids=json.dumps(product_ids[:i]),
            example_complaints=json.dumps([f"Complaint {j} for gap {i}" for j in range(min(i + 1, 5))]),
            missing_features=json.dumps(["feature_x", "feature_y"]),
            ai_recommendation=f"Build a SaaS that solves gap {i} by providing {['auth', 'export', 'collab'][i - 1]} as a service.",
            ai_severity=["LOW", "MEDIUM", "HIGH"][i - 1],
            cluster_id=i,
            embedding_hash=f"abc{i:061d}",
            is_active=True,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        for i in range(1, 4)
    ]
    session.add_all(gaps)
    await session.flush()


@pytest.fixture(scope="function")
def client(async_session):
    """FastAPI TestClient with the async_session dependency overridden."""
    try:
        from fastapi.testclient import TestClient
        from database import get_session

        # Import app lazily to avoid requiring FastAPI at import time
        import importlib
        app_module = importlib.import_module("main")
        app = app_module.app

        async def _override_session():
            yield async_session

        app.dependency_overrides[get_session] = _override_session
        with TestClient(app) as c:
            yield c
        app.dependency_overrides.clear()
    except (ImportError, ModuleNotFoundError):
        pytest.skip("FastAPI app not yet available; skipping client fixture")
