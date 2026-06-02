"""LLM service — auto-selects between Groq (cloud) and Ollama (local).

Provider rule:
    settings.GROQ_API_KEY set  → Groq (OpenAI-compatible streaming)
    settings.GROQ_API_KEY empty → Ollama at OLLAMA_HOST

The class name remains `OllamaService` so existing imports keep working.
"""
from __future__ import annotations

import json
import logging
from typing import TYPE_CHECKING, AsyncIterator

import httpx

from config import settings

if TYPE_CHECKING:
    from models.gap import Gap

log = logging.getLogger(__name__)

_GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
_UNAVAILABLE_OLLAMA = "AI analysis unavailable — start Ollama with `ollama run llama3`"
_UNAVAILABLE_GROQ = "AI analysis unavailable — Groq API call failed. Check GROQ_API_KEY."


class OllamaService:
    def __init__(self) -> None:
        self.use_groq = bool(settings.GROQ_API_KEY)
        if self.use_groq:
            self.model = settings.GROQ_MODEL
            self.headers = {
                "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                "Content-Type": "application/json",
            }
        else:
            self.host = settings.OLLAMA_HOST.rstrip("/")
            self.model = settings.OLLAMA_MODEL

    @property
    def provider(self) -> str:
        return "groq" if self.use_groq else "ollama"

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

    # ────────────── shared low-level helpers ──────────────

    async def _complete(self, prompt: str, max_tokens: int = 1024) -> str:
        """Non-streaming single-shot completion. Returns the text or a fallback."""
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                if self.use_groq:
                    resp = await client.post(
                        _GROQ_URL,
                        headers=self.headers,
                        json={
                            "model": self.model,
                            "messages": [{"role": "user", "content": prompt}],
                            "stream": False,
                            "max_tokens": max_tokens,
                        },
                    )
                    resp.raise_for_status()
                    return resp.json()["choices"][0]["message"]["content"]
                resp = await client.post(
                    f"{self.host}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False},
                )
                resp.raise_for_status()
                return resp.json().get("response", "")
        except Exception as exc:
            log.warning("LLM (%s) completion failed: %s", self.provider, exc)
            return _UNAVAILABLE_GROQ if self.use_groq else _UNAVAILABLE_OLLAMA

    async def _stream(self, prompt: str, max_tokens: int = 1024) -> AsyncIterator[str]:
        """Streaming completion — yields incremental text chunks."""
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                if self.use_groq:
                    body = {
                        "model": self.model,
                        "messages": [{"role": "user", "content": prompt}],
                        "stream": True,
                        "max_tokens": max_tokens,
                    }
                    async with client.stream(
                        "POST", _GROQ_URL, headers=self.headers, json=body
                    ) as resp:
                        resp.raise_for_status()
                        async for line in resp.aiter_lines():
                            if not line or not line.startswith("data:"):
                                continue
                            data = line[5:].strip()
                            if data == "[DONE]":
                                return
                            try:
                                parsed = json.loads(data)
                                token = (
                                    parsed.get("choices", [{}])[0]
                                    .get("delta", {})
                                    .get("content")
                                )
                                if token:
                                    yield token
                            except json.JSONDecodeError:
                                continue
                    return

                # Ollama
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
            log.warning("LLM (%s) stream failed: %s", self.provider, exc)
            yield _UNAVAILABLE_GROQ if self.use_groq else _UNAVAILABLE_OLLAMA

    # ────────────── public API (signatures unchanged) ──────────────

    async def generate_startup_idea(self, gap: Gap, context_products: list[str]) -> str:
        return await self._complete(self._idea_prompt(gap, context_products))

    async def stream_startup_idea(
        self, gap: Gap, context_products: list[str]
    ) -> AsyncIterator[str]:
        async for token in self._stream(self._idea_prompt(gap, context_products)):
            yield token

    async def analyze_gap_severity(self, gap_description: str) -> str:
        prompt = (
            f"Classify the severity of this market gap as exactly one word — "
            f"HIGH, MEDIUM, or LOW — with no explanation.\n\nGap: {gap_description}"
        )
        raw = (await self._complete(prompt, max_tokens=8)).strip().upper()
        for level in ("HIGH", "MEDIUM", "LOW"):
            if level in raw:
                return level
        return "MEDIUM"

    async def summarize_category_trends(self, trend_data: dict) -> str:
        prompt = (
            f"Summarize the following weekly product trend data in 2-3 concise sentences "
            f"highlighting key patterns:\n{json.dumps(trend_data, default=str)}"
        )
        return await self._complete(prompt, max_tokens=300)

    async def is_available(self) -> bool:
        if self.use_groq:
            # Cheap check: ping the models endpoint with a tiny timeout
            try:
                async with httpx.AsyncClient(timeout=3) as client:
                    resp = await client.get(
                        "https://api.groq.com/openai/v1/models",
                        headers=self.headers,
                    )
                    return resp.status_code == 200
            except Exception:
                return False
        try:
            async with httpx.AsyncClient(timeout=3) as client:
                resp = await client.get(f"{self.host}/api/tags")
                return resp.status_code == 200
        except Exception:
            return False
