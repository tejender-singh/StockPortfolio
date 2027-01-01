export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPnL(value: number, cost: number): string {
  const sign = value >= 0 ? '+' : '-';
  const abs = Math.abs(value);
  const percent = cost > 0 ? (value / cost) * 100 : 0;
  return `${sign}${formatINR(abs)} (${percent.toFixed(2)}%)`;
}
