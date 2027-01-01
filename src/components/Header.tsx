import React from 'react';

export const Header: React.FC = () => (
  <header className="border-b border-zinc-200 bg-white">
    <div className="max-w-6xl mx-auto px-4 py-4">
      <h1 className="text-2xl font-bold text-zinc-900">Stock Portfolio</h1>
      <p className="text-sm text-zinc-500">Personal dashboard — NSE & BSE</p>
    </div>
  </header>
);
