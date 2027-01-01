"use client";

import React, { useState } from "react";

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (tx: {
    ticker: string;
    exchange: string;
    type: "BUY" | "SELL";
    quantity: number;
    price: number;
    date: string;
  }) => Promise<void>;
  loading: boolean;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  onClose,
  onSubmit,
  loading,
}) => {
  const [ticker, setTicker] = useState("");
  const [exchange, setExchange] = useState("NSE");
  const [type, setType] = useState<"BUY" | "SELL">("BUY");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("");
  const [formError, setFormError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!ticker || !quantity || !price || !date) {
      setFormError("All fields are required");
      return;
    }

    const qty = Number(quantity);
    const px = Number(price);
    if (!qty || qty <= 0 || !px || px <= 0) {
      setFormError("Quantity and price must be greater than 0");
      return;
    }

    try {
      await onSubmit({
        ticker: ticker.toUpperCase(),
        exchange,
        type,
        quantity: qty,
        price: px,
        date,
      });
      setTicker("");
      setQuantity("");
      setPrice("");
      setDate("");
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save transaction. Try again.");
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
          <h2 className="text-lg font-bold text-foreground">Add Transaction</h2>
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
            <p className="text-sm text-loss" role="alert">{formError}</p>
          )}

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Stock Symbol
            </label>
            <input
              type="text"
              className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
              placeholder="e.g. RELIANCE"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Exchange
            </label>
            <select
              className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
              value={exchange}
              onChange={(e) => setExchange(e.target.value as "NSE" | "BSE")}
            >
              <option value="NSE">NSE</option>
              <option value="BSE">BSE</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Type
            </label>
            <select
              className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
              value={type}
              onChange={(e) => setType(e.target.value as "BUY" | "SELL")}
            >
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground/70 mb-1">
                Quantity
              </label>
              <input
                type="number"
                className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground/70 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                step="0.01"
                className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">
              Date
            </label>
            <input
              type="date"
              className="w-full rounded border border-foreground/20 bg-background px-3 py-2 text-foreground focus:border-action focus:ring-1 focus:ring-action outline-none"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-action px-4 py-2 text-white font-medium shadow-sm hover:bg-action/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? "Saving..." : "Save Transaction"}
          </button>
        </form>
      </div>
    </div>
  );
};
