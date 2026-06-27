// Handles saving and restoring all calculator state to/from localStorage.
// Depends on the store object returned by useTaxStore — pass it in as an argument
// so this composable stays stateless and easy to test.

import { watch } from "vue";

const STORAGE_KEY = "taxAppData";

/**
 * Registers a deep watcher that auto-saves whenever any relevant state changes.
 * Call this once after the store is initialised and hydration is complete.
 *
 * @param {object} store - The object returned by useTaxStore()
 * @param {import('vue').Ref<boolean>} isHydrating - True while loadFromStorage is running
 */
export function setupAutoSave(store, isHydrating) {
  watch(
    [
      store.incomes,
      store.reliefs,
      store.showDescriptions,
      store.isDescriptionToggleOn,
      store.hasCalculated,
      store.totalIncome,
      store.totalRelief,
      store.totalTaxableIncomePortion,
      store.totalGrantedReliefPortion,
      store.taxableIncome,
      store.totalTaxPayable,
      store.effectiveTaxRate,
      store.taxBreakdown,
      store.calculatedIncomes,
      store.calculatedReliefs,
    ],
    () => {
      // Skip saves triggered by the initial hydration load
      if (isHydrating.value) return;
      saveToStorage(store);
    },
    { deep: true },
  );
}

/**
 * Serialises the parts of the store that need to survive a page reload
 * and writes them to localStorage.
 */
function saveToStorage(store) {
  const payload = {
    incomes: store.incomes.map((income) => ({
      label: income.label,
      description: income.description,
      value: income.value,
      index: income.index,
    })),
    reliefs: store.reliefs.map((relief) => ({
      label: relief.label,
      value: relief.value,
      index: relief.index,
    })),
    showDescriptions: store.showDescriptions.value,
    isDescriptionToggleOn: store.isDescriptionToggleOn.value,
    hasCalculated: store.hasCalculated.value,
    totalIncome: store.totalIncome.value,
    totalRelief: store.totalRelief.value,
    totalTaxableIncomePortion: store.totalTaxableIncomePortion.value,
    totalGrantedReliefPortion: store.totalGrantedReliefPortion.value,
    taxableIncome: store.taxableIncome.value,
    totalTaxPayable: store.totalTaxPayable.value,
    effectiveTaxRate: store.effectiveTaxRate.value,
    taxBreakdown: store.taxBreakdown.value,
    calculatedIncomes: store.calculatedIncomes.value,
    calculatedReliefs: store.calculatedReliefs.value,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/**
 * Reads the stored payload and restores it into the store.
 * Income and relief options are matched by label so the dropdown stays in sync.
 * Returns false if nothing was saved, true if the restore succeeded.
 *
 * @param {object} store - The object returned by useTaxStore()
 * @returns {boolean}
 */
export function loadFromStorage(store) {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;

  try {
    const data = JSON.parse(raw);

    // Restore toggle state before restoring items (order matters for display)
    store.showDescriptions.value = data.showDescriptions ?? false;
    store.isDescriptionToggleOn.value = data.isDescriptionToggleOn ?? false;

    // Restore income rows — pull each match out of incomeOptions to keep dropdown in sync
    (data.incomes ?? []).forEach((saved) => {
      const optionIdx = store.incomeOptions.findIndex(
        (o) => o.label === saved.label,
      );
      if (optionIdx === -1) return;

      const [option] = store.incomeOptions.splice(optionIdx, 1);
      store.incomes.push({
        ...option,
        description: saved.description ?? "",
        value: saved.value ?? "",
      });
    });

    // Restore relief rows — same pattern as above
    (data.reliefs ?? []).forEach((saved) => {
      const optionIdx = store.reliefOptions.findIndex(
        (o) => o.label === saved.label,
      );
      if (optionIdx === -1) return;

      const [option] = store.reliefOptions.splice(optionIdx, 1);
      store.reliefs.push({
        ...option,
        value: saved.value ?? "",
      });
    });

    // Restore computed results so the UI shows immediately without recalculating
    store.hasCalculated.value = data.hasCalculated ?? false;
    store.totalIncome.value = data.totalIncome ?? 0;
    store.totalRelief.value = data.totalRelief ?? 0;
    store.totalTaxableIncomePortion.value = data.totalTaxableIncomePortion ?? 0;
    store.totalGrantedReliefPortion.value = data.totalGrantedReliefPortion ?? 0;
    store.taxableIncome.value = data.taxableIncome ?? 0;
    store.totalTaxPayable.value = data.totalTaxPayable ?? 0;
    store.effectiveTaxRate.value = data.effectiveTaxRate ?? 0;
    store.taxBreakdown.value = data.taxBreakdown ?? [];
    store.calculatedIncomes.value = data.calculatedIncomes ?? [];
    store.calculatedReliefs.value = data.calculatedReliefs ?? [];

    return true;
  } catch (error) {
    console.error("[usePersistence] Failed to restore saved data:", error);
    return false;
  }
}
