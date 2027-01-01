"use client";

import React, { useEffect, useState } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PositionsSection } from "./PositionsSection";
import { PortfolioSummary } from "./PortfolioSummary";
import { Watchlist } from "./Watchlist";
import { PortfolioTable } from "./PortfolioTable";
import { useTransactions } from "@/hooks/useTransactions";
import { computePositions } from "@/hooks/useTransactions";
import { getExchangeFromTicker } from "@/utils/tickers";

export const Home: React.FC = () => {
  const { transactions, loading: txLoading, error, fetchTransactions } = useTransactions();
  const [prices, setPrices] = useState<Record<string, { price: number; previousClose: number }>>({});

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    if (transactions.length === 0) {
      return;
    }

    const tickers = transactions
      .filter((tx) => tx.type === "BUY")
      .map((tx) => `${tx.ticker}.${getExchangeFromTicker(tx.ticker)}`);
    const uniqueTickers = [...new Set(tickers)];

    let mounted = true;
    const fetchPrices = async () => {
      const fetchedPrices: Record<string, { price: number; previousClose: number }> = {};
      for (const ticker of uniqueTickers) {
        try {
          const res = await fetch(`/api/quotes?ticker=${ticker}`);
          if (res.ok) {
            const json = await res.json();
            fetchedPrices[ticker] = {
              price: json.price ?? 0,
              previousClose: json.previousClose ?? json.price ?? 0,
            };
          }
        } catch {
          // skip failed fetches
        }
      }
      if (mounted) {
        setPrices(fetchedPrices);
      }
    };

    fetchPrices();
    return () => {
      mounted = false;
    };
  }, [transactions]);

  const positions = computePositions(transactions, prices);

  const totalValue = positions.reduce((acc, pos) => acc + pos.totalValue, 0);
  const totalCost = positions.reduce((acc, pos) => acc + pos.totalCost, 0);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <PositionsSection />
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
            <PortfolioTable positions={positions} />
            <Watchlist />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};
