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
        className="btn btn-primary"
      >
        Add to watchlist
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
