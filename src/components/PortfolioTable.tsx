"use client";

import React from "react";
import { useSelector } from "react-redux";
import { formatINR } from "@/utils/formatters";
import { formatTickerForYahoo } from "@/utils/tickers";
import { useUrlToggles } from "@/hooks/useUrlToggles";
import { useUrlSort } from "@/hooks/useUrlSort";
import { sortRows, type SortDirection } from "@/lib/sort";
import type { StockLedger } from "@/lib/ledger";
import { AddTransactionButton, type AddTransactionButtonProps } from "./AddTransactionButton";
import { ClosedPositions } from "./ClosedPositions";
import { ExpandButton } from "./ExpandButton";
import { SortableHeader } from "./SortableHeader";
import { TransactionRows } from "./TransactionRows";
import type { RootState } from "@/store";

type ColumnId =
  | "stock"
  | "exchange"
  | "shares"
  | "avgCost"
  | "price"
  | "value"
  | "totalPnl"
  | "todayPnl";

// Text starts A to Z; numbers start with the largest.
const columns: {
  id: ColumnId;
  label: string;
  first: SortDirection;
  alignRight?: boolean;
  className?: string;
}[] = [
  { id: "stock", label: "Stock", first: "asc" },
  { id: "exchange", label: "Exchange", first: "asc", alignRight: true },
  { id: "shares", label: "Shares", first: "desc", className: "pl-6" },
  { id: "avgCost", label: "Avg Cost", first: "desc", alignRight: true },
  { id: "price", label: "Current Price", first: "desc", alignRight: true },
  { id: "value", label: "Total Value", first: "desc", alignRight: true },
  { id: "totalPnl", label: "Total P&L", first: "desc", alignRight: true },
  { id: "todayPnl", label: "Today P&L", first: "desc", alignRight: true },
];
const columnIds = columns.map((c) => c.id);

interface PortfolioTableProps extends AddTransactionButtonProps {
  positions: StockLedger[];
  closed: StockLedger[];
}

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  positions,
  closed,
  onAdd,
  saving,
}) => {
  const prices = useSelector((state: RootState) => state.prices.prices);
  const rows = useUrlToggles("open");
  const { sort, toggleSort } = useUrlSort(columnIds);

  const tableRows = positions.map((pos) => {
    const key = formatTickerForYahoo(pos.ticker, pos.exchange as "NSE" | "BSE");
    const market = prices[key];
    const currentPrice = market?.price || undefined;
    const previousClose = market?.previousClose || currentPrice;

    return {
      pos,
      key,
      currentPrice,
      currency: market?.currency ?? "INR",
      value: currentPrice ? pos.shares * currentPrice : undefined,
      totalPnLPercent:
        currentPrice && pos.avgCost > 0
          ? ((currentPrice - pos.avgCost) / pos.avgCost) * 100
          : undefined,
      todayPnLPercent:
        currentPrice && previousClose
          ? ((currentPrice - previousClose) / previousClose) * 100
          : undefined,
    };
  });

  const sortValue: Record<ColumnId, (row: (typeof tableRows)[number]) => string | number | undefined> = {
    stock: (r) => r.pos.ticker,
    exchange: (r) => r.pos.exchange,
    shares: (r) => r.pos.shares,
    avgCost: (r) => r.pos.avgCost,
    price: (r) => r.currentPrice,
    value: (r) => r.value,
    totalPnl: (r) => r.totalPnLPercent,
    todayPnl: (r) => r.todayPnLPercent,
  };
  const sortedRows = sort
    ? sortRows(tableRows, sortValue[sort.column], sort.direction)
    : tableRows;

  if (positions.length === 0) {
    return (
      <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-4">Portfolio</h3>
        <p className="text-sm text-foreground/50 mb-4">
          {closed.length > 0
            ? "No open positions."
            : "No positions yet. Add your first transaction to get started."}
        </p>
        <AddTransactionButton onAdd={onAdd} saving={saving} />
        {closed.length > 0 && <ClosedPositions closed={closed} />}
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Portfolio</h3>
        </div>
        <AddTransactionButton onAdd={onAdd} saving={saving} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-foreground/10">
              {columns.map(({ id, first, ...column }) => (
                <SortableHeader
                  key={id}
                  {...column}
                  direction={sort?.column === id ? sort.direction : undefined}
                  onSort={() => toggleSort(id, first)}
                />
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/10">
            {sortedRows.map((row) => {
              const { pos, key, currentPrice, currency, value, totalPnLPercent, todayPnLPercent } = row;
              const open = rows.isOpen(key);

              return (
                <React.Fragment key={key}>
                <tr className="hover:bg-foreground/3 transition-colors">
                  <td className="py-3 text-sm font-medium text-foreground">
                    <div className="flex items-center gap-1">
                      <ExpandButton
                        open={open}
                        onClick={() => rows.toggle(key)}
                        label={`${open ? "Hide" : "Show"} ${pos.ticker} transactions`}
                        controls={`tx-${key}`}
                      />
                      <span>{pos.ticker}</span>
                      {pos.unmatched > 0 && (
                        <span className="whitespace-nowrap text-xs text-loss">⚠ Sold more than held</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {pos.exchange}
                  </td>
                  <td className="py-3 pl-6 text-sm text-foreground/70">
                    {pos.shares}
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {formatINR(pos.avgCost)} {currency}
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {currentPrice ? `${formatINR(currentPrice)} ${currency}` : "—"}
                  </td>
                  <td className="py-3 text-sm text-right font-semibold text-foreground">
                    {value === undefined ? "—" : `${formatINR(value)} ${currency}`}
                  </td>
                  <td className={`py-3 text-sm text-right font-semibold ${totalPnLPercent === undefined ? "text-foreground/50" : totalPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
                    {totalPnLPercent === undefined ? "—" : `${totalPnLPercent >= 0 ? "+" : ""}${totalPnLPercent.toFixed(2)}%`}
                  </td>
                  <td className={`py-3 text-sm text-right font-semibold ${todayPnLPercent === undefined ? "text-foreground/50" : todayPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
                    {todayPnLPercent === undefined ? "—" : `${todayPnLPercent >= 0 ? "+" : ""}${todayPnLPercent.toFixed(2)}%`}
                  </td>
                </tr>
                {open && (
                  <tr>
                    <td colSpan={8} className="pb-3 pl-4">
                      <TransactionRows
                        id={`tx-${key}`}
                        ticker={pos.ticker}
                        entries={pos.entries}
                        currentPrice={currentPrice}
                      />
                    </td>
                  </tr>
                )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {closed.length > 0 && <ClosedPositions closed={closed} />}
    </section>
  );
};
