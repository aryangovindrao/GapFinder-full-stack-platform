from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.gap import AnalyzeRequest

router = APIRouter(prefix="/analyze", tags=["analyze"])

# In-process task registry (resets on restart; fine for single-worker dev)
_tasks: dict[str, dict[str, Any]] = {}


async def _run_pipeline_bg(task_id: str, category: str) -> None:
    from database import AsyncSessionLocal
    from services.gap_detector import GapDetector

    _tasks[task_id]["status"] = "running"
    _tasks[task_id]["started_at"] = datetime.utcnow().isoformat()
    try:
        async with AsyncSessionLocal() as session:
            detector = GapDetector()
            await detector.run_full_pipeline(category, session)
            await session.commit()
        _tasks[task_id]["status"] = "completed"
        _tasks[task_id]["completed_at"] = datetime.utcnow().isoformat()
    except Exception as exc:
        _tasks[task_id]["status"] = "failed"
        _tasks[task_id]["error"] = str(exc)


@router.post("")
async def trigger_analysis(
    request: AnalyzeRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
) -> dict:
    task_id = str(uuid.uuid4())
    _tasks[task_id] = {
        "task_id": task_id,
        "category": request.category,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat(),
        "started_at": None,
        "completed_at": None,
        "error": None,
    }
    background_tasks.add_task(_run_pipeline_bg, task_id, request.category)
    return {"task_id": task_id, "status": "started"}


@router.get("/{task_id}")
async def get_task_status(task_id: str) -> dict:
    task = _tasks.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task
