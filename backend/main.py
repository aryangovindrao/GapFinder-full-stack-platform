from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import func, select

from config import settings
from database import get_db, init_db
from models.product import Product
from routers import analyze, gaps, ideas, products, trends
from services.ollama_service import OllamaService
from services import scheduler as sched

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
log = logging.getLogger(__name__)

_DEFAULT_CATEGORIES = [
    "developer-tools",
    "ai-ml",
    "productivity",
    "marketing",
    "design-tools",
    "no-code",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- startup ---
    await init_db()
    log.info("Database initialised")

    from database import AsyncSessionLocal

    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Product.category).distinct()
        )
        db_categories = [r[0] for r in result.fetchall()]

    categories = db_categories or _DEFAULT_CATEGORIES
    sched.start(categories)

    yield

    # --- shutdown ---
    sched.stop()
    log.info("Shutdown complete")


app = FastAPI(
    title="Product Hunt Gap Finder API",
    version="1.0.0",
    description="Detect unmet market needs from Product Hunt reviews.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    log.error("Unhandled exception on %s %s: %s", request.method, request.url, exc, exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"error": type(exc).__name__, "detail": str(exc)},
    )


app.include_router(products.router, prefix="/api")
app.include_router(gaps.router, prefix="/api")
app.include_router(trends.router, prefix="/api")
app.include_router(analyze.router, prefix="/api")
app.include_router(ideas.router, prefix="/api")


@app.get("/api/health", tags=["health"])
async def health() -> dict:
    from database import AsyncSessionLocal

    db_connected = False
    products_count = 0
    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(func.count()).select_from(Product))
            products_count = result.scalar_one()
            db_connected = True
    except Exception as exc:
        log.warning("DB health check failed: %s", exc)

    ollama_available = await OllamaService().is_available()

    return {
        "status": "ok",
        "ollama_available": ollama_available,
        "db_connected": db_connected,
        "products_count": products_count,
    }
