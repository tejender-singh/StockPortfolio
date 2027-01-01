import React from 'react';
import { formatINR } from '@/utils/formatters';
import { StatCard } from './StatCard';

export const PortfolioSummary: React.FC = () => (
  <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
    <h3 className="text-sm font-semibold text-foreground mb-4">Summary</h3>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard label="Total value" value={formatINR(0)} />
      <StatCard label="Total cost" value={formatINR(0)} />
      <StatCard label="Unrealized P&L" value="₹0.00 (0.00%)" />
    </div>
  </section>
);
