export type Exchange = 'NSE' | 'BSE';

export function getYahooSuffix(exchange: Exchange): '.NS' | '.BO' {
  return exchange === 'NSE' ? '.NS' : '.BO';
}

export function formatTickerForYahoo(ticker: string, exchange: Exchange): string {
  return `${ticker}${getYahooSuffix(exchange)}`;
}

export function getExchangeFromTicker(ticker: string): Exchange {
  if (ticker.endsWith('.NS') || ticker.endsWith('.NSE')) return 'NSE';
  if (ticker.endsWith('.BO') || ticker.endsWith('.BSE')) return 'BSE';
  return 'BSE';
}

export function isNseTicker(ticker: string): boolean {
  return ticker.endsWith('.NS') || ticker.endsWith('.NSE');
}

export function isBseTicker(ticker: string): boolean {
  return ticker.endsWith('.BO') || ticker.endsWith('.BSE');
}

export function stripSuffix(ticker: string): string {
  return ticker.replace(/\.(NS|BO|NSE|BSE)$/, '');
}
