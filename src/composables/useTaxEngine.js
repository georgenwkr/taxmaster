// Pure calculation logic for Nigerian PIT.
// No Vue reactivity lives here — inputs and outputs are plain numbers.
// This makes the functions easy to unit-test in isolation.

import { TAX_BANDS } from "@/data/taxBands";
import { evaluateValue } from "@/composables/useInputHandler";

/**
 * Returns the taxable portion of a given income stream.
 * Different income types are taxed on different portions of their gross value
 * per PITA rules (e.g. only 30% of capital gains, 10% of rental income).
 */
export function getTaxableIncomePortion(income) {
  const amount = evaluateValue(income.value);

  const TAXABLE_PORTIONS = {
    "Employment Income": amount,
    Freelancing: amount,
    "Business Profit": amount,
    "Capital Gains": amount * 0.3,
    "Rental Income": amount * 0.1,
  };

  return TAXABLE_PORTIONS[income.label] ?? 0;
}

/**
 * Returns the deductible portion of a given relief type.
 * Rent Relief is capped at ₦500,000 and calculated as 20% of the amount paid.
 * All other reliefs are deducted at face value.
 */
export function getGrantedReliefPortion(relief) {
  const amount = evaluateValue(relief.value);

  if (relief.label === "Rent Relief") {
    return Math.min(amount * 0.2, 500_000);
  }

  const FULL_RELIEF_LABELS = [
    "Pension Contribution",
    "NHF Contribution",
    "NHIS Contribution",
    "Life Insurance Premium",
    "Mortgage Interest",
  ];

  return FULL_RELIEF_LABELS.includes(relief.label) ? amount : 0;
}

/**
 * Applies the progressive Nigerian PIT band table to a taxable income amount.
 * Returns the total tax due and a per-band breakdown for display.
 *
 * @param {number} taxableAmount - Net taxable annual income in Naira
 * @returns {{ totalTax: number, breakdown: object[] }}
 */
export function calculateTaxFromBands(taxableAmount) {
  let remaining = taxableAmount;
  let totalTax = 0;
  let bandStart = 0;
  const breakdown = [];

  for (const band of TAX_BANDS) {
    if (remaining <= 0) break;

    const taxableInBand =
      band.limit === Infinity ? remaining : Math.min(remaining, band.limit);

    const taxAmount = taxableInBand * band.rate;
    totalTax += taxAmount;

    breakdown.push({
      label: band.label,
      rate: band.rate,
      bandStart,
      bandEnd: band.limit === Infinity ? null : bandStart + band.limit,
      taxableAmount: taxableInBand,
      taxAmount,
    });

    remaining -= taxableInBand;

    if (band.limit !== Infinity) {
      bandStart += band.limit;
    }
  }

  return { totalTax, breakdown };
}
