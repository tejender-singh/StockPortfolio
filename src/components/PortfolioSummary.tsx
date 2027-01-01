import React from "react";
import { formatINR } from "@/utils/formatters";
import { StatCard } from "./StatCard";

interface PortfolioSummaryProps {
  totalValue: number;
  totalCost: number;
}

export const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
  totalValue,
  totalCost,
}) => {
  const unrealizedPnL = totalValue - totalCost;
  const pnlPercent = totalCost > 0 ? (unrealizedPnL / totalCost) * 100 : 0;

  return (
    <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Summary</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total value" value={formatINR(totalValue)} />
        <StatCard label="Total cost" value={formatINR(totalCost)} />
        <StatCard
          label="Unrealized P&L"
          value={formatINR(unrealizedPnL)}
          variant={unrealizedPnL >= 0 ? "profit" : "loss"}
        />
        <StatCard
          label="P&L %"
          value={`${pnlPercent >= 0 ? "+" : ""}${pnlPercent.toFixed(2)}%`}
          variant={pnlPercent >= 0 ? "profit" : "loss"}
        />
      </div>
    </section>
  );
};
