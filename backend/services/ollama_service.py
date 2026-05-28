from __future__ import annotations

import json
import logging
from typing import TYPE_CHECKING, AsyncIterator

import httpx

from config import settings

if TYPE_CHECKING:
    from models.gap import Gap

log = logging.getLogger(__name__)

_UNAVAILABLE = "AI analysis unavailable — start Ollama with `ollama run llama3`"


class OllamaService:
    def __init__(self) -> None:
        self.host = settings.OLLAMA_HOST.rstrip("/")
        self.model = settings.OLLAMA_MODEL

    def _idea_prompt(self, gap: Gap, context_products: list[str]) -> str:
        complaints = json.dumps(gap.example_complaints or [])
        products_str = ", ".join(context_products[:10]) if context_products else "various products"
        return (
            f"You are a startup advisor. Given this market gap in the {gap.category} category: "
            f"{gap.title}. "
            f"Complaints: {complaints}. "
            f"Affected products: {products_str}. "
            f"Generate a startup idea with sections: "
            f"## Problem, ## Target User, ## MVP Features (3 bullet points), "
            f"## Competitive Moat, ## Revenue Model. Be concise and specific."
        )

    async def generate_startup_idea(self, gap: Gap, context_products: list[str]) -> str:
        prompt = self._idea_prompt(gap, context_products)
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                resp = await client.post(
                    f"{self.host}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False},
                )
                resp.raise_for_status()
                return resp.json().get("response", "")
        except Exception as exc:
            log.warning("Ollama generate_startup_idea failed: %s", exc)
            return _UNAVAILABLE

    async def stream_startup_idea(
        self, gap: Gap, context_products: list[str]
    ) -> AsyncIterator[str]:
        prompt = self._idea_prompt(gap, context_products)
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                async with client.stream(
                    "POST",
                    f"{self.host}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": True},
                ) as resp:
                    resp.raise_for_status()
                    async for line in resp.aiter_lines():
                        if not line.strip():
                            continue
                        try:
                            data = json.loads(line)
                        except json.JSONDecodeError:
                            continue
                        token = data.get("response", "")
                        if token:
                            yield token
                        if data.get("done"):
                            return
        except Exception as exc:
            log.warning("Ollama stream failed: %s", exc)
            yield _UNAVAILABLE

    async def analyze_gap_severity(self, gap_description: str) -> str:
        prompt = (
            f"Classify the severity of this market gap as exactly one word — "
            f"HIGH, MEDIUM, or LOW — with no explanation.\n\nGap: {gap_description}"
        )
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                resp = await client.post(
                    f"{self.host}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False},
                )
                resp.raise_for_status()
                raw = resp.json().get("response", "").strip().upper()
            for level in ("HIGH", "MEDIUM", "LOW"):
                if level in raw:
                    return level
            return "MEDIUM"
        except Exception as exc:
            log.warning("Ollama severity analysis failed: %s", exc)
            return "MEDIUM"

    async def summarize_category_trends(self, trend_data: dict) -> str:
        prompt = (
            f"Summarize the following weekly product trend data in 2-3 concise sentences "
            f"highlighting key patterns:\n{json.dumps(trend_data, default=str)}"
        )
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                resp = await client.post(
                    f"{self.host}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False},
                )
                resp.raise_for_status()
                return resp.json().get("response", "")
        except Exception as exc:
            log.warning("Ollama trend summary failed: %s", exc)
            return _UNAVAILABLE

    async def is_available(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=3) as client:
                resp = await client.get(f"{self.host}/api/tags")
                return resp.status_code == 200
        except Exception:
            return False
