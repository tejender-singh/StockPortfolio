import React from 'react';

export const Header: React.FC = () => (
  <header className="border-b border-foreground/20 bg-background">
    <div className="max-w-6xl mx-auto px-4 py-4">
      <h1 className="text-2xl font-bold text-foreground">Stock Portfolio</h1>
      <p className="text-sm text-foreground/50">Personal dashboard — NSE & BSE</p>
    </div>
  </header>
);
