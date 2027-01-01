"use client";

import { useState, useCallback } from "react";
import type { Transaction } from "@/lib/ledger";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/transactions");
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const json = await res.json();
      setTransactions(json.transactions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Kept apart from `loading` so that saving does not replace the page with a loading state.
  const addTransaction = useCallback(
    async (tx: Omit<Transaction, "id" | "created_at">) => {
      setSaving(true);
      try {
        const res = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tx),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) throw new Error(json?.error ?? "Failed to add transaction");
        setTransactions((prev) => [json.transaction, ...prev]);
        return json.transaction;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  return {
    transactions,
    loading,
    saving,
    error,
    fetchTransactions,
    addTransaction,
  };
}

