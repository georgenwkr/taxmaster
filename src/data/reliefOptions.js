// Static list of all available relief and deduction types.
// Each entry has a stable `index` so it can be re-inserted at the correct
// position in the dropdown after a relief is removed.
export const RELIEF_OPTIONS = [
  {
    index: 0,
    label: "Rent Relief",
    tooltipText: "20% of rent paid, capped at ₦500,000.",
  },
  {
    index: 1,
    label: "Mortgage Interest",
    tooltipText: "Deduction for qualifying mortgage interest.",
  },
  {
    index: 2,
    label: "NHIS Contribution",
    tooltipText: "National Health Insurance Scheme contributions.",
  },
  {
    index: 3,
    label: "NHF Contribution",
    tooltipText: "National Housing Fund contributions.",
  },
  {
    index: 4,
    label: "Pension Contribution",
    tooltipText: "Mandatory pension fund contributions.",
  },
  {
    index: 5,
    label: "Life Insurance Premium",
    tooltipText: "Premiums paid for life insurance policies.",
  },
];
