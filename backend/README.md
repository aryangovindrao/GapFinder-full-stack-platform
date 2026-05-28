# Product Hunt Gap Finder — Backend

## Prerequisites

- Python 3.11+
- [Ollama](https://ollama.com/download) installed locally

## 1 · Install Ollama and pull Llama 3

```bash
# macOS / Linux
curl -fsSL https://ollama.com/install.sh | sh

# Windows — download the installer from https://ollama.com/download

# Pull the model (≈4 GB)
ollama pull llama3

# Keep it running in a separate terminal
ollama serve
```

## 2 · Set up the Python environment

```bash
cd backend
python -m venv .venv

# macOS / Linux
source .venv/bin/activate

# Windows (PowerShell)
.venv\Scripts\Activate.ps1

pip install -r requirements.txt

# Download TextBlob corpora (one-time)
python -m textblob.download_corpora
```

## 3 · Configure environment variables (optional)

Create a `.env` file in the `backend/` directory:

```env
# Required for live Product Hunt data; omit to use the HTML fallback scraper
PH_API_TOKEN=your_ph_oauth_token

# Override defaults if needed
DATABASE_URL=sqlite+aiosqlite:///./gapfinder.db
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3
SCRAPE_INTERVAL_HOURS=6
CORS_ORIGINS=["http://localhost:3000"]
```

To obtain a Product Hunt API token:
1. Go to <https://www.producthunt.com/v2/oauth/applications>
2. Create an application and request a Developer Token (no OAuth flow needed for read-only access).

## 4 · Run database migrations

```bash
alembic upgrade head
```

## 5 · Start the server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at <http://localhost:8000>.  
Interactive docs: <http://localhost:8000/docs>

## API reference (summary)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Service status, Ollama availability, product count |
| GET | `/api/products` | Paginated products (`category`, `search`, `min_upvotes`, `sentiment`, `page`, `limit`) |
| GET | `/api/products/{id}` | Single product with comments and gap associations |
| GET | `/api/gaps` | Paginated gaps (`category`, `min_opportunity_score`, `priority`, `page`, `limit`) |
| GET | `/api/gaps/{id}` | Single gap with AI recommendation |
| GET | `/api/trends` | Trend records + saturation heatmap (`category`, `weeks_back`) |
| GET | `/api/categories` | All categories with product/gap counts and avg saturation |
| POST | `/api/analyze` | Trigger background analysis `{ "category": "ai-ml", "force_refresh": false }` |
| GET | `/api/analyze/{task_id}` | Poll background task status |
| POST | `/api/generate-idea` | Stream an AI startup idea `{ "gap_id": "..." }` or `{ "prompt": "..." }` |

## Architecture notes

- **Scraper**: uses the Product Hunt GraphQL v2 API when `PH_API_TOKEN` is set; falls back to
  BeautifulSoup HTML parsing otherwise (limited data).
- **NLP**: TextBlob for sentiment polarity, TF-IDF for keyword extraction, `all-MiniLM-L6-v2`
  embeddings + KMeans for gap clustering.
- **Gap detection**: negative-sentiment comments are embedded and clustered; each cluster becomes
  a gap candidate with an opportunity score.
- **Ollama**: startup ideas and gap severity are generated locally via Llama 3. The `/api/generate-idea`
  endpoint streams tokens as Server-Sent Events.
- **Scheduler**: APScheduler runs `GapDetector.run_full_pipeline` for every known category every
  `SCRAPE_INTERVAL_HOURS` hours (default 6).
- **Database**: SQLite for development (`aiosqlite`), PostgreSQL for production (`asyncpg`).
  Switch by setting `DATABASE_URL=postgresql+asyncpg://user:pass@host/db`.
