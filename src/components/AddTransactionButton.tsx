"use client";

import React, { useState } from "react";
import { TransactionModal } from "./TransactionModal";

export const AddTransactionButton: React.FC = () => {
  const [open, setOpen] = useState(false);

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
        onSubmit={async () => {
          // Hook will handle submission; placeholder kept for standalone use
        }}
        loading={false}
      />
    </div>
  );
};
