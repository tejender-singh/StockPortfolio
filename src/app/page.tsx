import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      <header className="border-b border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-zinc-900">Stock Portfolio</h1>
          <p className="text-sm text-zinc-500">Personal dashboard — NSE & BSE</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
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

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 mb-4">Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-zinc-100 bg-zinc-50">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Total value</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900">₹0.00</p>
            </div>
            <div className="p-4 rounded-lg border border-zinc-100 bg-zinc-50">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Total cost</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900">₹0.00</p>
            </div>
            <div className="p-4 rounded-lg border border-zinc-100 bg-zinc-50">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Unrealized P&L</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900">₹0.00 (0.00%)</p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 mb-4">Watchlist</h3>
          <p className="text-sm text-zinc-500">
            Sample Indian tickers: <span className="font-mono text-zinc-400">RELIANCE.NS</span>,
            <span className="font-mono text-zinc-400">TCS.NS</span>,
            <span className="font-mono text-zinc-400">HDFCBANK.NS</span>,
            <span className="font-mono text-zinc-400">INFY.NS</span>,
            <span className="font-mono text-zinc-400">RELIANCE.BO</span>
          </p>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4 text-xs text-zinc-400">
          Stock Portfolio — personal dashboard. Not financial advice.
        </div>
      </footer>
    </div>
  );
}
