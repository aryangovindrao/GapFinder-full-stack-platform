from __future__ import annotations

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from config import settings

log = logging.getLogger(__name__)

scheduler = AsyncIOScheduler(timezone="UTC")


async def _run_pipeline(category: str) -> None:
    from database import AsyncSessionLocal
    from services.gap_detector import GapDetector

    log.info("Scheduler triggering pipeline for category=%s", category)
    async with AsyncSessionLocal() as session:
        try:
            detector = GapDetector()
            await detector.run_full_pipeline(category, session)
            await session.commit()
            log.info("Scheduled pipeline completed for category=%s", category)
        except Exception as exc:
            await session.rollback()
            log.error("Scheduled pipeline failed for category=%s: %s", category, exc)


def register_jobs(categories: list[str]) -> None:
    for category in categories:
        scheduler.add_job(
            _run_pipeline,
            trigger="interval",
            hours=settings.SCRAPE_INTERVAL_HOURS,
            args=[category],
            id=f"pipeline_{category}",
            replace_existing=True,
            misfire_grace_time=300,
        )
        log.info(
            "Registered job pipeline_%s (interval=%dh)",
            category,
            settings.SCRAPE_INTERVAL_HOURS,
        )


def start(categories: list[str]) -> None:
    register_jobs(categories)
    if not scheduler.running:
        scheduler.start()
        log.info("APScheduler started with %d jobs", len(scheduler.get_jobs()))


def stop() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)
        log.info("APScheduler stopped")
