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
  { id: "stock", label: "Stock", first: "asc", className: "sticky left-0 z-10 bg-background" },
  { id: "exchange", label: "Exchange", first: "asc", alignRight: true },
  { id: "shares", label: "Shares", first: "desc", alignRight: true },
  { id: "avgCost", label: "Avg cost", first: "desc", alignRight: true },
  { id: "price", label: "Price", first: "desc", alignRight: true },
  { id: "value", label: "Value", first: "desc", alignRight: true },
  { id: "totalPnl", label: "P&L", first: "desc", alignRight: true },
  { id: "todayPnl", label: "Today", first: "desc", alignRight: true },
];
const columnIds = columns.map((c) => c.id);

// The rupee sign already says INR; name only other currencies.
const money = (value: number, currency: string) =>
  currency === "INR" ? formatINR(value) : `${formatINR(value)} ${currency}`;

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

  const heading = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
      <h2 id="portfolio-title" className="text-2xl font-semibold">
        Portfolio
        {" "}
        {positions.length > 0 && (
          <span className="ml-2 text-base font-normal text-muted">{positions.length} stocks</span>
        )}
      </h2>
      <AddTransactionButton onAdd={onAdd} saving={saving} />
    </div>
  );

  if (positions.length === 0) {
    return (
      <section id="portfolio" aria-labelledby="portfolio-title" className="scroll-mt-4">
        {heading}
        <p className="text-muted">
          {closed.length > 0
            ? "No open positions."
            : "No positions yet. Add your first transaction to get started."}
        </p>
        {closed.length > 0 && <ClosedPositions closed={closed} />}
      </section>
    );
  }

  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="scroll-mt-4">
      {heading}
      <div role="region" aria-label="Portfolio table" tabIndex={0} className="relative overflow-x-auto">
        <table aria-labelledby="portfolio-title" className="w-full border-collapse whitespace-nowrap text-left tabular-nums">
          <thead>
            <tr className="border-b border-foreground">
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
          <tbody className="divide-y divide-line">
            {sortedRows.map((row) => {
              const { pos, key, currentPrice, currency, value, totalPnLPercent, todayPnLPercent } = row;
              const open = rows.isOpen(key);

              return (
                <React.Fragment key={key}>
                <tr className="group hover:bg-surface">
                  <th scope="row" className="sticky left-0 bg-background py-1.5 pr-3 font-semibold group-hover:bg-surface">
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
                  </th>
                  <td className="px-3 py-1.5 text-right text-muted">
                    {pos.exchange}
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {pos.shares}
                  </td>
                  <td className="px-3 py-1.5 text-right text-muted">
                    {money(pos.avgCost, currency)}
                  </td>
                  <td className="px-3 py-1.5 text-right text-muted">
                    {currentPrice ? money(currentPrice, currency) : "—"}
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold">
                    {value === undefined ? "—" : money(value, currency)}
                  </td>
                  <td className={`px-3 py-1.5 text-right font-semibold ${totalPnLPercent === undefined ? "text-muted" : totalPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
                    {totalPnLPercent === undefined ? "—" : `${totalPnLPercent >= 0 ? "+" : ""}${totalPnLPercent.toFixed(2)}%`}
                  </td>
                  <td className={`px-3 py-1.5 text-right font-semibold ${todayPnLPercent === undefined ? "text-muted" : todayPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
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
