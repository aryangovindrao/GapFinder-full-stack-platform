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

## Table of contents

1. [What it does](#what-it-does)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Local setup (3 terminals)](#local-setup-3-terminals)
6. [Environment variables](#environment-variables)
7. [Populate data](#populate-data)
8. [Available scripts](#available-scripts)
9. [Architecture](#architecture)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)
12. [Roadmap](#roadmap)
13. [License](#license)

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

---

## Tech stack

| Layer        | Tools |
|--------------|-------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, React Query, Zustand, Lucide |
| **Backend**  | FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, APScheduler, httpx |
| **NLP / ML** | TextBlob (sentiment), scikit-learn (TF-IDF + KMeans), sentence-transformers (`all-MiniLM-L6-v2`) |
| **AI**       | Ollama running Llama 3 locally — streamed responses via SSE |
| **Database** | SQLite (dev), PostgreSQL-ready (`asyncpg`) for prod |
| **Scraping** | Product Hunt GraphQL v2 API with BeautifulSoup HTML fallback |

---

## Project structure

```
gapfinder/
├── backend/                       # FastAPI service
│   ├── .env                       # local env vars (gitignored)
│   ├── .env.example               # env template (committed)
│   ├── .gitignore                 # Python-specific ignores
│   ├── README.md
│   ├── requirements.txt
│   ├── main.py                    # app entry, lifespan, health endpoint
│   ├── config.py                  # pydantic-settings loader
│   ├── database.py                # async engine + session factory
│   ├── seed.py                    # populate the DB with demo data
│   ├── models/                    # SQLAlchemy 2.0 ORM models
│   │   ├── product.py
│   │   ├── comment.py
│   │   ├── gap.py
│   │   └── trend.py
│   ├── schemas/                   # Pydantic request/response models
│   ├── routers/                   # FastAPI route modules
│   │   ├── products.py
│   │   ├── gaps.py
│   │   ├── trends.py
│   │   ├── analyze.py
│   │   └── ideas.py
│   ├── services/                  # Business logic
│   │   ├── scraper.py             # Product Hunt GraphQL + HTML fallback
│   │   ├── nlp.py                 # Sentiment + clustering
│   │   ├── gap_detector.py        # Core gap-detection pipeline
│   │   ├── ollama_service.py      # Llama 3 streaming integration
│   │   └── scheduler.py           # APScheduler background jobs
│   └── utils/
│       ├── cache.py               # In-memory TTL cache
│       └── helpers.py
│
├── frontend/                      # Next.js 14 app
│   ├── .env.local                 # local env vars (gitignored)
│   ├── .env.local.example         # env template (committed)
│   ├── .gitignore                 # Node-specific ignores
│   ├── README.md
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── providers.tsx
│   │   ├── globals.css
│   │   ├── (app)/                 # Authenticated app shell
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # / Dashboard
│   │   │   ├── explore/page.tsx
│   │   │   ├── gaps/page.tsx
│   │   │   ├── trends/page.tsx
│   │   │   └── ideas/page.tsx
│   │   └── (auth)/                # Split-screen auth
│   │       ├── layout.tsx
│   │       ├── login/page.tsx
│   │       └── signup/page.tsx
│   ├── components/                # ~25 reusable UI components
│   ├── hooks/                     # useCountUp, useDebounce, useGlowEffect, ...
│   ├── lib/
│   │   ├── api.ts                 # Typed API client + SSE parser
│   │   └── utils.ts
│   ├── store/
│   │   └── useAppStore.ts         # Zustand store with localStorage persist
│   └── types/index.ts
│
├── .gitignore                     # Cross-cutting (OS, IDE, secrets)
├── .gitattributes                 # Line-ending normalization
├── LICENSE                        # MIT
└── README.md                      # ← you are here
```

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| **Python** | 3.11+ | <https://www.python.org/downloads/> |
| **Node.js** | 18+ | <https://nodejs.org/> |
| **Ollama** | latest | <https://ollama.com/download> |
| **Git** | latest | <https://git-scm.com/> |

---

## Local setup (3 terminals)

### Terminal 1 — Ollama

```bash
# One-time: pull the model (~4 GB)
ollama pull llama3

# Leave running
ollama serve
```

Verify at <http://localhost:11434> → should say *"Ollama is running"*.
On Windows, the Ollama installer auto-starts it as a service — you can skip
`ollama serve`.

### Terminal 2 — Backend (FastAPI)

```powershell
cd backend

# One-time: virtualenv + dependencies (~5 minutes)
python -m venv .venv
.venv\Scripts\Activate.ps1            # Windows
# source .venv/bin/activate           # macOS / Linux

pip install -r requirements.txt
python -m textblob.download_corpora   # NLTK corpora

# Copy env template (or use the .env that already exists)
copy .env.example .env                # Windows
# cp .env.example .env                # macOS / Linux

# Start the API (auto-reloads on file change)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Verify:
- API docs: <http://localhost:8000/docs>
- Health: <http://localhost:8000/api/health>

### Terminal 3 — Frontend (Next.js)

```powershell
cd frontend

# Copy env template
copy .env.local.example .env.local    # Windows
# cp .env.local.example .env.local    # macOS / Linux

npm install
npm run dev
```

Open <http://localhost:3000>.

---

## Environment variables

### `backend/.env`

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `sqlite+aiosqlite:///./gapfinder.db` | SQLAlchemy connection string. For Postgres: `postgresql+asyncpg://user:pass@host:5432/dbname` |
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `llama3` | Model name pulled into Ollama |
| `PH_API_TOKEN` | *(empty)* | Product Hunt OAuth developer token. Without it the scraper uses limited HTML fallback. Get one at <https://www.producthunt.com/v2/oauth/applications>. |
| `SCRAPE_INTERVAL_HOURS` | `6` | How often the scheduler re-scrapes each category |
| `CORS_ORIGINS` | `["http://localhost:3000"]` | JSON-array string of allowed frontend origins |

### `frontend/.env.local`

| Variable | Default | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend base URL |

> **Never commit `.env` files.** They're in `.gitignore`. Use `.env.example`
> templates to document required vars.

---

## Populate data

The DB starts empty on first launch. Three ways to fill it:

### Option A — Seed script (fastest, works offline)

```powershell
cd backend
python seed.py
```

Inserts 30 products, ~163 comments, 16 gaps, and 72 weeks of trend data —
enough to exercise every chart and filter.

### Option B — Trigger a real scrape (needs `PH_API_TOKEN`)

In the browser: `/gaps` → pick a category → click **Run analysis**.
Or via curl:
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"category":"developer-tools"}'
```

### Option C — HTML fallback (no token, limited)

Same as Option B but without `PH_API_TOKEN` set. Returns product names only;
no comments → no gaps detected.

To reset everything: `del backend\gapfinder.db && python backend\seed.py`.

---

## Available scripts

### Backend
```powershell
uvicorn main:app --reload                          # dev with hot reload
uvicorn main:app --host 0.0.0.0 --port 8000        # explicit binding
python seed.py                                     # repopulate demo data
python -m textblob.download_corpora                # NLTK corpora (one-time)
```

### Frontend
```powershell
npm run dev          # dev server (http://localhost:3000)
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run type-check   # tsc --noEmit
```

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

**Pipeline** (triggered by `POST /api/analyze` or the scheduler):

1. `PHScraper.fetch_products(category)` — pulls latest launches
2. `PHScraper.fetch_comments(ph_id)` — pulls comments per product
3. `NLPService.analyze_sentiment(text)` — TextBlob polarity per comment
4. `NLPService.cluster_complaints(texts)` — sentence-transformers embeddings + KMeans
5. `GapDetector.detect_from_clusters(...)` — each cluster → a `Gap` with opportunity score
6. Weekly `Trend` row upserted per category

---

## Deployment

GapFinder is a standard FastAPI + Next.js app — it deploys cleanly to any
modern hosting platform.

### Recommended architecture

```
GitHub  ──pushes──▶  Frontend host  (Vercel / Netlify / Cloudflare Pages)
            │              │
            │              ▼ NEXT_PUBLIC_API_URL
            └──pushes──▶  Backend host  (Render / Fly.io / Railway / VPS)
                                │
                                ├──▶ Postgres   (Supabase / Neon / RDS)
                                ├──▶ Redis      (optional, for caching)
                                └──▶ LLM        (Ollama VM, Anthropic, or OpenAI)
```

### What needs to change for production

| Concern | Local | Production |
|---------|-------|------------|
| Database | SQLite file | PostgreSQL (set `DATABASE_URL`) |
| LLM | Local Ollama | Hosted Ollama on a GPU VM, or swap to Anthropic/OpenAI API |
| CORS | `localhost:3000` | Add your deployed frontend URL to `CORS_ORIGINS` |
| Secrets | `.env` files | Platform env-var dashboard (never commit) |
| Auth | Mock (frontend-only) | Real JWT + bcrypt + `users` table |
| Scheduler | APScheduler in-process | Celery + Redis (multi-worker safe) |

### Generic deploy steps

**Frontend (any static-friendly platform):**

1. Push the repo to GitHub
2. Connect the platform to your GitHub repo
3. Set **root directory** to `frontend/`
4. Set env var: `NEXT_PUBLIC_API_URL=https://your-backend.example.com`
5. Build command: `npm run build`
6. Output: handled automatically by Next.js

**Backend (any Python-friendly platform):**

1. Set **root directory** to `backend/`
2. Build: `pip install -r requirements.txt && python -m textblob.download_corpora`
3. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Env vars: `DATABASE_URL`, `CORS_ORIGINS`, `PH_API_TOKEN`, `OLLAMA_HOST`
5. After deploy: open the platform shell and run `python seed.py` to populate

**Database (managed Postgres):**

- Create a free DB on Supabase / Neon / Render Postgres
- Copy the connection string into `DATABASE_URL` on the backend
- `database.py` auto-coerces `postgres://` → `postgresql+asyncpg://`
- Tables are created automatically on first request via `init_db()`

**LLM (production options):**

| Option | Cost | Notes |
|--------|------|-------|
| Skip AI features | Free | `/ideas` page shows fallback message |
| Anthropic Claude Haiku | ~$0.001/req | Swap `OllamaService` to call Claude — ~30 LOC change |
| OpenAI gpt-4o-mini | ~$0.001/req | Similar swap |
| Self-hosted Ollama (GPU VM) | $30+/mo idle | Point `OLLAMA_HOST` at it |

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `ModuleNotFoundError` on backend start | venv not activated | `.venv\Scripts\Activate.ps1` |
| `numpy` fails to build from source | Python 3.13 + old numpy pin | Use `>=2.1.0` in requirements (already done) |
| Health endpoint shows `ollama_available: false` | Ollama not running | Check Terminal 1 / visit <http://localhost:11434> |
| Frontend stuck on skeletons | Backend not running or wrong URL | Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local` |
| CORS error in browser console | Frontend URL not in `CORS_ORIGINS` | Edit `backend/.env`, restart uvicorn |
| First `/api/analyze` takes minutes | Sentence-transformers downloads model | One-time ~90 MB download |
| Port 8000 / 3000 already in use | Another process | `uvicorn main:app --port 8001` / `npm run dev -- -p 3001` |
| PowerShell blocks `Activate.ps1` | Execution policy | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |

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

---

## License

MIT — see [LICENSE](LICENSE).

Built as a learning project. Not affiliated with Product Hunt.
