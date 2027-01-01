# Stock Portfolio

A personal stock portfolio dashboard for tracking Indian stocks (NSE & BSE). Built with Next.js, React, Tailwind CSS, Supabase, and Yahoo Finance.

## Live Demo

- **Live deployment:** [https://stock-portfolio.vercel.app](https://stock-portfolio-ruby.vercel.app) _(update this link with your actual Vercel URL)_

> Connect this repo to Vercel to enable automatic deploys on every push to `main`.

## Features

- **Add transactions** — record buy/sell transactions with ticker, exchange (NSE/BSE), quantity, price, and date via a modal form
- **Portfolio table** — view all holdings with shares, average cost, current price, total value, total P&L %, and today's P&L %
- **Summary cards** — total portfolio value, total cost, unrealized P&L, and P&L percentage with profit/loss color coding
- **Live prices** — real-time stock quotes from Yahoo Finance (with automatic USD→INR conversion using live forex rates)
- **Watchlist** — database-backed watchlist (NSE/BSE) with target buy price, gain-to-target tracking, and editable target price
- **Color scheme** — custom palette: `#EAE6E5` background, `#12130F` text, `#1E91D6` actions, `#8FCB9B` profit, `#9E2A2B` loss

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| State Management | Redux Toolkit + React Redux |
| Database | Supabase (PostgreSQL) |
| Market Data | Yahoo Finance (free, unofficial) |
| Hosting | Vercel |
| CI/CD | GitHub Actions |
| Language | TypeScript |

## Getting Started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.io) account
- A [Vercel](https://vercel.com) account (for deployment)

### 1. Clone the repo

```bash
git clone https://github.com/tejender-singh/StockPortfolio.git
cd StockPortfolio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Then fill in your values in `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Market data
MARKET_DATA_PROVIDER=yfinance
```

Get these from your Supabase project: **Settings → API**
- `NEXT_PUBLIC_SUPABASE_URL` → Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → `public` anon key
- `SUPABASE_SERVICE_ROLE_KEY` → `service_role` key (server-side only, never expose to the browser)

`.env.local` is gitignored and will not be committed.

### 4. Set up the database

Run this in your Supabase SQL editor:

```sql
create table transactions (
  id uuid default gen_random_uuid() primary key,
  ticker text not null,
  exchange text not null check (exchange in ('NSE', 'BSE')),
  type text not null check (type in ('BUY', 'SELL')),
  quantity numeric not null check (quantity > 0),
  price numeric not null check (price > 0),
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table transactions enable row level security;
create policy "Allow all access" on transactions for all using (true);

create table watchlist (
  id uuid default gen_random_uuid() primary key,
  ticker text not null,
  exchange text not null default 'NSE',
  currency text not null default 'INR',
  buy_price numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(ticker, exchange)
);

alter table watchlist enable row level security;
create policy "Allow all access" on watchlist for all using (true);

alter table transactions add column if not exists currency text not null default 'INR';
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Deploy to Vercel

1. Push this repo to GitHub
2. Connect the repo to [Vercel](https://vercel.com)
3. Add the same environment variables in **Vercel → Project Settings → Environment Variables**
4. Deploy — pushes to `main` trigger automatic deploys via GitHub Actions + Vercel

## Project Structure

```
src/
  app/
    layout.tsx          # Next.js root layout (server component, metadata)
    page.tsx            # Route entry (renders Home client component)
    api/
      quotes/route.ts   # GET /api/quotes?ticker=RELIANCE.NS — live prices from Yahoo Finance
      transactions/route.ts  # GET/POST /api/transactions — Supabase-backed CRUD
      watchlist/route.ts  # GET/POST /api/watchlist — Supabase-backed watchlist CRUD
  components/
    ReduxProvider.tsx   # React Redux store provider
    RootLayout.tsx      # App shell (fonts, html/body)
    Home.tsx            # Dashboard page composer
    Header.tsx          # Site header
    Footer.tsx          # Site footer
    PositionsSection.tsx# Positions header + Refresh Prices button
    AddTransactionButton.tsx  # Button + modal trigger (in PortfolioTable header)
    TransactionModal.tsx# Add transaction form (popup)
    PortfolioTable.tsx  # Holdings table with P&L coloring + Add Transaction button in header
    PortfolioSummary.tsx# Summary cards (value, cost, P&L)
    Watchlist.tsx       # Database-backed watchlist table with edit buy price
    WatchlistModal.tsx  # Add to watchlist form (popup)
    EditWatchlistModal.tsx  # Edit target buy price form (popup)
    AddToWatchlistButton.tsx  # Button + modal trigger
    PriceFetcher.tsx    # Fetches prices from API and dispatches to Redux
  hooks/
    useTransactions.ts  # Fetch/add transactions, compute holdings
    useWatchlist.ts     # Fetch/add/update watchlist items
  store/
    index.ts            # Redux Toolkit store
    slices/
      pricesSlice.ts    # Prices state (setPrice, setPrices)
  lib/
    supabase.ts         # Browser Supabase client (lazy)
    supabase.server.ts  # Admin Supabase client (lazy)
  utils/
    formatters.ts       # INR / P&L formatting
    tickers.ts          # NSE/BSE ticker utilities
.github/
  workflows/
    ci.yml              # Lint + build on push/PR
```

## Technical Decisions

See [`TECHNICAL_DECISIONS.md`](./TECHNICAL_DECISIONS.md) for architecture and implementation rationale.

## License

MIT
