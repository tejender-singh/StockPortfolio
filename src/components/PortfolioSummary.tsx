"use client";

import React from "react";
import { formatINR } from "@/utils/formatters";

interface PortfolioSummaryProps {
  totalValue: number;
  /** Cost of every share still held. */
  totalCost: number;
  /** Cost of the held shares that have a current price. */
  pricedCost: number;
  realisedPnL: number;
  /** Stocks held but without a current price. */
  unpriced: string[];
  holdingCount: number;
  /** Prices are still being fetched. */
  pending: boolean;
  /** When the oldest price shown was fetched. */
  pricedAt?: number;
  /** The refresh control. */
  action: React.ReactNode;
}

const timeFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

const tone = (value: number) => (value >= 0 ? "text-profit" : "text-loss");
const signed = (value: number) => `${value >= 0 ? "+" : "−"}${formatINR(Math.abs(value))}`;

export const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
  totalValue,
  totalCost,
  pricedCost,
  realisedPnL,
  unpriced,
  holdingCount,
  pending,
  pricedAt,
  action,
}) => {
  const unrealisedPnL = totalValue - pricedCost;
  const percent = pricedCost > 0 ? (unrealisedPnL / pricedCost) * 100 : 0;
  const noPrices = totalCost > 0 && pricedCost === 0;

  const figures = [
    {
      label: "Unrealised P&L",
      value: noPrices ? "—" : signed(unrealisedPnL),
      note: noPrices ? "" : `${percent >= 0 ? "+" : "−"}${Math.abs(percent).toFixed(2)}%`,
      className: noPrices ? "" : tone(unrealisedPnL),
    },
    { label: "Total cost", value: formatINR(totalCost), note: "", className: "" },
    { label: "Realised P&L", value: signed(realisedPnL), note: "", className: tone(realisedPnL) },
  ];

  return (
    <section id="summary" aria-labelledby="summary-title" className="scroll-mt-4 rounded-2xl bg-surface p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="summary-title" className="text-xl font-semibold">Summary</h2>
        {action}
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-12 gap-y-6 tabular-nums">
        <dl>
          <dt className="text-base text-muted">Total value</dt>
          <dd className="break-words text-4xl font-semibold tracking-tight sm:text-5xl">
            {noPrices ? "—" : formatINR(totalValue)}
          </dd>
        </dl>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {figures.map((figure) => (
            <div key={figure.label}>
              <dt className="text-base text-muted">{figure.label}</dt>
              <dd className={`whitespace-nowrap text-2xl font-semibold ${figure.className}`}>
                {figure.value}
                {figure.note && <span className="block text-base font-medium">{figure.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-6 text-base text-muted" aria-live="polite">
        {pending ? (
          <p>Fetching prices…</p>
        ) : unpriced.length > 0 ? (
          <details>
            <summary className="min-h-11 cursor-pointer content-center text-foreground">
              No price for {unpriced.length} of {holdingCount} stocks
            </summary>
            <p>Total value and unrealised P&amp;L leave these out.</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1" translate="no">
              {unpriced.map((ticker) => (
                <li key={ticker}>{ticker}</li>
              ))}
            </ul>
          </details>
        ) : pricedAt ? (
          <p>Prices fetched {timeFormat.format(pricedAt)}</p>
        ) : null}
      </div>
    </section>
  );
};
