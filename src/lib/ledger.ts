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

export interface LedgerEntry {
  tx: Transaction;
  /** Buys: shares from this purchase that are still held. Sells: 0. */
  remaining: number;
  /** Buys: what the whole purchase cost. Sells: original cost of the shares sold. */
  cost: number;
  /** Sells only: profit or loss on the shares matched to a buy. */
  realisedPnL: number;
  /** Sells only: shares sold that were not held on that date. */
  unmatched: number;
}

export interface StockLedger {
  ticker: string;
  exchange: string;
  shares: number;
  avgCost: number;
  /** Cost of the shares still held. */
  totalCost: number;
  realisedPnL: number;
  unmatched: number;
  /** Newest first. */
  entries: LedgerEntry[];
}

// Share quantities can be fractional, so clear floating-point leftovers.
const tidy = (n: number) => Math.round(n * 1e8) / 1e8;

/** Oldest first. On a shared date buys count before sells, then entry order. */
function compareTransactions(a: Transaction, b: Transaction): number {
  return (
    a.date.localeCompare(b.date) ||
    Number(a.type === "SELL") - Number(b.type === "SELL") ||
    (a.created_at ?? "").localeCompare(b.created_at ?? "")
  );
}

/** Matches one stock's sells to its buys, oldest shares first (FIFO). */
function buildStockLedger(transactions: Transaction[]): StockLedger {
  const entries: LedgerEntry[] = [];
  const openLots: LedgerEntry[] = [];

  for (const tx of [...transactions].sort(compareTransactions)) {
    const quantity = Number(tx.quantity);
    const price = Number(tx.price);
    const entry: LedgerEntry = { tx, remaining: 0, cost: 0, realisedPnL: 0, unmatched: 0 };
    entries.push(entry);

    if (tx.type === "BUY") {
      entry.remaining = quantity;
      entry.cost = quantity * price;
      openLots.push(entry);
      continue;
    }

    let toSell = quantity;
    while (toSell > 0 && openLots.length > 0) {
      const lot = openLots[0];
      const taken = Math.min(lot.remaining, toSell);
      entry.cost += taken * Number(lot.tx.price);
      lot.remaining = tidy(lot.remaining - taken);
      toSell = tidy(toSell - taken);
      if (lot.remaining === 0) openLots.shift();
    }
    entry.unmatched = toSell;
    entry.realisedPnL = (quantity - toSell) * price - entry.cost;
  }

  const shares = tidy(openLots.reduce((sum, lot) => sum + lot.remaining, 0));
  const totalCost = openLots.reduce((sum, lot) => sum + lot.remaining * Number(lot.tx.price), 0);

  return {
    ticker: transactions[0].ticker,
    exchange: transactions[0].exchange,
    shares,
    avgCost: shares > 0 ? totalCost / shares : 0,
    totalCost,
    realisedPnL: entries.reduce((sum, e) => sum + e.realisedPnL, 0),
    unmatched: tidy(entries.reduce((sum, e) => sum + e.unmatched, 0)),
    entries: entries.reverse(),
  };
}

/** One ledger per stock and exchange, largest open cost first. */
export function buildLedgers(transactions: Transaction[]): StockLedger[] {
  const byStock = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = JSON.stringify([tx.ticker, tx.exchange]);
    const group = byStock.get(key);
    if (group) group.push(tx);
    else byStock.set(key, [tx]);
  }

  return [...byStock.values()]
    .map(buildStockLedger)
    .sort((a, b) => b.totalCost - a.totalCost || a.ticker.localeCompare(b.ticker));
}

/**
 * Whether adding `sale` would leave more shares sold than held, either on its
 * own date or on a later one. `existing` must be the same stock's transactions.
 */
export function oversells(existing: Transaction[], sale: Transaction): boolean {
  const before = existing.length > 0 ? buildStockLedger(existing).unmatched : 0;
  return buildStockLedger([...existing, sale]).unmatched > before;
}
