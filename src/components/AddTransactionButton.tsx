"use client";

import React, { useState } from "react";
import { TransactionModal } from "./TransactionModal";
import type { Transaction } from "@/lib/ledger";

export type NewTransaction = Omit<Transaction, "id" | "created_at">;

export interface AddTransactionButtonProps {
  onAdd: (tx: NewTransaction) => Promise<void>;
  saving: boolean;
}

export const AddTransactionButton: React.FC<AddTransactionButtonProps> = ({ onAdd, saving }) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (tx: NewTransaction) => {
    await onAdd(tx);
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
        loading={saving}
      />
    </div>
  );
};
