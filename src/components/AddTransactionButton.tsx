"use client";

import React, { useState } from "react";
import { TransactionModal } from "./TransactionModal";
import { useTransactions } from "@/hooks/useTransactions";

export const AddTransactionButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { addTransaction, loading, error } = useTransactions();

  const handleSubmit = async (tx: {
    ticker: string;
    exchange: string;
    type: "BUY" | "SELL";
    quantity: number;
    price: number;
    date: string;
  }) => {
    await addTransaction(tx);
    setOpen(false);
  };

  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-md border border-foreground/20 bg-action px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-action/90 transition-all"
      >
        + Add Transaction
      </button>
      <TransactionModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        loading={loading}
      />
      {error && (
        <p className="text-sm text-loss mt-2 text-center">
          {error}
        </p>
      )}
    </div>
  );
};
