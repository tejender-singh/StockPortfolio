import { useState } from 'react';

export interface PortfolioState {
  totalValue: number;
  totalCost: number;
  unrealizedPnL: number;
  pnlPercent: number;
}

export function usePortfolio(): PortfolioState & {
  setTotalValue: (value: number) => void;
  setTotalCost: (value: number) => void;
} {
  const [totalValue, setTotalValue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);

  const unrealizedPnL = totalValue - totalCost;
  const pnlPercent = totalCost > 0 ? (unrealizedPnL / totalCost) * 100 : 0;

  return {
    totalValue,
    totalCost,
    unrealizedPnL,
    pnlPercent,
    setTotalValue,
    setTotalCost,
  };
}
