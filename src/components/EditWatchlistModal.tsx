"use client";

import React, { useState } from "react";
import { Modal } from "./Modal";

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
    <Modal title="Edit target price" onClose={onClose}>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-sm text-loss">{formError}</p>
          )}

          <div>
            <p className="mb-1 text-sm font-medium">
              Stock
            </p>
            <p className="text-sm font-mono text-foreground">
              {item.ticker} ({item.exchange})
            </p>
          </div>

          <div>
            <label htmlFor="edit-target" className="mb-1 block text-sm font-medium">
              Target Buy Price (₹)
            </label>
            <p className="mb-1 text-sm text-muted">
              Leave empty to clear the target price
            </p>
            <input
              id="edit-target"
              name="edit-target"
              type="number"
              step="0.01"
              className="field"
              placeholder="0.00"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex-1"
            >
              {loading ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
    </Modal>
  );
};
