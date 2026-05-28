# GapFinder — Frontend

Next.js 14 (App Router) frontend for GapFinder. Premium light-themed SaaS UI
with vibrant orange accents, Framer Motion animations, and a React Query +
Zustand state architecture.

## Setup

```bash
cd frontend
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL if backend isn't on :8000
npm install
npm run dev
```

Open <http://localhost:3000>. The backend must be running at the URL set in
`NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`).

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run type-check` | `tsc --noEmit` |

## Architecture

```
app/
├── layout.tsx            # Root: html, body, Providers
├── globals.css           # Design tokens, glassmorphism, animations
├── providers.tsx         # React Query client
├── (app)/                # Route group — main app shell (sidebar + navbar)
│   ├── layout.tsx
│   ├── page.tsx          # /         Dashboard
│   ├── explore/page.tsx  # /explore  Product browser
│   ├── gaps/page.tsx     # /gaps     Gap analysis
│   ├── trends/page.tsx   # /trends   Trend analytics
│   └── ideas/page.tsx    # /ideas    AI idea generator
└── (auth)/               # Route group — split-screen auth
    ├── layout.tsx
    ├── login/page.tsx
    └── signup/page.tsx
```

## State management

| Layer | Library | Used for | Persists |
|-------|---------|----------|----------|
| Server data | React Query | products, gaps, trends, categories | Cache only (30s stale) |
| Global UI | Zustand + persist | sidebar, filters, saved ideas, notifications, current user | localStorage |
| Local UI | `useState` | drawer open, form input, expanded sections | No |

## Design system

- **Background**: warm off-white (`#fafafa`) with subtle orange + indigo mesh gradient
- **Primary**: brand orange `#ff6b35` (Gaphunt-inspired)
- **Secondary**: indigo `#6366f1` for chart variety
- **Cards**: `bg-white/80 backdrop-blur-xl ring-1 ring-slate-200/60 shadow-sm`
- **Animations**: Framer Motion — page fades, card hover lift, drawer spring,
  count-up numbers, cursor-tracked glow on every card

## Authentication

⚠️ The login / signup pages currently use a **frontend-only mock** stored in
Zustand. Any 6+ char password is accepted. The backend has no `users` table
yet. See the root README for the roadmap to real auth.

## API integration

All HTTP calls go through `lib/api.ts`. The streaming `/api/generate-idea`
endpoint uses native `ReadableStream` to parse Server-Sent Events token by token
(see `hooks/useStreamedIdea.ts`).
