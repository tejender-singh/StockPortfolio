export type Exchange = 'NSE' | 'BSE';

export function getExchangeFromTicker(ticker: string): Exchange {
  return ticker.endsWith('.NS') ? 'NSE' : 'BSE';
}

export function isNseTicker(ticker: string): boolean {
  return ticker.endsWith('.NS');
}

export function isBseTicker(ticker: string): boolean {
  return ticker.endsWith('.BO');
}
