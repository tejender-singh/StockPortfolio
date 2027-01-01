import { NextResponse } from "next/server";
import { getExchangeFromTicker } from "@/utils/tickers";

/**
 * GET /api/quotes?ticker=RELIANCE.NS
 *
 * Fetches live quotes for Indian stocks (NSE / BSE) from Yahoo Finance.
 *
 * Ticker conventions:
 *   NSE: RELIANCE.NS, TCS.NS, HDFCBANK.NS
 *   BSE:  RELIANCE.BO, TCS.BO
 *
 * Yahoo Finance occasionally returns prices in USD for Indian tickers.
 * When that happens, we convert to INR using the live USDINR=X rate.
 */
const QUOTE_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const FOREX_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface QuoteCacheEntry {
  price: number;
  previousClose: number;
  currency: string;
  fetchedAt: number;
}

interface ForexCacheEntry {
  rate: number;
  fetchedAt: number;
}

const quoteCache = new Map<string, QuoteCacheEntry>();
const forexCache = new Map<string, ForexCacheEntry>();

function getCachedQuote(ticker: string): QuoteCacheEntry | null {
  const entry = quoteCache.get(ticker);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > QUOTE_CACHE_TTL_MS) {
    quoteCache.delete(ticker);
    return null;
  }
  return entry;
}

function setCachedQuote(ticker: string, entry: QuoteCacheEntry) {
  quoteCache.set(ticker, entry);
}

function getCachedForexRate(pair: string): ForexCacheEntry | null {
  const entry = forexCache.get(pair);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > FOREX_CACHE_TTL_MS) {
    forexCache.delete(pair);
    return null;
  }
  return entry;
}

function setCachedForexRate(pair: string, entry: ForexCacheEntry) {
  forexCache.set(pair, entry);
}

async function fetchYahooFinanceJson(ticker: string) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
    next: { revalidate: 300 }, // Next.js ISR fallback cache: 5 min
  });

  if (!res.ok) {
    throw new Error(`Yahoo Finance returned ${res.status}`);
  }

  return res.json();
}

async function fetchUsdToInrRate(): Promise<number> {
  const pair = "USDINR=X";
  const cached = getCachedForexRate(pair);
  if (cached) return cached.rate;

  try {
    const json = await fetchYahooFinanceJson(pair);
    const result = json.chart?.result?.[0];
    if (!result) {
      throw new Error(`No forex data for ${pair}`);
    }

    const meta = result.meta;
    const rate = meta.regularMarketPrice ?? meta.previousClose ?? 0;
    if (rate <= 0) {
      throw new Error(`Invalid forex rate for ${pair}: ${rate}`);
    }

    setCachedForexRate(pair, { rate, fetchedAt: Date.now() });
    return rate;
  } catch (error) {
    // If forex fetch fails, fall back to cached rate if available, else throw
    const fallback = getCachedForexRate(pair);
    if (fallback) return fallback.rate;
    throw error;
  }
}

async function fetchYahooFinanceQuote(ticker: string) {
  const usdToInr = await fetchUsdToInrRate();

  const json = await fetchYahooFinanceJson(ticker);
  const result = json.chart?.result?.[0];
  if (!result) {
    throw new Error(`No quote data for ${ticker}`);
  }

  const meta = result.meta;
  let price = meta.regularMarketPrice ?? meta.previousClose ?? 0;
  let previousClose = meta.previousClose ?? price;
  let currency = meta.currency ?? "INR";

  // Yahoo Finance occasionally returns USD for Indian tickers. NSE/BSE trade in INR.
  if (currency === "USD") {
    price = price * usdToInr;
    previousClose = previousClose * usdToInr;
    currency = "INR";
  }

  return { price, previousClose, currency };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json({ error: "ticker query param is required" }, { status: 400 });
  }

  const exchange = getExchangeFromTicker(ticker);
  const refresh = searchParams.get("refresh") === "true";

  // Return cached quote if available (unless refresh is requested)
  if (!refresh) {
    const cached = getCachedQuote(ticker);
    if (cached) {
      return NextResponse.json({
        ticker,
        exchange,
        price: cached.price,
        previousClose: cached.previousClose,
        currency: cached.currency,
        fetchedAt: cached.fetchedAt,
        source: "cache",
      });
    }
  }

  try {
    const quote = await fetchYahooFinanceQuote(ticker);
    const entry: QuoteCacheEntry = {
      price: quote.price,
      previousClose: quote.previousClose,
      currency: quote.currency,
      fetchedAt: Date.now(),
    };
    setCachedQuote(ticker, entry);

    return NextResponse.json({
      ticker,
      exchange,
      price: quote.price,
      previousClose: quote.previousClose,
      currency: quote.currency,
      fetchedAt: entry.fetchedAt,
      source: "yahoo",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: `Failed to fetch quote for ${ticker}`,
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 502 },
    );
  }
}
