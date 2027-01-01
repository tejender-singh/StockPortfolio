import React from "react";
import { formatINR, formatPnL } from "@/utils/formatters";
import type { LedgerEntry } from "@/lib/ledger";

// Dates are stored as plain YYYY-MM-DD, so format in UTC to avoid shifting a day.
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const quantityFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 8 });

const headings = ["Date", "Type", "Quantity", "Price / share", "Total cost", "P&L"];

interface TransactionRowsProps {
  id: string;
  ticker: string;
  entries: LedgerEntry[];
  currentPrice?: number;
}

function pnlFor(entry: LedgerEntry, currentPrice?: number) {
  const { tx, remaining, cost, realisedPnL, unmatched } = entry;
  if (tx.type === "SELL") {
    // Nothing matched means there is no cost to compare the sale against.
    return unmatched >= Number(tx.quantity) ? null : { value: realisedPnL, cost };
  }
  if (remaining === 0 || !currentPrice) return null;
  const openCost = remaining * Number(tx.price);
  return { value: remaining * currentPrice - openCost, cost: openCost };
}

function quantityNote({ tx, remaining, unmatched }: LedgerEntry) {
  if (tx.type === "SELL") {
    return unmatched > 0 ? `${quantityFormat.format(unmatched)} not held` : null;
  }
  if (remaining === 0) return "Sold";
  return remaining < Number(tx.quantity) ? `${quantityFormat.format(remaining)} left` : null;
}

export const TransactionRows: React.FC<TransactionRowsProps> = ({
  id,
  ticker,
  entries,
  currentPrice,
}) => (
  <div id={id} className="overflow-x-auto border-l-2 border-foreground/15 pl-4">
    <table className="w-full border-collapse whitespace-nowrap text-left tabular-nums">
      <caption className="sr-only">Transactions for {ticker}</caption>
      <thead>
        <tr>
          {headings.map((heading, i) => (
            <th
              key={heading}
              scope="col"
              className={`py-2 pr-4 text-xs font-semibold uppercase tracking-wider text-foreground/50 ${i > 1 ? "text-right" : ""}`}
            >
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-foreground/10">
        {entries.map((entry) => {
          const { tx, cost } = entry;
          const pnl = pnlFor(entry, currentPrice);
          const note = quantityNote(entry);
          const noCost = tx.type === "SELL" && pnl === null;
          return (
            <tr key={tx.id} className="text-sm text-foreground/70">
              <td className="py-2 pr-4">{dateFormat.format(new Date(tx.date))}</td>
              <td className="py-2 pr-4">{tx.type === "BUY" ? "Buy" : "Sell"}</td>
              <td className="py-2 pr-4 text-right">
                {quantityFormat.format(Number(tx.quantity))}
                {note && <span className="text-foreground/50"> ({note})</span>}
              </td>
              <td className="py-2 pr-4 text-right">{formatINR(Number(tx.price))}</td>
              <td className="py-2 pr-4 text-right">{noCost ? "—" : formatINR(cost)}</td>
              <td
                className={`py-2 pr-4 text-right font-semibold ${pnl ? (pnl.value >= 0 ? "text-profit" : "text-loss") : ""}`}
              >
                {pnl ? formatPnL(pnl.value, pnl.cost) : "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
