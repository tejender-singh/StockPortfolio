import Link from 'next/link';
import React from 'react';

export const PositionsSection: React.FC = () => (
  <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-semibold text-foreground">Positions</h2>
      <p className="text-sm text-foreground/50">
        Add your buy/sell transactions to see holdings, avg cost, and unrealized P&L.
      </p>
    </div>
    <Link
      href="/positions"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-foreground/20 bg-action px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-action/90"
    >
      Manage positions
    </Link>
  </section>
);
