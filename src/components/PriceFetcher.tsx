"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPrices } from "@/store/slices/pricesSlice";
import type { RootState } from "@/store";

interface PriceFetcherProps {
  tickers: string[];
  /** Told when a fetch starts and ends. */
  onPendingChange?: (pending: boolean) => void;
}

export const PriceFetcher: React.FC<PriceFetcherProps> = ({ tickers, onPendingChange }) => {
  const dispatch = useDispatch();
  const prices = useSelector((state: RootState) => state.prices.prices);

  useEffect(() => {
    if (tickers.length === 0) return;

    // Skip fetching if all tickers already have prices in Redux
    const allCached = tickers.every((t) => !!prices[t]);
    if (allCached) return;

    let mounted = true;

    const fetchPrices = async () => {
      const pricesToUpdate: Record<string, {
        price: number;
        previousClose: number;
        currency: string;
        fetchedAt: number;
      }> = {};

      onPendingChange?.(true);
      for (const ticker of tickers) {
        // Skip if already cached
        if (prices[ticker]) continue;

        try {
          const encodedTicker = encodeURIComponent(ticker);
          const res = await fetch(`/api/quotes?ticker=${encodedTicker}`);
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
          // skip failed fetches
        }
      }

      if (mounted && Object.keys(pricesToUpdate).length > 0) {
        dispatch(setPrices({ prices: pricesToUpdate }));
      }
      if (mounted) onPendingChange?.(false);
    };

    fetchPrices();
    return () => {
      mounted = false;
    };
  }, [tickers, dispatch, prices, onPendingChange]);

  return null;
};
