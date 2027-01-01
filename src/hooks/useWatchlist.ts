import { useState, useCallback } from "react";

export interface WatchlistItem {
  id: string;
  ticker: string;
  exchange: string;
  currency: string;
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

  const updateWatchlistItem = useCallback(
    async (id: string, buy_price: number | null) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/watchlist/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ buy_price }),
        });
        if (!res.ok) throw new Error("Failed to update watchlist item");
        const json = await res.json();
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, buy_price: json.watchlistItem.buy_price } : item
          )
        );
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

  const deleteWatchlistItem = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/watchlist/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to delete watchlist item");
        setItems((prev) => prev.filter((item) => item.id !== id));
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
    updateWatchlistItem,
    deleteWatchlistItem,
  };
}
