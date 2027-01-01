"use client";

import React, { useState } from "react";
import { Modal } from "./Modal";

interface WatchlistModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (item: {
    ticker: string;
    exchange: string;
    buy_price: number | null;
  }) => Promise<void>;
  loading: boolean;
}

export const WatchlistModal: React.FC<WatchlistModalProps> = ({
  open,
  onClose,
  onSubmit,
  loading,
}) => {
  const [ticker, setTicker] = useState("");
  const [exchange, setExchange] = useState("NSE");
  const [buyPrice, setBuyPrice] = useState("");
  const [formError, setFormError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!ticker) {
      setFormError("Stock symbol is required");
      return;
    }

    const buyPriceNum = buyPrice === "" ? null : Number(buyPrice);
    if (buyPrice !== "" && (!buyPriceNum || buyPriceNum <= 0)) {
      setFormError("Buy price must be greater than 0");
      return;
    }

    try {
      await onSubmit({
        ticker: ticker.toUpperCase(),
        exchange,
        buy_price: buyPriceNum,
      });
      setTicker("");
      setBuyPrice("");
      setExchange("NSE");
      onClose();
    } catch {
      setFormError("Failed to add to watchlist. Try again.");
    }
  };

  return (
    <Modal title="Add to watchlist" onClose={onClose}>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-sm text-loss">{formError}</p>
          )}

          <div>
            <label htmlFor="watch-ticker" className="mb-1 block text-sm font-medium">
              Stock Symbol
            </label>
            <input
              id="watch-ticker"
              name="watch-ticker"
              type="text"
              className="field"
              placeholder="e.g. RELIANCE…"
              autoComplete="off"
              spellCheck={false}
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="watch-exchange" className="mb-1 block text-sm font-medium">
              Exchange
            </label>
            <select
              id="watch-exchange"
              name="watch-exchange"
              className="field"
              value={exchange}
              onChange={(e) => setExchange(e.target.value as "NSE" | "BSE")}
            >
              <option value="NSE">NSE</option>
              <option value="BSE">BSE</option>
            </select>
          </div>

          <div>
            <label htmlFor="watch-target" className="mb-1 block text-sm font-medium">
              Target Buy Price (₹) — optional
            </label>
            <p className="mb-1 text-sm text-muted">
              The price at which you plan to buy this stock
            </p>
            <input
              id="watch-target"
              name="watch-target"
              type="number"
              step="0.01"
              className="field"
              placeholder="0.00"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Adding…" : "Add to Watchlist"}
          </button>
        </form>
    </Modal>
  );
};
