"use client";

import React, { useState } from "react";
import { Modal } from "./Modal";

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
    <Modal title="Add transaction" onClose={onClose}>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-sm text-loss" role="alert">{formError}</p>
          )}

          <div>
            <label htmlFor="tx-ticker" className="mb-1 block text-sm font-medium">
              Stock Symbol
            </label>
            <input
              id="tx-ticker"
              name="tx-ticker"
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
            <label htmlFor="tx-exchange" className="mb-1 block text-sm font-medium">
              Exchange
            </label>
            <select
              id="tx-exchange"
              name="tx-exchange"
              className="field"
              value={exchange}
              onChange={(e) => setExchange(e.target.value as "NSE" | "BSE")}
            >
              <option value="NSE">NSE</option>
              <option value="BSE">BSE</option>
            </select>
          </div>

          <div>
            <label htmlFor="tx-type" className="mb-1 block text-sm font-medium">
              Type
            </label>
            <select
              id="tx-type"
              name="tx-type"
              className="field"
              value={type}
              onChange={(e) => setType(e.target.value as "BUY" | "SELL")}
            >
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-quantity" className="mb-1 block text-sm font-medium">
                Quantity
              </label>
              <input
                id="tx-quantity"
                name="tx-quantity"
                type="number"
                className="field"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="tx-price" className="mb-1 block text-sm font-medium">
                Price (₹)
              </label>
              <input
                id="tx-price"
                name="tx-price"
                type="number"
                step="0.01"
                className="field"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="tx-date" className="mb-1 block text-sm font-medium">
              Date
            </label>
            <input
              id="tx-date"
              name="tx-date"
              type="date"
              className="field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Saving…" : "Save Transaction"}
          </button>
        </form>
    </Modal>
  );
};
