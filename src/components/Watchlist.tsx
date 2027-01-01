"use client";

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { formatINR } from "@/utils/formatters";
import { formatTickerForYahoo } from "@/utils/tickers";
import { AddToWatchlistButton } from "./AddToWatchlistButton";
import { EditWatchlistModal } from "./EditWatchlistModal";
import { useWatchlist } from "@/hooks/useWatchlist";
import type { RootState } from "@/store";

interface WatchlistItemWithPrice {
  ticker: string;
  exchange: string;
  currency: string;
  buy_price: number | null;
  currentPrice: number;
  belowTarget: boolean;
}

interface WatchlistProps {
  items: {
    id: string;
    ticker: string;
    exchange: string;
    currency: string;
    buy_price: number | null;
    created_at: string;
  }[];
}

export const Watchlist: React.FC<WatchlistProps> = ({
  items,
}) => {
  const prices = useSelector((state: RootState) => state.prices.prices);
  const {
    items: dbItems,
    loading: wlLoading,
    error,
    fetchWatchlist,
    updateWatchlistItem,
  } = useWatchlist();

  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{
    id: string;
    ticker: string;
    exchange: string;
    buy_price: number | null;
  } | null>(null);

  const itemsToUse = dbItems.length > 0 ? dbItems : items;

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  if (wlLoading) {
    return (
      <section id="watchlist" aria-labelledby="watchlist-title" className="scroll-mt-4">
        <h2 id="watchlist-title" className="mb-4 text-2xl font-semibold">Watchlist</h2>
        <div role="status" className="py-4 text-muted">
          Loading watchlist…
        </div>
      </section>
    );
  }

  const watchlistWithPrices: WatchlistItemWithPrice[] = itemsToUse.map((item) => {
    const key = formatTickerForYahoo(item.ticker, item.exchange as "NSE" | "BSE");
    const market = prices[key];
    const currentPrice = market?.price ?? 0;
    const currency = market?.currency ?? "INR";
    const belowTarget = Boolean(
      item.buy_price && item.buy_price > 0 && currentPrice > item.buy_price,
    );

    return {
      ticker: item.ticker,
      exchange: item.exchange,
      currency,
      buy_price: item.buy_price,
      currentPrice,
      belowTarget,
    };
  });

  if (watchlistWithPrices.length === 0) {
    return (
      <section id="watchlist" aria-labelledby="watchlist-title" className="scroll-mt-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 id="watchlist-title" className="text-2xl font-semibold">Watchlist</h2>
          <AddToWatchlistButton />
        </div>
        <p className="text-muted">No stocks in watchlist yet. Add your first stock.</p>
      </section>
    );
  }

  const handleEdit = (item: {
    id: string;
    ticker: string;
    exchange: string;
    buy_price: number | null;
  }) => {
    setEditingItem(item);
    setEditOpen(true);
  };

  const handleSave = async (id: string, buy_price: number | null) => {
    await updateWatchlistItem(id, buy_price);
    setEditOpen(false);
    setEditingItem(null);
  };

  return (
    <section id="watchlist" aria-labelledby="watchlist-title" className="scroll-mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="watchlist-title" className="text-2xl font-semibold">Watchlist</h2>
          <p className="text-muted">Stocks you plan to buy</p>
        </div>
        <AddToWatchlistButton />
      </div>
      {error && (
        <p role="alert" className="mb-4 text-loss">{error}</p>
      )}
      <div role="region" aria-label="Watchlist table" tabIndex={0} className="relative overflow-x-auto">
        <table aria-labelledby="watchlist-title" className="w-full border-collapse whitespace-nowrap text-left tabular-nums">
          <thead>
            <tr className="border-b border-foreground">
              <th scope="col" className="sticky left-0 bg-background py-2 pr-3 text-sm font-medium text-muted">
                Stock
              </th>
              <th scope="col" className="px-3 py-2 text-sm font-medium text-muted text-right">
                Exchange
              </th>
              <th scope="col" className="px-3 py-2 text-sm font-medium text-muted text-right">
                Price
              </th>
              <th scope="col" className="px-3 py-2 text-sm font-medium text-muted text-right">
                Target buy price
              </th>
              <th scope="col" className="px-3 py-2 text-sm font-medium text-muted">
                Status
              </th>
              <th scope="col" className="px-3 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {watchlistWithPrices.map((item) => {
              const dbItem = itemsToUse.find(
                (i) => i.ticker === item.ticker && i.exchange === item.exchange
              );
              return (
                <tr
                  key={`${item.ticker}.${item.exchange}`}
                  className={item.belowTarget ? "bg-[#fbeaec]" : "bg-background"}
                >
                  <th scope="row" className="sticky left-0 bg-inherit py-1.5 pr-3 font-semibold">
                    {item.ticker}
                  </th>
                  <td className="px-3 py-1.5 text-right">
                    {item.exchange}
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {item.currentPrice ? formatINR(item.currentPrice) : "—"}
                    {item.currentPrice && item.currency !== "INR" ? ` ${item.currency}` : null}
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {item.buy_price ? formatINR(item.buy_price) : "—"}
                  </td>
                  <td className="px-3 py-1.5 text-muted">
                    {!item.buy_price || !item.currentPrice
                      ? "—"
                      : item.belowTarget
                        ? "Above target"
                        : "At or below target"}
                  </td>
                  <td className="py-1.5 text-right">
                    <button
                      onClick={() => handleEdit(dbItem!)}
                      aria-label={`Edit target price for ${item.ticker}`}
                      className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg px-3 font-medium text-action underline hover:bg-surface sm:min-h-9"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {editingItem && (
        <EditWatchlistModal
          key={editingItem.id}
          open={editOpen}
          item={editingItem}
          onClose={() => {
            setEditOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSave}
          loading={wlLoading}
        />
      )}
    </section>
  );
};
