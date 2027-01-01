import React from 'react';

const TICKERS = ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'RELIANCE.BO'];

export const Watchlist: React.FC = () => (
  <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
    <h3 className="text-sm font-semibold text-zinc-900 mb-4">Watchlist</h3>
    <p className="text-sm text-zinc-500">
      Sample Indian tickers:{' '}
      {TICKERS.map((ticker) => (
        <span key={ticker} className="font-mono text-zinc-400 mx-1">
          {ticker}
        </span>
      ))}
    </p>
  </section>
);
