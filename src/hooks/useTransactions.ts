"use client";

import { useState, useCallback } from "react";

export interface Transaction {
  id: string;
  ticker: string;
  exchange: string;
  type: "BUY" | "SELL";
  quantity: number;
  price: number;
  date: string;
  created_at: string;
}

export interface Position {
  ticker: string;
  exchange: string;
  shares: number;
  avgCost: number;
  totalCost: number;
  currentPrice: number;
  totalValue: number;
  totalPnLPercent: number;
  todayPnLPercent: number;
}

export interface Holding {
  ticker: string;
  exchange: string;
  shares: number;
  avgCost: number;
  totalCost: number;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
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

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, "id" | "created_at">) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tx),
        });
        if (!res.ok) throw new Error("Failed to add transaction");
        const json = await res.json();
        setTransactions((prev) => [json.transaction, ...prev]);
        return json.transaction;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    addTransaction,
  };
}

export function computePositions(
  transactions: Transaction[],
  currentPrices: Record<string, { price: number; previousClose: number }>
): Position[] {
  const byTicker = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = `${tx.ticker}.${tx.exchange}`;
    if (!byTicker.has(key)) byTicker.set(key, []);
    byTicker.get(key)!.push(tx);
  }

  const positions: Position[] = [];
  for (const [key, txs] of byTicker) {
    const [ticker, exchange] = key.split(".") as [string, string];
    const shares = txs.reduce(
      (acc, tx) => (tx.type === "BUY" ? acc + tx.quantity : acc - tx.quantity),
      0
    );
    if (shares <= 0) continue;

    const totalCost = txs.reduce(
      (acc, tx) => (tx.type === "BUY" ? acc + tx.quantity * tx.price : acc - tx.quantity * tx.price),
      0
    );
    const avgCost = totalCost / shares;

    const market = currentPrices[key];
    const currentPrice = market?.price ?? 0;
    const previousClose = market?.previousClose ?? currentPrice;

    const totalValue = shares * currentPrice;
    const totalPnLPercent = ((currentPrice - avgCost) / avgCost) * 100;
    const todayPnLPercent = ((currentPrice - previousClose) / previousClose) * 100;

    positions.push({
      ticker,
      exchange,
      shares,
      avgCost,
      totalCost,
      currentPrice,
      totalValue,
      totalPnLPercent,
      todayPnLPercent,
    });
  }

  return positions.sort((a, b) => b.totalValue - a.totalValue);
}

export function computeHoldings(
  transactions: Transaction[]
): Holding[] {
  const byTicker = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = `${tx.ticker}.${tx.exchange}`;
    if (!byTicker.has(key)) byTicker.set(key, []);
    byTicker.get(key)!.push(tx);
  }

  const holdings: Holding[] = [];
  for (const [key, txs] of byTicker) {
    const [ticker, exchange] = key.split(".") as [string, string];
    const shares = txs.reduce(
      (acc, tx) => (tx.type === "BUY" ? acc + tx.quantity : acc - tx.quantity),
      0
    );
    if (shares <= 0) continue;

    const totalCost = txs.reduce(
      (acc, tx) => (tx.type === "BUY" ? acc + tx.quantity * tx.price : acc - tx.quantity * tx.price),
      0
    );
    const avgCost = totalCost / shares;

    holdings.push({
      ticker,
      exchange,
      shares,
      avgCost,
      totalCost,
    });
  }

  return holdings.sort((a, b) => b.totalCost - a.totalCost);
}
