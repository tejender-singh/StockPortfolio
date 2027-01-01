import { NextResponse } from "next/server";
import { getExchangeFromTicker } from "@/utils/tickers";

/**
 * GET /api/quotes?ticker=RELIANCE.NS
 *
 * Placeholder for Indian stock quotes (NSE / BSE).
 *
 * Ticker conventions:
 *   NSE: RELIANCE.NS, TCS.NS, HDFCBANK.NS
 *   BSE:  RELIANCE.BO, TCS.BO
 *
 * Wire up your market data provider here (yfinance to start).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json({ error: "ticker query param is required" }, { status: 400 });
  }

  // TODO: implement quote fetch (e.g. yfinance) with caching
  // previousClose is included for today's P&L calculation
  return NextResponse.json({
    ticker,
    exchange: getExchangeFromTicker(ticker),
    price: null,
    previousClose: null,
    currency: "INR",
    fetchedAt: null,
    note: "Implement market data fetch here",
  });
}
