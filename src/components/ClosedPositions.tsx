"use client";

import React from "react";
import { formatINR } from "@/utils/formatters";
import { formatTickerForYahoo } from "@/utils/tickers";
import { useUrlToggles } from "@/hooks/useUrlToggles";
import type { StockLedger } from "@/lib/ledger";
import { ExpandButton } from "./ExpandButton";
import { TransactionRows } from "./TransactionRows";

export const ClosedPositions: React.FC<{ closed: StockLedger[] }> = ({ closed }) => {
  const section = useUrlToggles("section");
  const rows = useUrlToggles("open");
  const sectionOpen = section.isOpen("closed");

  return (
    <div className="mt-4 border-t border-foreground/10 pt-4">
      <div className="flex items-center gap-2">
        <ExpandButton
          open={sectionOpen}
          onClick={() => section.toggle("closed")}
          label={`${sectionOpen ? "Hide" : "Show"} closed positions`}
          controls="closed-positions"
        />
        <h4 className="text-sm font-semibold text-foreground">
          Closed positions ({closed.length})
        </h4>
      </div>
      {sectionOpen && (
        <ul id="closed-positions" className="mt-2 divide-y divide-foreground/10">
          {closed.map((stock) => {
            const key = formatTickerForYahoo(stock.ticker, stock.exchange as "NSE" | "BSE");
            const open = rows.isOpen(key);
            return (
              <li key={key} className="py-2">
                <div className="flex flex-wrap items-center gap-x-2 text-sm">
                  <ExpandButton
                    open={open}
                    onClick={() => rows.toggle(key)}
                    label={`${open ? "Hide" : "Show"} ${stock.ticker} transactions`}
                    controls={`tx-${key}`}
                  />
                  <span className="min-w-0 break-words font-medium text-foreground">{stock.ticker}</span>
                  <span className="text-foreground/50">{stock.exchange}</span>
                  {stock.unmatched > 0 && <span className="text-loss">⚠ Sold more than held</span>}
                  <span
                    className={`ml-auto whitespace-nowrap font-semibold tabular-nums ${stock.realisedPnL >= 0 ? "text-profit" : "text-loss"}`}
                  >
                    Realised {stock.realisedPnL >= 0 ? "+" : ""}
                    {formatINR(stock.realisedPnL)}
                  </span>
                </div>
                {open && (
                  <TransactionRows id={`tx-${key}`} ticker={stock.ticker} entries={stock.entries} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
