"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PositionsSection } from "./PositionsSection";
import { PortfolioSummary } from "./PortfolioSummary";
import { Watchlist } from "./Watchlist";
import { PortfolioTable } from "./PortfolioTable";
import { PriceFetcher } from "./PriceFetcher";
import { useTransactions } from "@/hooks/useTransactions";
import { computeHoldings } from "@/hooks/useTransactions";
import { formatTickerForYahoo } from "@/utils/tickers";
import type { RootState } from "@/store";

export const Home: React.FC = () => {
  const { transactions, loading: txLoading, error, fetchTransactions } = useTransactions();
  const prices = useSelector((state: RootState) => state.prices.prices);

  const [holdings, setHoldings] = useState<{
    ticker: string;
    exchange: string;
    shares: number;
    avgCost: number;
    totalCost: number;
  }[]>([]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    const computed = computeHoldings(transactions);
    setHoldings(computed);
  }, [transactions]);

  const uniqueTickers = useMemo(
    () =>
      [...new Set(
        transactions
          .filter((tx) => tx.type === "BUY")
          .map((tx) => formatTickerForYahoo(tx.ticker, tx.exchange as 'NSE' | 'BSE'))
      )],
    [transactions]
  );

  const totalValue = holdings.reduce((acc, pos) => {
    const key = formatTickerForYahoo(pos.ticker, pos.exchange as 'NSE' | 'BSE');
    const market = prices[key];
    const currentPrice = market?.price ?? 0;
    return acc + pos.shares * currentPrice;
  }, 0);

  const totalCost = holdings.reduce((acc, pos) => acc + pos.totalCost, 0);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <PositionsSection />
        <PriceFetcher tickers={uniqueTickers} />
        {txLoading ? (
          <div className="text-sm text-foreground/50 text-center py-4">
            Loading transactions…
          </div>
        ) : (
          <>
            {error && (
              <p className="text-sm text-loss text-center">
                {error}
              </p>
            )}
            <PortfolioSummary totalValue={totalValue} totalCost={totalCost} />
            <PortfolioTable positions={holdings} />
            <Watchlist />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};
