import { useState, useCallback } from "react";

export interface WatchlistItem {
  id: string;
  ticker: string;
  exchange: string;
  buy_price: number | null;
  created_at: string;
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/watchlist");
      if (!res.ok) throw new Error("Failed to fetch watchlist");
      const json = await res.json();
      setItems(json.watchlist ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const addToWatchlist = useCallback(
    async (item: {
      ticker: string;
      exchange: string;
      buy_price: number | null;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error("Failed to add to watchlist");
        const json = await res.json();
        setItems((prev) => [json.watchlistItem, ...prev]);
        return json.watchlistItem;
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
    items,
    loading,
    error,
    fetchWatchlist,
    addToWatchlist,
  };
}
