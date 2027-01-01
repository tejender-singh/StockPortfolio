"use client";

import React, { useState } from "react";

interface EditWatchlistModalProps {
  open: boolean;
  item?: {
    id: string;
    ticker: string;
    exchange: string;
    buy_price: number | null;
  };
  onClose: () => void;
  onSave: (id: string, buy_price: number | null) => Promise<void>;
  loading: boolean;
}

export const EditWatchlistModal: React.FC<EditWatchlistModalProps> = ({
  open,
  item,
  onClose,
  onSave,
  loading,
}) => {
  const [buyPrice, setBuyPrice] = useState(item?.buy_price ?? "");
  const [formError, setFormError] = useState("");

  if (!open || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const buyPriceNum = buyPrice === "" ? null : Number(buyPrice);
    if (buyPrice !== "" && (!buyPriceNum || buyPriceNum <= 0)) {
      setFormError("Buy price must be greater than 0");
      return;
    }

    try {
      await onSave(item.id, buyPriceNum);
      onClose();
    } catch {
      setFormError("Failed to update buy price. Try again.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative bg-background rounded-xl border border-foreground/20 p-6 shadow-lg w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-300 backdrop-blur-none">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Edit Buy Price</h2>
          <button
            onClick={onClose}
            className="text-foreground/40 hover:text-foreground transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-sm text-loss">{formError}</p>
          )}

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Stock
            </label>
            <p className="text-sm font-mono text-foreground">
              {item.ticker} ({item.exchange})
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Target Buy Price (₹)
            </label>
            <p className="text-xs text-foreground/40 mb-1">
              Leave empty to clear the target price
            </p>
            <input
              type="number"
              step="0.01"
              className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
              placeholder="0.00"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md border border-foreground/20 bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-md bg-action px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-action/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
