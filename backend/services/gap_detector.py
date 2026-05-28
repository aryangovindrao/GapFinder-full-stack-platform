from __future__ import annotations

import logging
import re
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.comment import Comment
from models.gap import Gap
from models.product import Product
from models.trend import Trend
from services.nlp import NLPService
from services.scraper import PHScraper
from utils.helpers import clamp, get_week_start

log = logging.getLogger(__name__)

_MISSING_PATTERNS = [
    re.compile(r"\bwish\b.{0,80}", re.I),
    re.compile(r"\bwould love\b.{0,80}", re.I),
    re.compile(r"\bneed(?:s)?\b.{0,80}", re.I),
    re.compile(r"\bmissing\b.{0,80}", re.I),
    re.compile(r"\bno\s+\w+\b.{0,60}", re.I),
    re.compile(r"can'?t\s+\w+.{0,60}", re.I),
    re.compile(r"doesn'?t support.{0,80}", re.I),
    re.compile(r"\bshould have\b.{0,80}", re.I),
]


class GapDetector:
    def find_missing_features(self, comments: list[str]) -> list[str]:
        found: set[str] = set()
        for text in comments:
            for pattern in _MISSING_PATTERNS:
                for match in pattern.findall(text):
                    cleaned = match.strip().rstrip(".,!?;")
                    if len(cleaned) > 8:
                        found.add(cleaned.lower())
        return list(found)

    def detect_from_clusters(
        self,
        clusters: dict[int, list[str]],
        category: str,
        saturation_score: float = 50.0,
    ) -> list[dict]:
        gaps: list[dict] = []
        for cluster_id, texts in clusters.items():
            if not texts:
                continue
            complaint_frequency = len(texts)
            opportunity_score = clamp(
                100.0 - saturation_score + (complaint_frequency * 2)
            )
            representative = texts[:5]
            title_source = texts[0][:120].strip()
            gaps.append(
                {
                    "id": str(uuid.uuid4()),
                    "title": f"Gap {cluster_id + 1}: {title_source}",
                    "description": "\n\n".join(texts[:3]),
                    "category": category,
                    "complaint_frequency": complaint_frequency,
                    "opportunity_score": round(opportunity_score, 2),
                    "affected_products": [],
                    "example_complaints": representative,
                    "ai_recommendation": None,
                    "created_at": datetime.utcnow(),
                    "updated_at": datetime.utcnow(),
                }
            )
        return gaps

    def rank_gaps(self, gaps: list[Gap]) -> list[Gap]:
        ranked = sorted(gaps, key=lambda g: g.opportunity_score, reverse=True)
        return ranked

    async def run_full_pipeline(self, category: str, session: AsyncSession) -> None:
        nlp = NLPService()
        scraper = PHScraper()

        # 1. Scrape and persist products
        products_data = await scraper.fetch_products(category=category, days_back=30)
        await scraper.save_to_db(products_data, session)

        # 2. Load persisted products for this category
        products_result = await session.execute(
            select(Product).where(Product.category == category)
        )
        products: list[Product] = list(products_result.scalars().all())
        if not products:
            log.info("No products found for category=%s, aborting pipeline", category)
            return

        # 3. Fetch, save, and analyse comments (capped to 10 products to respect rate limits)
        all_new_comments: list[Comment] = []
        for product in products[:10]:
            if not product.ph_id:
                continue
            try:
                raw_comments = await scraper.fetch_comments(product.ph_id)
            except Exception as exc:
                log.warning("Comment fetch failed for %s: %s", product.ph_id, exc)
                continue

            for raw in raw_comments:
                existing = await session.execute(
                    select(Comment).where(Comment.id == raw["id"])
                )
                if existing.scalar_one_or_none():
                    continue
                sentiment = nlp.analyze_sentiment(raw["body"])
                comment = Comment(
                    id=raw["id"],
                    product_id=product.id,
                    body=raw["body"],
                    author=raw.get("author"),
                    upvotes=raw.get("upvotes", 0),
                    sentiment=sentiment,
                    keywords=nlp.extract_keywords(raw["body"]),
                )
                session.add(comment)
                all_new_comments.append(comment)

        await session.flush()

        # 4. Update per-product sentiment averages
        for product in products:
            comments_result = await session.execute(
                select(Comment).where(Comment.product_id == product.id)
            )
            all_product_comments = list(comments_result.scalars().all())
            scored = [c.sentiment for c in all_product_comments if c.sentiment is not None]
            if scored:
                product.sentiment_score = sum(scored) / len(scored)
        await session.flush()

        # 5. Cluster negative comments to detect gaps
        complaint_texts = [
            c.body
            for c in all_new_comments
            if c.sentiment is not None and c.sentiment < -0.1
        ]

        gaps: list[Gap] = []
        if len(complaint_texts) >= 2:
            n_clusters = min(8, len(complaint_texts))
            clusters = nlp.cluster_complaints(complaint_texts, n_clusters=n_clusters)
            saturation = nlp.compute_saturation_score(products, [])
            gap_dicts = self.detect_from_clusters(clusters, category, saturation)

            for gd in gap_dicts:
                gap = Gap(**gd)
                session.add(gap)
                gaps.append(gap)
            await session.flush()

        # 6. Upsert weekly trend
        week_start = get_week_start()
        saturation_final = nlp.compute_saturation_score(products, gaps)
        avg_upvotes = (
            sum(p.upvotes for p in products) / len(products) if products else 0.0
        )

        existing_trend = await session.execute(
            select(Trend).where(
                Trend.category == category, Trend.week_start == week_start
            )
        )
        trend = existing_trend.scalar_one_or_none()
        if trend:
            trend.launch_count = len(products)
            trend.gap_count = len(gaps)
            trend.saturation_score = saturation_final
            trend.avg_upvotes = avg_upvotes
        else:
            session.add(
                Trend(
                    category=category,
                    week_start=week_start,
                    launch_count=len(products),
                    gap_count=len(gaps),
                    saturation_score=saturation_final,
                    avg_upvotes=avg_upvotes,
                )
            )
        await session.flush()
        log.info(
            "Pipeline done for category=%s: %d products, %d gaps",
            category,
            len(products),
            len(gaps),
        )
