# Technical Decisions

This document explains the key architectural and implementation choices made for the Stock Portfolio project.

## 1. Framework: Next.js 16 (App Router)

**Why:** Next.js provides server components, API routes, file-based routing, and seamless Vercel integration in a single framework. The App Router lets us keep server-side data fetching (API routes) and client-side interactivity (transaction modal, portfolio table) in one codebase.

**Trade-off:** Next.js 16 defaults to Server Components, so any component using React hooks (`useState`, `useEffect`) must be marked `"use client"`. This required splitting layout/page entry points (server) from interactive components (client).

## 2. State Management: Redux Toolkit + React Redux

**Why:** Stock prices are fetched asynchronously and needed by multiple components (summary cards, portfolio table). Redux provides a centralized, predictable store for price data. The `pricesSlice` stores `{ ticker: { price, previousClose, currency, fetchedAt } }` keyed by Yahoo Finance ticker (e.g., `RELIANCE.NS`).

**Alternative considered:** React Context + useState. Rejected because Context re-renders all consumers on every update, which would be inefficient for frequently-updating price data.

## 3. Database: Supabase (PostgreSQL)

**Why:** Supabase gives us a managed PostgreSQL database with Row Level Security (RLS), auto-generated REST API, and a generous free tier. The `transactions` table stores buy/sell records. We use the Supabase service role key (server-side only) in API routes for full CRUD access.

**Schema:**
```sql
transactions (id, ticker, exchange, type, quantity, price, currency, date, created_at)
watchlist (id, ticker, exchange, currency, buy_price, created_at)
```
The `watchlist` table stores stocks the user wants to track with exchange (NSE/BSE) and an optional target buy price. Currency defaults to `INR` for both tables. A unique constraint on `(ticker, exchange)` prevents duplicates.

## Watchlist Feature

Users can add stocks to a watchlist via a modal that asks for:
- **Stock symbol** (required) — stored uppercase
- **Exchange** (NSE/BSE, defaults to NSE)
- **Target buy price** (optional, in INR) — the price at which the user plans to buy

The watchlist table displays current price with currency (from Redux/Yahoo Finance), target buy price, and gain-to-target percentage. Each row has an **Edit** button to update the target buy price. The `useWatchlist` hook handles fetch/add/update via `/api/watchlist` and `/api/watchlist/[id]`.

**Alternative considered:** SQLite (file-based). Rejected because it doesn't scale well on serverless platforms (Vercel) and lacks managed backups.

## 4. Market Data: Yahoo Finance (free, unofficial)

**Why:** Yahoo Finance is free, requires no API key, and covers NSE (`.NS`) and BSE (`.BO`) tickers. We use the `query1.finance.yahoo.com/v8/finance/chart/` endpoint directly.

**Handling USD returns:** Yahoo Finance occasionally returns prices in USD for Indian tickers. We detect `currency === "USD"` and convert to INR using the live `USDINR=X` forex rate (cached 30 min).

**Caching:** Stock quotes are cached in-memory for 5 minutes to avoid excessive API calls and rate limits.

**Alternative considered:** Zerodha Kite Connect. Rejected because it's a paid service (~₹2,000/month) requiring a broker account — overkill for a personal dashboard.

## 5. Ticker Format

Indian stocks are stored with exchange as `NSE` or `BSE` in the database. For Yahoo Finance API calls, we convert to `RELIANCE.NS` / `RELIANCE.BO` format using `formatTickerForYahoo()`. Tickers containing special characters (e.g., `ARE&M`) are URL-encoded with `encodeURIComponent()` to prevent `&` from being parsed as a query parameter separator.

## 6. Color Scheme

Custom Tailwind colors defined via CSS variables in `globals.css`:

| Purpose | Hex | Tailwind class |
|---------|-----|----------------|
| Background | `#EAE6E5` | `bg-background` |
| Text | `#12130F` | `text-foreground` |
| Actions (buttons) | `#1E91D6` | `bg-action` |
| Profit (green) | `#8FCB9B` | `text-profit` |
| Loss (red) | `#9E2A2B` | `text-loss` |

## 7. CI/CD: GitHub Actions

**Constraint:** GitHub creates new repositories using the SHA-256 hash format, but GitHub Actions runners' `actions/checkout@v4` cannot clone SHA-256 repositories over HTTPS. To work around this, the CI workflow downloads the repository ZIP via the GitHub API instead of using `git clone`.

**Workflow:** `lint` → `build` on every push/PR to `main`. Deploys to Vercel via Vercel's GitHub integration.

## 8. Environment Variables

Three secrets are required:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL (browser-safe)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key (browser-safe)
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (server-only, never in browser)

Supabase clients are initialized **lazily** (on first call, not at import time) so that Next.js builds can run in CI without these env vars present. They throw a clear error at runtime if the vars are missing.

## 9. What's Out of Scope (V2 Exclusions)

Per product decision, the following are explicitly excluded from V2:
- Charts (Recharts/TradingView)
- Paper trading / fantasy portfolio
- News sentiment analysis
- Multi-user authentication (personal dashboard only)

## 10. Future Considerations

- Replace Yahoo Finance with a paid provider (Polygon.io, Zerodha Kite) for production-grade reliability
- Add CSV import from brokerage exports
- Add price alerts (email/push)
- Add dividend tracking
- Multi-user support with Supabase Auth
