// Central reactive store for the tax calculator.
// Owns all mutable state: income/relief lists, calculation results, and UI flags.
// Exposes add/remove helpers and the auto-calculation runner.

import { ref, reactive, computed, watch } from "vue";
import { INCOME_OPTIONS } from "@/data/incomeOptions";
import { RELIEF_OPTIONS } from "@/data/reliefOptions";
import { calculateItemValue } from "@/composables/useInputHandler";
import {
  getTaxableIncomePortion,
  getGrantedReliefPortion,
  calculateTaxFromBands,
} from "@/composables/useTaxEngine";

// Delay (ms) after the last change before recalculating.
// Prevents expensive recalculation on every keystroke.
const CALCULATION_DEBOUNCE_MS = 1500;

export function useTaxStore() {
  // ─── UI toggles ──────────────────────────────────────────────────────────

  const isDescriptionToggleOn = ref(false);
  const showDescriptions = ref(false);
  const showIncomeOptions = ref(false);
  const showReliefOptions = ref(false);
  const showIncomeSummary = ref(false);
  const showReliefSummary = ref(false);
  const showDownloadModal = ref(false);

  // ─── Income state ────────────────────────────────────────────────────────

  // Active income rows shown in the form
  const incomes = reactive([]);

  // Available options for the "Add income stream" dropdown.
  // Seeded from static data; entries are removed when added and restored on remove.
  const incomeOptions = reactive(
    INCOME_OPTIONS.map((o) => ({
      ...o,
      value: "",
      description: "",
      showTooltip: false,
    })),
  );

  /** Moves a chosen option from the dropdown into the active incomes list. */
  function addIncome(option) {
    incomes.push({ ...option });

    const idx = incomeOptions.findIndex((o) => o.label === option.label);
    if (idx !== -1) incomeOptions.splice(idx, 1);

    showIncomeOptions.value = false;
  }

  /** Removes an income row and returns its option to the dropdown at the original position. */
  function removeIncome(income) {
    const idx = incomes.findIndex((i) => i.label === income.label);
    if (idx !== -1) incomes.splice(idx, 1);

    incomeOptions.splice(income.index, 0, {
      ...income,
      value: "",
      description: "",
      showTooltip: false,
    });
  }

  // ─── Relief state ─────────────────────────────────────────────────────────

  // Active relief rows shown in the form
  const reliefs = reactive([]);

  // Available options for the "Add relief" dropdown.
  const reliefOptions = reactive(
    RELIEF_OPTIONS.map((o) => ({ ...o, value: "", showTooltip: false })),
  );

  /** Moves a chosen option from the dropdown into the active reliefs list. */
  function addRelief(option) {
    reliefs.push({ ...option });

    const idx = reliefOptions.findIndex((o) => o.label === option.label);
    if (idx !== -1) reliefOptions.splice(idx, 1);

    showReliefOptions.value = false;
  }

  /** Removes a relief row and returns its option to the dropdown at the original position. */
  function removeRelief(relief) {
    const idx = reliefs.findIndex((r) => r.label === relief.label);
    if (idx !== -1) reliefs.splice(idx, 1);

    reliefOptions.splice(relief.index, 0, {
      ...relief,
      value: "",
      showTooltip: false,
    });
  }

  // ─── Description toggle ───────────────────────────────────────────────────

  /** Toggles the description field visibility and clears values when hiding. */
  function toggleDescriptions() {
    isDescriptionToggleOn.value = !isDescriptionToggleOn.value;
    showDescriptions.value = !showDescriptions.value;

    // Clear stale descriptions when the user turns the toggle off
    if (!showDescriptions.value) {
      incomes.forEach((income) => {
        income.description = "";
      });
    }
  }

  // ─── Calculation results ──────────────────────────────────────────────────

  const hasCalculated = ref(false);
  const isCalculating = ref(false);

  const totalIncome = ref(0);
  const totalRelief = ref(0);
  const taxableIncome = ref(0);
  const totalTaxPayable = ref(0);
  const effectiveTaxRate = ref(0);
  const taxBreakdown = ref([]);

  // Snapshot arrays used by the summary panel and download modal
  const calculatedIncomes = ref([]);
  const calculatedReliefs = ref([]);

  // Internal subtotals (kept separate so persistence can restore them exactly)
  const totalTaxableIncomePortion = ref(0);
  const totalGrantedReliefPortion = ref(0);

  /** Resets all result state to zero / empty. Called when the form is cleared. */
  function resetResults() {
    hasCalculated.value = false;
    totalIncome.value = 0;
    totalRelief.value = 0;
    totalTaxableIncomePortion.value = 0;
    totalGrantedReliefPortion.value = 0;
    taxableIncome.value = 0;
    totalTaxPayable.value = 0;
    effectiveTaxRate.value = 0;
    taxBreakdown.value = [];
    calculatedIncomes.value = [];
    calculatedReliefs.value = [];
  }

  // ─── Input guard ─────────────────────────────────────────────────────────

  /** True when at least one non-zero, non-empty value exists in the form. */
  const hasInputData = computed(() => {
    const hasIncome = incomes.some(
      (i) => i.value && i.value.toString().trim() !== "" && i.value !== "0",
    );
    const hasRelief = reliefs.some(
      (r) => r.value && r.value.toString().trim() !== "" && r.value !== "0",
    );
    return hasIncome || hasRelief;
  });

  // ─── Main calculation ─────────────────────────────────────────────────────

  /** Normalises all input fields, then computes and stores all tax results. */
  function runCalculation() {
    // Ensure every field is formatted before reading values
    incomes.forEach(calculateItemValue);
    reliefs.forEach(calculateItemValue);

    totalTaxableIncomePortion.value = incomes.reduce(
      (sum, income) => sum + getTaxableIncomePortion(income),
      0,
    );
    totalGrantedReliefPortion.value = reliefs.reduce(
      (sum, relief) => sum + getGrantedReliefPortion(relief),
      0,
    );

    totalIncome.value = totalTaxableIncomePortion.value;
    totalRelief.value = totalGrantedReliefPortion.value;

    const net =
      totalTaxableIncomePortion.value - totalGrantedReliefPortion.value;
    taxableIncome.value = net > 0 ? net : 0;

    const { totalTax, breakdown } = calculateTaxFromBands(taxableIncome.value);
    totalTaxPayable.value = totalTax;
    taxBreakdown.value = breakdown;

    effectiveTaxRate.value =
      taxableIncome.value > 0
        ? (totalTaxPayable.value / taxableIncome.value) * 100
        : 0;

    // Snapshot for the summary panel and download modal
    calculatedIncomes.value = incomes.map((income) => ({
      label: income.label,
      description: income.description,
      rawValue: income.value,
      calculatedValue: getTaxableIncomePortion(income),
    }));

    calculatedReliefs.value = reliefs.map((relief) => ({
      label: relief.label,
      rawValue: relief.value,
      calculatedValue: getGrantedReliefPortion(relief),
    }));

    hasCalculated.value = true;
  }

  // ─── Auto-calculation watcher ─────────────────────────────────────────────

  let calculationTimer = null;

  /**
   * Debounced wrapper around runCalculation.
   * Resets results immediately when all inputs are cleared,
   * otherwise waits for the debounce window before computing.
   */
  function scheduleCalculation() {
    clearTimeout(calculationTimer);

    if (!hasInputData.value) {
      isCalculating.value = false;
      resetResults();
      return;
    }

    hasCalculated.value = false;
    isCalculating.value = true;

    calculationTimer = setTimeout(() => {
      runCalculation();
      isCalculating.value = false;
      calculationTimer = null;
    }, CALCULATION_DEBOUNCE_MS);
  }

  return {
    // UI toggles
    isDescriptionToggleOn,
    showDescriptions,
    showIncomeOptions,
    showReliefOptions,
    showIncomeSummary,
    showReliefSummary,
    showDownloadModal,
    toggleDescriptions,

    // Income
    incomes,
    incomeOptions,
    addIncome,
    removeIncome,

    // Relief
    reliefs,
    reliefOptions,
    addRelief,
    removeRelief,

    // Results
    hasCalculated,
    isCalculating,
    totalIncome,
    totalRelief,
    totalTaxableIncomePortion,
    totalGrantedReliefPortion,
    taxableIncome,
    totalTaxPayable,
    effectiveTaxRate,
    taxBreakdown,
    calculatedIncomes,
    calculatedReliefs,

    // Actions
    hasInputData,
    resetResults,
    scheduleCalculation,
  };
}
