import React from "react";
import { formatINR } from "@/utils/formatters";
import { StatCard } from "./StatCard";

interface PortfolioSummaryProps {
  totalValue: number;
  /** Cost of every share still held. */
  totalCost: number;
  /** Cost of the held shares that have a current price. */
  pricedCost: number;
  realisedPnL: number;
  /** Stocks held but without a current price. */
  unpriced: string[];
}

const variantFor = (value: number) => (value >= 0 ? "profit" : "loss");

export const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
  totalValue,
  totalCost,
  pricedCost,
  realisedPnL,
  unpriced,
}) => {
  const unrealizedPnL = totalValue - pricedCost;
  const pnlPercent = pricedCost > 0 ? (unrealizedPnL / pricedCost) * 100 : 0;
  const noPrices = totalCost > 0 && pricedCost === 0;

  return (
    <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Summary</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <StatCard label="Total value" value={noPrices ? "—" : formatINR(totalValue)} />
        <StatCard label="Total cost" value={formatINR(totalCost)} />
        <StatCard
          label="Unrealized P&L"
          value={noPrices ? "—" : formatINR(unrealizedPnL)}
          variant={noPrices ? "default" : variantFor(unrealizedPnL)}
        />
        <StatCard
          label="P&L %"
          value={noPrices ? "—" : `${pnlPercent >= 0 ? "+" : ""}${pnlPercent.toFixed(2)}%`}
          variant={noPrices ? "default" : variantFor(pnlPercent)}
        />
        <StatCard
          label="Realised P&L"
          value={formatINR(realisedPnL)}
          variant={variantFor(realisedPnL)}
        />
      </div>
      {unpriced.length > 0 && (
        <p className="mt-3 text-sm text-foreground/70" aria-live="polite">
          No current price for {unpriced.join(", ")}. Total value and unrealised P&L leave{" "}
          {unpriced.length === 1 ? "it" : "them"} out.
        </p>
      )}
    </section>
  );
};
