"use client";

import React from "react";
import { useSelector } from "react-redux";
import { formatINR } from "@/utils/formatters";
import { formatTickerForYahoo } from "@/utils/tickers";
import { AddToWatchlistButton } from "./AddToWatchlistButton";
import type { RootState } from "@/store";

interface WatchlistItemWithPrice {
  ticker: string;
  exchange: string;
  currency: string;
  buy_price: number | null;
  currentPrice: number;
  targetGainPercent: number | null;
}

interface WatchlistProps {
  items: {
    id: string;
    ticker: string;
    exchange: string;
    buy_price: number | null;
    created_at: string;
  }[];
}

export const Watchlist: React.FC<WatchlistProps> = ({
  items,
}) => {
  const prices = useSelector((state: RootState) => state.prices.prices);

  if (!items || items.length === 0) {
    return (
      <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
        <div className="flex flex-col items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Watchlist</h3>
            <p className="text-sm text-foreground/50">
              No stocks in watchlist yet. Add your first stock.
            </p>
          </div>
          <AddToWatchlistButton />
        </div>
      </section>
    );
  }

  const watchlistWithPrices: WatchlistItemWithPrice[] = items.map((item) => {
    const key = formatTickerForYahoo(item.ticker, item.exchange as "NSE" | "BSE");
    const market = prices[key];
    const currentPrice = market?.price ?? 0;
    const currency = market?.currency ?? "INR";
    const targetGainPercent =
      item.buy_price && item.buy_price > 0
        ? ((currentPrice - item.buy_price) / item.buy_price) * 100
        : null;

    return {
      ticker: item.ticker,
      exchange: item.exchange,
      currency,
      buy_price: item.buy_price,
      currentPrice,
      targetGainPercent,
    };
  });

  return (
    <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Watchlist</h3>
          <p className="text-xs text-foreground/50">
            Track stocks you plan to buy
          </p>
        </div>
        <AddToWatchlistButton />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-foreground/10">
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider">
                Stock
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Exchange
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Current Price
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Target Buy Price
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Gain to Target
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/10">
            {watchlistWithPrices.map((item) => (
              <tr
                key={`${item.ticker}.${item.exchange}`}
                className="hover:bg-foreground/3 transition-colors"
              >
                <td className="py-3 text-sm font-medium text-foreground">
                  {item.ticker}
                </td>
                <td className="py-3 text-sm text-right text-foreground/70">
                  {item.exchange}
                </td>
                <td className="py-3 text-sm text-right text-foreground/70">
                  {formatINR(item.currentPrice)} {item.currency}
                </td>
                <td className="py-3 text-sm text-right text-foreground/70">
                  {item.buy_price ? formatINR(item.buy_price) : "—"}
                </td>
                <td className="py-3 text-sm text-right font-semibold">
                  {item.targetGainPercent !== null ? (
                    <>
                      {item.targetGainPercent >= 0 ? "+" : ""}
                      {item.targetGainPercent.toFixed(2)}%
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
