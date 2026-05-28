from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models.gap import Gap
from schemas.gap import GenerateIdeaRequest
from services.ollama_service import OllamaService

router = APIRouter(tags=["ideas"])


@router.post("/generate-idea")
async def generate_idea(
    request: GenerateIdeaRequest,
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    request.validate_input()
    ollama = OllamaService()

    if request.gap_id:
        result = await db.execute(select(Gap).where(Gap.id == request.gap_id))
        gap = result.scalar_one_or_none()
        if gap is None:
            raise HTTPException(status_code=404, detail="Gap not found")
        context_products: list[str] = gap.affected_products or []
    else:
        gap = Gap(
            title=request.prompt or "Custom query",
            category="general",
            description=request.prompt or "",
        )
        context_products = []

    async def event_stream():
        async for token in ollama.stream_startup_idea(gap, context_products):
            yield f"data: {json.dumps({'text': token})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
