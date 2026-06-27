// Static list of all available income stream types.
// Each entry has a stable `index` so it can be re-inserted at the correct
// position in the dropdown after a stream is removed.
export const INCOME_OPTIONS = [
  {
    index: 0,
    label: "Employment Income",
    tooltipText: "Compensation earned under an employer-employee relationship.",
  },
  {
    index: 1,
    label: "Freelancing",
    tooltipText: "Income from independent contract work or gigs.",
  },
  {
    index: 2,
    label: "Business Profit",
    tooltipText:
      "Profit made when total revenue exceeds total business expenses and costs.",
  },
  {
    index: 3,
    label: "Rental Income",
    tooltipText: "Money received from leasing property or assets.",
  },
  {
    index: 4,
    label: "Capital Gains",
    tooltipText:
      "Profits made from selling or disposing of an asset that has increased in value.",
  },
];
