"use client";

import React, { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PositionsSection } from "./PositionsSection";
import { PortfolioSummary } from "./PortfolioSummary";
import { Watchlist } from "./Watchlist";
import { PortfolioTable } from "./PortfolioTable";
import { PriceFetcher } from "./PriceFetcher";
import { useTransactions } from "@/hooks/useTransactions";
import { useWatchlist } from "@/hooks/useWatchlist";
import { buildLedgers } from "@/lib/ledger";
import { formatTickerForYahoo } from "@/utils/tickers";
import type { RootState } from "@/store";

export const Home: React.FC = () => {
  const {
    transactions,
    loading: txLoading,
    saving,
    error,
    fetchTransactions,
    addTransaction,
  } = useTransactions();
  const { items: watchlistItems, loading: wlLoading, fetchWatchlist } = useWatchlist();
  const prices = useSelector((state: RootState) => state.prices.prices);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const ledgers = useMemo(() => buildLedgers(transactions), [transactions]);
  const holdings = useMemo(() => ledgers.filter((l) => l.shares > 0), [ledgers]);
  const closed = useMemo(() => ledgers.filter((l) => l.shares === 0), [ledgers]);

  const portfolioTickers = useMemo(
    () => holdings.map((l) => formatTickerForYahoo(l.ticker, l.exchange as "NSE" | "BSE")),
    [holdings]
  );

  const watchlistTickers = useMemo(
    () =>
      watchlistItems.map((item) =>
        formatTickerForYahoo(item.ticker, item.exchange as "NSE" | "BSE")
      ),
    [watchlistItems]
  );

  const refreshTickers = useMemo(
    () => [...new Set([...portfolioTickers, ...watchlistTickers])],
    [portfolioTickers, watchlistTickers]
  );

  // A stock with no price yet is left out of value and unrealised P&L.
  let totalValue = 0;
  let totalCost = 0;
  let pricedCost = 0;
  const unpriced: string[] = [];
  for (const holding of holdings) {
    const key = formatTickerForYahoo(holding.ticker, holding.exchange as "NSE" | "BSE");
    const price = prices[key]?.price;
    totalCost += holding.totalCost;
    if (price) {
      totalValue += holding.shares * price;
      pricedCost += holding.totalCost;
    } else {
      unpriced.push(holding.ticker);
    }
  }
  const realisedPnL = ledgers.reduce((acc, l) => acc + l.realisedPnL, 0);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <PositionsSection tickers={refreshTickers} />
        <PriceFetcher tickers={refreshTickers} />
        {txLoading || wlLoading ? (
          <div className="text-sm text-foreground/50 text-center py-4">
            Loading…
          </div>
        ) : (
          <>
            {error && (
              <p className="text-sm text-loss text-center">
                {error}
              </p>
            )}
            <PortfolioSummary
              totalValue={totalValue}
              totalCost={totalCost}
              pricedCost={pricedCost}
              realisedPnL={realisedPnL}
              unpriced={unpriced}
            />
            <PortfolioTable
              positions={holdings}
              closed={closed}
              onAdd={addTransaction}
              saving={saving}
            />
            <Watchlist items={watchlistItems} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};
