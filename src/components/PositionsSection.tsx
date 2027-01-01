import Link from 'next/link';
import React from 'react';

export const PositionsSection: React.FC = () => (
  <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-semibold text-zinc-900">Positions</h2>
      <p className="text-sm text-zinc-500">
        Add your buy/sell transactions to see holdings, avg cost, and unrealized P&L.
      </p>
    </div>
    <Link
      href="/positions"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50"
    >
      Manage positions
    </Link>
  </section>
);
