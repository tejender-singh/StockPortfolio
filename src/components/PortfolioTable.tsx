"use client";

import React from "react";
import { useSelector } from "react-redux";
import { formatINR } from "@/utils/formatters";
import { formatTickerForYahoo } from "@/utils/tickers";
import { AddTransactionButton } from "./AddTransactionButton";
import type { RootState } from "@/store";

interface PortfolioTableProps {
  positions: {
    ticker: string;
    exchange: string;
    shares: number;
    avgCost: number;
    totalCost: number;
  }[];
}

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  positions,
}) => {
  const prices = useSelector((state: RootState) => state.prices.prices);

  if (positions.length === 0) {
    return (
      <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-4">Portfolio</h3>
        <p className="text-sm text-foreground/50">
          No positions yet. Add your first transaction to get started.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Portfolio</h3>
        </div>
        <AddTransactionButton />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-foreground/10">
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider">
                Stock
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Exchange
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider">
                Shares
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Avg Cost
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Current Price
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Total Value
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Total P&L
              </th>
              <th className="pb-3 text-xs font-semibold text-foreground/50 uppercase tracking-wider text-right">
                Today P&L
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/10">
            {positions.map((pos) => {
              const key = formatTickerForYahoo(pos.ticker, pos.exchange as 'NSE' | 'BSE');
              const market = prices[key];
              const currentPrice = market?.price ?? 0;
              const previousClose = market?.previousClose ?? currentPrice;
              const currency = market?.currency ?? "INR";

              const totalValue = pos.shares * currentPrice;
              const totalPnLPercent =
                pos.avgCost > 0
                  ? ((currentPrice - pos.avgCost) / pos.avgCost) * 100
                  : 0;
              const todayPnLPercent =
                previousClose > 0
                  ? ((currentPrice - previousClose) / previousClose) * 100
                  : 0;

              return (
                <tr
                  key={key}
                  className="hover:bg-foreground/3 transition-colors"
                >
                  <td className="py-3 text-sm font-medium text-foreground">
                    {pos.ticker}
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {pos.exchange}
                  </td>
                  <td className="py-3 text-sm text-foreground/70">
                    {pos.shares}
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {formatINR(pos.avgCost)} {currency}
                  </td>
                  <td className="py-3 text-sm text-right text-foreground/70">
                    {formatINR(currentPrice)} {currency}
                  </td>
                  <td className="py-3 text-sm text-right font-semibold text-foreground">
                    {formatINR(totalValue)} {currency}
                  </td>
                  <td className={`py-3 text-sm text-right font-semibold ${totalPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
                    {totalPnLPercent >= 0 ? "+" : ""}{totalPnLPercent.toFixed(2)}%
                  </td>
                  <td className={`py-3 text-sm text-right font-semibold ${todayPnLPercent >= 0 ? "text-profit" : "text-loss"}`}>
                    {todayPnLPercent >= 0 ? "+" : ""}{todayPnLPercent.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
