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
        className="btn btn-primary"
      >
        Add transaction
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
