import React from "react";
import { RefreshPricesButton } from "./RefreshPricesButton";

interface PositionsSectionProps {
  tickers: string[];
}

export const PositionsSection: React.FC<PositionsSectionProps> = ({
  tickers,
}) => (
  <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-semibold text-foreground">Positions</h2>
      <p className="text-sm text-foreground/50">
        Track your NSE & BSE holdings, average cost, and profit/loss.
      </p>
    </div>
    <RefreshPricesButton tickers={tickers} />
  </section>
);
