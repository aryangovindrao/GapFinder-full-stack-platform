# GapFinder

> **Find the gap. Build the future.**  
> AI-powered Product Hunt analytics that surfaces unmet market needs and turns
> them into startup ideas you can ship this weekend.

<p align="left">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-black?logo=next.js">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind" src="https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Ollama" src="https://img.shields.io/badge/Ollama-Llama_3-000000?logo=ollama">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue.svg">
</p>

---

## What it does

GapFinder scrapes every Product Hunt launch, runs sentiment analysis on the
comments, clusters the complaints into recurring **gaps**, and uses a local
Llama 3 model to generate startup pitches around each gap.

- **Discover** trending product categories and their saturation levels
- **Identify** clusters of complaints that signal unmet user needs
- **Generate** AI-written startup ideas with problem / target user / MVP /
  moat / revenue model sections
- **Track** market trends across 12+ weeks per category
- **Save** your favorite ideas to a personal opportunity portfolio

> *Add a screenshot or short GIF here once you have one — `docs/screenshots/dashboard.png` etc.*

---

## Tech stack

| Layer        | Tools |
|--------------|-------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, React Query, Zustand, Lucide |
| **Backend**  | FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, APScheduler, httpx |
| **NLP / ML** | TextBlob (sentiment), scikit-learn (TF-IDF + KMeans), sentence-transformers (`all-MiniLM-L6-v2`) |
| **AI**       | Ollama running Llama 3 locally — streamed responses via SSE |
| **Database** | SQLite for dev, PostgreSQL-ready for prod (`asyncpg`) |
| **Scraping** | Product Hunt GraphQL v2 API with BeautifulSoup HTML fallback |

---

## Project structure

```
pj3/
├── backend/                # FastAPI + ML pipeline
│   ├── main.py             # app entry + lifespan + health endpoint
│   ├── config.py           # pydantic-settings
│   ├── database.py         # async engine + session factory
│   ├── seed.py             # populate the DB with realistic test data
│   ├── models/             # SQLAlchemy 2.0 ORM models
│   ├── routers/            # FastAPI route modules
│   ├── schemas/            # Pydantic request/response models
│   ├── services/           # scraper, NLP, gap detector, Ollama, scheduler
│   └── utils/              # cache + helpers
│
└── frontend/               # Next.js 14
    ├── app/                # App Router pages
    │   ├── (app)/          # authenticated app layout (sidebar + navbar)
    │   └── (auth)/         # login / signup with split-screen showcase
    ├── components/         # ~25 reusable UI components
    ├── hooks/              # useCountUp, useDebounce, useStreamedIdea, etc.
    ├── lib/                # API client + utility helpers
    ├── store/              # Zustand store with localStorage persistence
    └── types/              # shared TypeScript interfaces
```

---

## Quick start

### Prerequisites

- **Python** 3.11+
- **Node.js** 18+
- **[Ollama](https://ollama.com/download)** with the `llama3` model pulled

### 1 · Ollama (Terminal 1)

```bash
ollama pull llama3
ollama serve            # runs on http://localhost:11434
```

### 2 · Backend (Terminal 2)

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1            # Windows PowerShell
# source .venv/bin/activate           # macOS / Linux

pip install -r requirements.txt
python -m textblob.download_corpora   # one-time NLTK data
python seed.py                        # populate DB with demo data

uvicorn main:app --reload
```

API: <http://localhost:8000> · Docs: <http://localhost:8000/docs>

### 3 · Frontend (Terminal 3)

```bash
cd frontend
cp .env.local.example .env.local      # or `copy` on Windows
npm install
npm run dev
```

Open <http://localhost:3000>.

### 4 · Optional · Product Hunt API token

Create a developer app at <https://www.producthunt.com/v2/oauth/applications>,
copy the token, and add it to `backend/.env`:

```env
PH_API_TOKEN=your_token_here
```

Without a token the scraper falls back to HTML scraping (limited) — for full
results you'll want the token. The `seed.py` script gives you realistic demo
data either way.

---

## Architecture

```
┌──────────────┐  HTTP/JSON  ┌──────────────┐  GraphQL  ┌──────────────┐
│  Next.js 14  │ ──────────▶ │   FastAPI    │ ────────▶ │ Product Hunt │
│ (frontend)   │  SSE for AI │  (backend)   │           │     API      │
│  :3000       │ ◀────────── │   :8000      │           └──────────────┘
└──────────────┘             └──────┬───────┘
                                    │
                  ┌─────────────────┼─────────────────┐
                  ▼                 ▼                 ▼
            ┌──────────┐      ┌──────────┐      ┌──────────┐
            │  SQLite  │      │  Ollama  │      │APScheduler│
            │  (or PG) │      │ Llama 3  │      │ every 6h │
            └──────────┘      │  :11434  │      └──────────┘
                              └──────────┘
```

**Pipeline** (triggered by `/api/analyze` or the scheduler):

1. `PHScraper.fetch_products(category)` — pulls latest launches
2. `PHScraper.fetch_comments(ph_id)` — pulls comments per product
3. `NLPService.analyze_sentiment(text)` — TextBlob polarity per comment
4. `NLPService.cluster_complaints(texts)` — sentence-transformers embeddings + KMeans
5. `GapDetector.detect_from_clusters(...)` — turns each cluster into a `Gap` row with an opportunity score
6. Weekly `Trend` row upserted per category

---

## Roadmap

This repo is a **portfolio / demo build**. To take it to production:

- [ ] Real authentication (JWT + bcrypt + protected routes) — currently mocked
- [ ] Persist `saved_ideas` and `notifications` on the server (currently localStorage)
- [ ] Replace in-memory task registry with a DB-backed jobs table
- [ ] Switch SQLite → PostgreSQL (already URL-detected)
- [ ] Redis cache layer + rate limiting (`slowapi`)
- [ ] Celery + Redis for the background scheduler
- [ ] Sentry error tracking + structured logs
- [ ] Stripe billing (the "Upgrade to Pro" card is currently decorative)
- [ ] Dockerfiles + CI/CD via GitHub Actions
- [ ] Test coverage (pytest + Vitest + Playwright)

See [the architecture deep-dive in `backend/README.md`](backend/README.md) for more.

---

## License

MIT — see [LICENSE](LICENSE).

Built with ❤️ as a learning project. Not affiliated with Product Hunt.
