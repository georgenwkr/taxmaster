/**
 * Formats a number as a Nigerian Naira amount with two decimal places.
 * Falls back to "0.00" for null / undefined / NaN values.
 */
export function formatCurrency(value) {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Formats a number as a percentage string with two decimal places.
 * Falls back to "0.00%" for null / undefined / NaN values.
 */
export function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}
