import React from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { PositionsSection } from './PositionsSection';
import { PortfolioSummary } from './PortfolioSummary';
import { Watchlist } from './Watchlist';

export const Home: React.FC = () => (
  <div className="min-h-screen bg-background font-sans">
    <Header />
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <PositionsSection />
      <PortfolioSummary />
      <Watchlist />
    </main>
    <Footer />
  </div>
);
