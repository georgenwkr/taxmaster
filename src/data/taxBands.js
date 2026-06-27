// Nigerian Personal Income Tax bands (PITA 2011, as amended)
// Each band defines the ceiling for that bracket and the applicable rate.
// The final band uses Infinity to capture all income above ₦50,000,000.
export const TAX_BANDS = [
  { label: "First 800,000", limit: 800_000, rate: 0.0 },
  { label: "Next 2,200,000", limit: 2_200_000, rate: 0.15 },
  { label: "Next 9,000,000", limit: 9_000_000, rate: 0.18 },
  { label: "Next 13,000,000", limit: 13_000_000, rate: 0.21 },
  { label: "Next 25,000,000", limit: 25_000_000, rate: 0.23 },
  { label: "Above 50,000,000", limit: Infinity, rate: 0.25 },
];
