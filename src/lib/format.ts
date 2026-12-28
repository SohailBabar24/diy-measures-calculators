/** Formats a result for display, e.g. 1234.5 -> "1,234.50". */
export function formatNumber(value: number, decimals: number, locale = 'en-US'): string {
  if (!Number.isFinite(value)) return '—';
  const safe = Object.is(value, -0) ? 0 : value;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/** Formats with up to `maxDecimals` places and no trailing zeros, e.g. 10 -> "10", 0.6 -> "0.6". */
export function formatTrimmed(value: number, maxDecimals: number, locale = 'en-US'): string {
  if (!Number.isFinite(value)) return '—';
  const safe = Object.is(value, -0) ? 0 : value;
  return new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: maxDecimals }).format(safe);
}
