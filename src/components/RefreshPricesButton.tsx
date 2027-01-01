"use client";

import React, { useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPrices } from "@/store/slices/pricesSlice";
import type { RootState } from "@/store";
import { formatTickerForYahoo } from "@/utils/tickers";

interface RefreshPricesButtonProps {
  tickers: string[];
}

export const RefreshPricesButton: React.FC<RefreshPricesButtonProps> = ({
  tickers,
}) => {
  const dispatch = useDispatch();
  const prices = useSelector((state: RootState) => state.prices.prices);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const handleRefresh = useCallback(async () => {
    if (tickers.length === 0) return;

    setRefreshing(true);

    const pricesToUpdate: Record<string, {
      price: number;
      previousClose: number;
      currency: string;
      fetchedAt: number;
    }> = {};

    for (const ticker of tickers) {
      try {
        // bypass server cache by passing refresh=true
        const res = await fetch(`/api/quotes?ticker=${encodeURIComponent(ticker)}&refresh=true`);
        if (res.ok) {
          const json = await res.json();
          pricesToUpdate[ticker] = {
            price: json.price ?? 0,
            previousClose: json.previousClose ?? json.price ?? 0,
            currency: json.currency ?? "INR",
            fetchedAt: json.fetchedAt ?? Date.now(),
          };
        }
      } catch {
        // skip failed fetches, keep existing Redux price for this ticker
      }
    }

    if (Object.keys(pricesToUpdate).length > 0) {
      dispatch(setPrices({ prices: pricesToUpdate }));
      setLastRefreshed(new Date());
    }

    setRefreshing(false);
  }, [tickers, dispatch]);

  return (
    <button
      onClick={handleRefresh}
      disabled={refreshing}
      className="inline-flex items-center justify-center gap-2 rounded-md border border-foreground/20 bg-action px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-action/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
    >
      {refreshing ? (
        <>
          <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Refreshing…
        </>
      ) : (
        <>
          <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Refresh Prices
        </>
      )}
    </button>
  );
};
