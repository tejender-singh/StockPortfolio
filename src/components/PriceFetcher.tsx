"use client";

import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setPrices } from "@/store/slices/pricesSlice";

interface PriceFetcherProps {
  tickers: string[];
}

export const PriceFetcher: React.FC<PriceFetcherProps> = ({ tickers }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (tickers.length === 0) return;

    let mounted = true;

    const fetchPrices = async () => {
      const prices: Record<string, {
        price: number;
        previousClose: number;
        currency: string;
        fetchedAt: number;
      }> = {};

      for (const ticker of tickers) {
        try {
          const res = await fetch(`/api/quotes?ticker=${ticker}`);
          if (res.ok) {
            const json = await res.json();
            prices[ticker] = {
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

      if (mounted) {
        dispatch(setPrices({ prices }));
      }
    };

    fetchPrices();
    return () => {
      mounted = false;
    };
  }, [tickers, dispatch]);

  return null;
};
