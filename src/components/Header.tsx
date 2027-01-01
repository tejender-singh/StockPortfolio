import React from 'react';

const links = [
  ['#summary', 'Summary'],
  ['#portfolio', 'Portfolio'],
  ['#watchlist', 'Watchlist'],
];

export const Header: React.FC = () => (
  <header className="border-b border-line">
    <a
      href="#main"
      className="sr-only rounded bg-background focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:px-3 focus:py-2"
    >
      Skip to content
    </a>
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
      <h1 className="text-lg font-semibold">Stock Portfolio</h1>
      <nav aria-label="Sections">
        <ul className="-mx-3 flex flex-wrap">
          {links.map(([href, label]) => (
            <li key={href}>
              <a
                href={href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-base text-muted hover:bg-surface hover:text-foreground"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </header>
);
