export function formatAmount(value: number, decimals = 6): string {
  if (!isFinite(value) || value === 0) return '0';
  if (value < 0.000001) return value.toExponential(4);
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function formatUSD(value: number): string {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
