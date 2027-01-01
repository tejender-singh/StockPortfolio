"use client";

import React, { useState } from "react";
import { WatchlistModal } from "./WatchlistModal";
import { useWatchlist } from "@/hooks/useWatchlist";

export const AddToWatchlistButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { addToWatchlist, loading } = useWatchlist();

  const handleSubmit = async (item: {
    ticker: string;
    exchange: string;
    buy_price: number | null;
  }) => {
    await addToWatchlist(item);
    setOpen(false);
  };

  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-md border border-foreground/20 bg-action px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-action/90 transition-all"
      >
        + Add to Watchlist
      </button>
      <WatchlistModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        loading={loading}
      />
    </div>
  );
};
