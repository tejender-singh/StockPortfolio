import { describe, expect, it } from "vitest";
import { buildLedgers, oversells, type Transaction } from "./ledger";

let seq = 0;
function tx(
  type: "BUY" | "SELL",
  quantity: number,
  price: number,
  date: string,
  ticker = "TCS",
): Transaction {
  seq += 1;
  return {
    id: String(seq),
    ticker,
    exchange: "NSE",
    type,
    quantity,
    price,
    date,
    created_at: `2026-01-01T00:00:${String(seq).padStart(2, "0")}Z`,
  };
}

describe("buildLedgers", () => {
  it("sells the oldest shares first and leaves the rest open", () => {
    const [ledger] = buildLedgers([
      tx("BUY", 10, 100, "2026-01-01"),
      tx("BUY", 10, 200, "2026-02-01"),
      tx("SELL", 14, 300, "2026-03-01"),
    ]);

    expect(ledger.shares).toBe(6);
    expect(ledger.totalCost).toBe(1200);
    expect(ledger.avgCost).toBe(200);
    expect(ledger.realisedPnL).toBe(14 * 300 - (10 * 100 + 4 * 200));
    expect(ledger.entries.map((e) => e.remaining)).toEqual([0, 6, 0]);
    expect(ledger.entries[0].cost).toBe(1800);
  });

  it("keeps average cost unchanged by the price a sale was made at", () => {
    const [ledger] = buildLedgers([
      tx("BUY", 10, 100, "2026-01-01"),
      tx("SELL", 5, 500, "2026-02-01"),
    ]);

    expect(ledger.avgCost).toBe(100);
    expect(ledger.realisedPnL).toBe(2000);
  });

  it("counts a buy before a sell on the same date, whatever the entry order", () => {
    const sell = tx("SELL", 5, 120, "2026-01-01");
    const buy = tx("BUY", 5, 100, "2026-01-01");
    const [ledger] = buildLedgers([sell, buy]);

    expect(ledger.unmatched).toBe(0);
    expect(ledger.shares).toBe(0);
    expect(ledger.realisedPnL).toBe(100);
  });

  it("flags shares sold beyond those held and ignores them in P&L", () => {
    const [ledger] = buildLedgers([
      tx("BUY", 5, 100, "2026-01-01"),
      tx("SELL", 8, 150, "2026-02-01"),
    ]);

    expect(ledger.unmatched).toBe(3);
    expect(ledger.shares).toBe(0);
    expect(ledger.realisedPnL).toBe(250);
  });

  it("does not match a sale to shares bought later", () => {
    const [ledger] = buildLedgers([
      tx("SELL", 5, 150, "2026-01-01"),
      tx("BUY", 5, 100, "2026-02-01"),
    ]);

    expect(ledger.unmatched).toBe(5);
    expect(ledger.shares).toBe(5);
    expect(ledger.realisedPnL).toBe(0);
  });

  it("handles fractional quantities without leftovers", () => {
    const [ledger] = buildLedgers([
      tx("BUY", 0.1, 100, "2026-01-01"),
      tx("BUY", 0.2, 100, "2026-01-02"),
      tx("SELL", 0.3, 100, "2026-01-03"),
    ]);

    expect(ledger.shares).toBe(0);
    expect(ledger.unmatched).toBe(0);
  });

  it("keeps stocks separate", () => {
    const ledgers = buildLedgers([
      tx("BUY", 1, 100, "2026-01-01", "TCS"),
      tx("BUY", 1, 900, "2026-01-01", "INFY"),
    ]);

    expect(ledgers.map((l) => l.ticker)).toEqual(["INFY", "TCS"]);
  });
});

describe("oversells", () => {
  const held = [tx("BUY", 10, 100, "2026-02-01")];

  it("allows selling up to the shares held", () => {
    expect(oversells(held, tx("SELL", 10, 100, "2026-03-01"))).toBe(false);
  });

  it("rejects more than held, or a date before the purchase", () => {
    expect(oversells(held, tx("SELL", 11, 100, "2026-03-01"))).toBe(true);
    expect(oversells(held, tx("SELL", 1, 100, "2026-01-01"))).toBe(true);
    expect(oversells([], tx("SELL", 1, 100, "2026-01-01"))).toBe(true);
  });

  it("rejects a backdated sale that would leave a later sale short", () => {
    const history = [...held, tx("SELL", 10, 100, "2026-04-01")];
    expect(oversells(history, tx("SELL", 1, 100, "2026-03-01"))).toBe(true);
  });
});
