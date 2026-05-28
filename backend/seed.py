"""Seed the database with realistic fake data so the UI is fully testable
without depending on Product Hunt scraping or Ollama.

Run:    python seed.py
Reset:  delete gapfinder.db first, then re-run
"""

from __future__ import annotations

import asyncio
import random
import uuid
from datetime import date, datetime, timedelta

from sqlalchemy import select

from database import AsyncSessionLocal, init_db
from models.comment import Comment
from models.gap import Gap
from models.product import Product
from models.trend import Trend

random.seed(42)

CATEGORIES = [
    "developer-tools",
    "ai-ml",
    "productivity",
    "design-tools",
    "no-code",
    "fintech",
]

PRODUCT_NAMES = [
    "Stackly", "Loomix", "Cogniflow", "Brevity", "Pixelpush",
    "Forge AI", "Lumen", "Velocity", "Patchwork", "Spectra",
    "Atlas Studio", "Nimbus", "Quanta", "Vector Lab", "Anchor",
    "Pulse", "Echo", "Drift", "Mosaic", "Helix",
    "Beacon", "Cascade", "Synth", "Volta", "Orbital",
    "Cipher", "Mantle", "Cradle", "Glyph", "Prism",
]

TAGLINES = [
    "The fastest way to ship",
    "AI for teams that actually use it",
    "No-code, no nonsense",
    "Design systems for humans",
    "Your inbox, finally quiet",
    "Open source. Fully extensible.",
    "Built for makers, by makers",
    "Calm productivity at scale",
    "Real-time collab without the bloat",
    "One workspace, zero context-switching",
]

POSITIVE_COMMENTS = [
    "This is brilliant — saved us hours every week.",
    "Beautiful UI and the onboarding is best in class.",
    "Finally a tool that just works out of the box.",
    "Love the pricing model, super fair for small teams.",
    "Game changer for our workflow, can't recommend enough.",
]

COMPLAINT_COMMENTS = [
    "I wish this had a native desktop app — the browser version is slow.",
    "Doesn't support PDF export which is a dealbreaker for our compliance team.",
    "Need API access — currently no way to integrate with our CI pipeline.",
    "Would love a dark mode option, my eyes hurt after a day of use.",
    "Missing real-time collaboration. We use this with 8 people and it's painful.",
    "Can't bulk import from Notion which is where all our data lives.",
    "No mobile app, so I can't review while commuting.",
    "Should have keyboard shortcuts — the mouse-only flow is exhausting.",
    "Wish there was an offline mode for when I'm on a plane.",
    "Missing SSO/SAML support, our IT team won't approve without it.",
    "No way to white-label, which blocks our agency use case.",
    "Doesn't support webhooks — we can't get notifications into Slack.",
]

GAP_TEMPLATES = [
    ("Missing native desktop client", "Users want offline-capable apps; web-only is too slow."),
    ("No PDF / CSV export", "Compliance and reporting workflows blocked by lack of export."),
    ("Lacks public API for automation", "Power users can't integrate with CI/CD or internal tooling."),
    ("Dark mode not supported", "High-frequency users complain of eye strain after extended use."),
    ("Real-time collaboration absent", "Teams >5 hit friction without simultaneous editing."),
    ("No SSO / SAML for enterprise", "IT-led purchases stall without enterprise auth."),
    ("Missing mobile companion app", "Users want triage / review capability away from desk."),
    ("No webhook or event system", "Cannot push state changes to Slack, Discord, or pagers."),
]


def make_recommendation(title: str, category: str) -> str:
    return f"""## Problem
Across the {category} space, users repeatedly surface the same friction: {title.lower()}. \
This isn't a feature gap in a single product — it's a category-wide blind spot.

## Target User
Mid-market teams (10–50 people) currently piecing together 2–3 tools to cover what should be one workflow.

## MVP Features
- A focused single-purpose tool that solves {title.lower()} as a first-class concern
- Native integrations with the top 5 incumbents in {category}
- Self-hostable for teams with compliance constraints

## Competitive Moat
First-mover advantage in a category where every incumbent treats this as a "v2" item. Local-first \
architecture creates lock-in via offline reliability, while an open-source core builds developer trust.

## Revenue Model
$15/user/month for teams, $99/month flat for solo with usage cap, free open-source tier. \
Enterprise tier at $5K/year with SSO + dedicated support.
"""


def week_start_for(d: date) -> date:
    return d - timedelta(days=d.weekday())


async def seed() -> None:
    print("Creating tables…")
    await init_db()

    async with AsyncSessionLocal() as session:
        # ---------------- Products ----------------
        print("Seeding products…")
        products: list[Product] = []
        for i in range(30):
            cat = CATEGORIES[i % len(CATEGORIES)]
            p = Product(
                id=str(uuid.uuid4()),
                ph_id=f"seed_{i}",
                name=f"{PRODUCT_NAMES[i % len(PRODUCT_NAMES)]} {i}",
                tagline=random.choice(TAGLINES),
                description=f"A modern {cat} platform engineered for teams that ship daily.",
                category=cat,
                upvotes=random.randint(80, 2400),
                comments_count=random.randint(5, 120),
                maker_name=f"Maker {i}",
                launch_date=date.today() - timedelta(days=random.randint(0, 90)),
                ph_url=f"https://www.producthunt.com/posts/seed-{i}-{PRODUCT_NAMES[i % len(PRODUCT_NAMES)].lower()}",
                thumbnail_url=None,
                sentiment_score=round(random.uniform(-0.6, 0.7), 2),
            )
            products.append(p)
            session.add(p)
        await session.flush()

        # ---------------- Comments ----------------
        print("Seeding comments…")
        comment_count = 0
        for product in products:
            for _ in range(random.randint(4, 8)):
                is_complaint = random.random() < 0.55
                body = random.choice(COMPLAINT_COMMENTS if is_complaint else POSITIVE_COMMENTS)
                sentiment = (
                    round(random.uniform(-0.8, -0.15), 2)
                    if is_complaint
                    else round(random.uniform(0.2, 0.85), 2)
                )
                c = Comment(
                    id=str(uuid.uuid4()),
                    product_id=product.id,
                    body=body,
                    author=f"user_{random.randint(1, 500)}",
                    upvotes=random.randint(0, 60),
                    sentiment=sentiment,
                    keywords=["missing", "feature"] if is_complaint else ["love", "great"],
                )
                session.add(c)
                comment_count += 1
        await session.flush()

        # ---------------- Gaps ----------------
        print("Seeding gaps…")
        gap_count = 0
        for cat in CATEGORIES:
            cat_products = [p for p in products if p.category == cat]
            templates = random.sample(GAP_TEMPLATES, k=random.randint(2, 4))
            for title, desc in templates:
                freq = random.randint(6, 38)
                score = min(100.0, 28 + freq * 1.6 + random.uniform(-5, 15))
                g = Gap(
                    id=str(uuid.uuid4()),
                    title=title,
                    description=desc,
                    category=cat,
                    complaint_frequency=freq,
                    opportunity_score=round(score, 2),
                    affected_products=[p.id for p in random.sample(cat_products, k=min(3, len(cat_products)))],
                    example_complaints=random.sample(COMPLAINT_COMMENTS, k=3),
                    ai_recommendation=make_recommendation(title, cat),
                )
                session.add(g)
                gap_count += 1
        await session.flush()

        # ---------------- Trends (12 weeks per category) ----------------
        print("Seeding trends…")
        trend_count = 0
        for cat in CATEGORIES:
            for w in range(12):
                wk = week_start_for(date.today() - timedelta(weeks=11 - w))
                exists = await session.execute(
                    select(Trend).where(Trend.category == cat, Trend.week_start == wk)
                )
                if exists.scalar_one_or_none():
                    continue
                base = 25 + (CATEGORIES.index(cat) * 6) + w * 4
                t = Trend(
                    id=str(uuid.uuid4()),
                    category=cat,
                    week_start=wk,
                    launch_count=max(1, int(random.gauss(8 + w, 3))),
                    gap_count=random.randint(0, 6),
                    saturation_score=round(min(95, max(5, base + random.uniform(-8, 12))), 2),
                    avg_upvotes=round(120 + w * 18 + random.uniform(0, 300), 2),
                )
                session.add(t)
                trend_count += 1

        await session.commit()
        print(
            f"\nDone. Seeded:\n"
            f"  • {len(products)} products\n"
            f"  • {comment_count} comments\n"
            f"  • {gap_count} gaps\n"
            f"  • {trend_count} trend rows\n"
        )


if __name__ == "__main__":
    asyncio.run(seed())
