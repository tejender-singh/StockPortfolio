import React from 'react';

const TICKERS = ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'RELIANCE.BO'];

export const Watchlist: React.FC = () => (
  <section className="rounded-xl border border-foreground/20 bg-background p-6 shadow-sm">
    <h3 className="text-sm font-semibold text-foreground mb-4">Watchlist</h3>
    <p className="text-sm text-foreground/50">
      Sample Indian tickers:{' '}
      {TICKERS.map((ticker) => (
        <span key={ticker} className="font-mono text-foreground/40 mx-1">
          {ticker}
        </span>
      ))}
    </p>
  </section>
);
