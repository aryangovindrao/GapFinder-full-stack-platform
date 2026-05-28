from __future__ import annotations

import asyncio
import logging
import uuid
from datetime import date, datetime, timedelta
from typing import Optional

import httpx
from bs4 import BeautifulSoup
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings
from models.product import Product

log = logging.getLogger(__name__)

_PH_GRAPHQL = "https://api.producthunt.com/v2/api/graphql"

_POSTS_QUERY = """
query GetPosts($first: Int, $after: String, $topic: String, $postedAfter: DateTime) {
  posts(first: $first, after: $after, topic: $topic, postedAfter: $postedAfter, order: VOTES) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id name tagline description votesCount commentsCount createdAt url
      thumbnail { url }
      makers { name }
      topics { nodes { slug } }
    }
  }
}
"""

_COMMENTS_QUERY = """
query GetComments($postId: ID!, $first: Int) {
  post(id: $postId) {
    comments(first: $first) {
      nodes {
        id body votesCount createdAt
        user { name }
      }
    }
  }
}
"""


class PHScraper:
    async def _post_with_retry(
        self,
        url: str,
        headers: dict,
        json: dict,
    ) -> httpx.Response:
        delay = 2.0
        last_exc: Exception = RuntimeError("No attempts made")
        for attempt in range(3):
            try:
                async with httpx.AsyncClient(timeout=30) as client:
                    resp = await client.post(url, headers=headers, json=json)
                    if resp.status_code == 429:
                        await asyncio.sleep(delay * (2**attempt))
                        continue
                    resp.raise_for_status()
                    return resp
            except (httpx.RequestError, httpx.HTTPStatusError) as exc:
                last_exc = exc
                if attempt < 2:
                    await asyncio.sleep(delay * (2**attempt))
        raise last_exc

    def _parse_post_node(self, node: dict, category: str) -> dict:
        makers = node.get("makers") or []
        maker_name = makers[0]["name"] if makers else None
        thumbnail = node.get("thumbnail") or {}
        created_raw = node.get("createdAt", "")
        try:
            launch_date = datetime.fromisoformat(created_raw.replace("Z", "+00:00")).date()
        except Exception:
            launch_date = date.today()

        return {
            "ph_id": str(node.get("id", "")),
            "name": node.get("name", "")[:255],
            "tagline": (node.get("tagline") or "")[:512],
            "description": node.get("description") or "",
            "category": category,
            "upvotes": node.get("votesCount", 0),
            "comments_count": node.get("commentsCount", 0),
            "maker_name": maker_name,
            "launch_date": launch_date,
            "ph_url": node.get("url", "")[:512],
            "thumbnail_url": (thumbnail.get("url") or "")[:512],
        }

    async def fetch_products(
        self,
        category: str = None,
        days_back: int = 30,
    ) -> list[dict]:
        if not settings.PH_API_TOKEN:
            log.warning("PH_API_TOKEN not set — falling back to HTML scrape")
            return await self._scrape_fallback(category or "developer-tools", days_back)

        posted_after = (datetime.utcnow() - timedelta(days=days_back)).strftime(
            "%Y-%m-%dT%H:%M:%SZ"
        )
        headers = {
            "Authorization": f"Bearer {settings.PH_API_TOKEN}",
            "Content-Type": "application/json",
        }
        products: list[dict] = []
        cursor: Optional[str] = None

        while len(products) < 200:
            variables = {
                "first": 20,
                "topic": category,
                "postedAfter": posted_after,
            }
            if cursor:
                variables["after"] = cursor

            resp = await self._post_with_retry(
                _PH_GRAPHQL, headers=headers, json={"query": _POSTS_QUERY, "variables": variables}
            )
            body = resp.json()
            if "errors" in body:
                log.error("PH API errors: %s", body["errors"])
                break

            posts = body.get("data", {}).get("posts", {})
            nodes = posts.get("nodes", [])
            page_info = posts.get("pageInfo", {})

            for node in nodes:
                products.append(self._parse_post_node(node, category or "general"))

            if not page_info.get("hasNextPage"):
                break
            cursor = page_info.get("endCursor")

        return products

    async def _scrape_fallback(self, category: str, days_back: int) -> list[dict]:
        url = f"https://www.producthunt.com/topics/{category}"
        headers = {"User-Agent": "Mozilla/5.0 (compatible; GapFinder/1.0; +https://github.com)"}
        cutoff = date.today() - timedelta(days=days_back)
        products: list[dict] = []

        try:
            async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
                resp = await client.get(url, headers=headers)
                resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            # PH renders via React; look for any anchor with /posts/ href as fallback
            for tag in soup.find_all("a", href=True):
                href: str = tag["href"]
                if "/posts/" not in href:
                    continue
                full_url = href if href.startswith("http") else f"https://www.producthunt.com{href}"
                name_el = tag.find(["h2", "h3", "strong", "span"])
                name = (name_el.get_text(strip=True) if name_el else tag.get_text(strip=True))[:255]
                if not name or len(name) < 3:
                    continue
                products.append({
                    "ph_id": None,
                    "name": name,
                    "tagline": "",
                    "description": "",
                    "category": category,
                    "upvotes": 0,
                    "comments_count": 0,
                    "maker_name": None,
                    "launch_date": date.today(),
                    "ph_url": full_url[:512],
                    "thumbnail_url": None,
                })
                if len(products) >= 20:
                    break
        except Exception as exc:
            log.warning("HTML scrape failed for %s: %s", category, exc)

        return products

    async def fetch_comments(self, ph_id: str) -> list[dict]:
        if not settings.PH_API_TOKEN or not ph_id:
            return []

        headers = {
            "Authorization": f"Bearer {settings.PH_API_TOKEN}",
            "Content-Type": "application/json",
        }
        try:
            resp = await self._post_with_retry(
                _PH_GRAPHQL,
                headers=headers,
                json={
                    "query": _COMMENTS_QUERY,
                    "variables": {"postId": ph_id, "first": 50},
                },
            )
            body = resp.json()
            if "errors" in body:
                return []
            nodes = (
                body.get("data", {})
                .get("post", {})
                .get("comments", {})
                .get("nodes", [])
            )
            result = []
            for node in nodes:
                user = node.get("user") or {}
                result.append({
                    "id": str(node.get("id", uuid.uuid4())),
                    "body": node.get("body", ""),
                    "author": user.get("name"),
                    "upvotes": node.get("votesCount", 0),
                })
            return result
        except Exception as exc:
            log.warning("Failed to fetch comments for ph_id=%s: %s", ph_id, exc)
            return []

    async def save_to_db(self, products: list[dict], session: AsyncSession) -> int:
        saved = 0
        for data in products:
            if not data.get("ph_url"):
                continue
            existing_result = await session.execute(
                select(Product).where(Product.ph_url == data["ph_url"])
            )
            existing = existing_result.scalar_one_or_none()
            if existing:
                existing.upvotes = data.get("upvotes", existing.upvotes)
                existing.comments_count = data.get("comments_count", existing.comments_count)
            else:
                session.add(Product(**data))
                saved += 1
        await session.flush()
        return saved
