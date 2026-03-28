/**
 * Greedy algorithm: breaks a change amount into minimum denomination units.
 * Works with any country's denomination list from countries.json.
 */
export function calculateChange(total, amountReceived, denominations) {
  const change = Math.round((amountReceived - total) * 10000) / 10000;
  if (change < 0) return { change, breakdown: [], valid: false };
  if (change === 0) return { change: 0, breakdown: [], valid: true };

  const precision = getPrecision(denominations);
  const factor = Math.pow(10, precision);
  let remaining = Math.round(change * factor);
  const breakdown = [];

  for (const denom of denominations) {
    const denomUnits = Math.round(denom.value * factor);
    if (remaining >= denomUnits) {
      const count = Math.floor(remaining / denomUnits);
      breakdown.push({ ...denom, count });
      remaining -= count * denomUnits;
    }
  }
  return { change, breakdown, valid: true };
}

function getPrecision(denominations) {
  let max = 0;
  for (const d of denominations) {
    const dec = d.value.toString().split('.')[1]?.length ?? 0;
    if (dec > max) max = dec;
  }
  return max;
}

export function formatCurrency(amount, country) {
  if (!country) return amount.toFixed(2);
  try {
    return new Intl.NumberFormat(country.locale, {
      style: 'currency',
      currency: country.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${country.symbol}${amount.toFixed(2)}`;
  }
}

export function calculateTip(subtotal, tipPercent) {
  return Math.round(subtotal * (tipPercent / 100) * 100) / 100;
}

export function calculateTax(subtotal, taxRate) {
  return Math.round(subtotal * taxRate * 100) / 100;
}
