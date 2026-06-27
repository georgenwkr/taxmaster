<template>
  <div class="main">
    <!-- Debounce indicator shown while recalculation is pending -->
    <div v-if="isCalculating" class="calculation-load">
      <RefreshCw
        :size="14"
        color="#A6A6A6"
        :stroke-width="1.5"
        absoluteStrokeWidth
      />
      <p class="calculation-text">Updating...</p>
    </div>

    <div class="calculator-main">
      <!-- ── Left column: inputs ── -->
      <div class="input">
        <!-- Income panel passes the description toggle into the heading slot -->
        <StreamPanel
          title="Income Stream"
          :items="incomes"
          :options="incomeOptions"
          add-label="Add income stream"
          :is-dropdown-open="showIncomeOptions"
          :show-descriptions="showDescriptions"
          @add="addIncome"
          @remove="removeIncome"
          @item-change="calculateItemValue"
          @toggle-dropdown="showIncomeOptions = !showIncomeOptions"
        >
          <template #heading-action>
            <div class="description-toggle">
              <ToggleSwitch
                :model-value="isDescriptionToggleOn"
                @change="toggleDescriptions"
              />
              <p class="description">Add description</p>
            </div>
          </template>
        </StreamPanel>

        <!-- Relief panel -->
        <StreamPanel
          title="Relief and Deductions"
          :items="reliefs"
          :options="reliefOptions"
          add-label="Add Relief"
          :is-dropdown-open="showReliefOptions"
          @add="addRelief"
          @remove="removeRelief"
          @item-change="calculateItemValue"
          @toggle-dropdown="showReliefOptions = !showReliefOptions"
        />
      </div>

      <!-- ── Right column: results ── -->
      <div class="calc-side">
        <div class="calc">
          <!-- Hero totals card -->
          <TaxTotalsCard
            :total-tax-payable="totalTaxPayable"
            :effective-tax-rate="effectiveTaxRate"
          />

          <!-- Collapsible income / relief summary rows -->
          <div class="tax-summary">
            <SummarySection
              label="Total Income"
              :total="totalIncome"
              :items="calculatedIncomes"
              :is-open="showIncomeSummary"
              :has-calculated="hasCalculated"
              @toggle="showIncomeSummary = !showIncomeSummary"
            />

            <SummarySection
              label="Less Total Relief"
              :total="totalRelief"
              :items="calculatedReliefs"
              :is-open="showReliefSummary"
              :has-calculated="hasCalculated"
              @toggle="showReliefSummary = !showReliefSummary"
            />

            <!-- Static taxable income row (no toggle needed) -->
            <div class="taxable-income">
              <div class="ts-card">
                <div class="ts-heading last">
                  <h4 class="heading-summary">Taxable Annual Income</h4>
                  <p>
                    <span class="currency">₦</span
                    >{{ formatCurrency(taxableIncome) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Per-band tax breakdown -->
          <TaxBreakdown :bands="taxBreakdown" />
        </div>

        <div class="action-buttons">
          <button class="generate-report">Generate Report</button>
          <button class="download-summary" @click="showDownloadModal = true">
            Download Summary
          </button>
        </div>
      </div>
    </div>

    <!-- Download modal -->
    <DownloadModal
      v-if="showDownloadModal"
      :income-items="calculatedIncomes"
      :relief-items="calculatedReliefs"
      :taxable-income="taxableIncome"
      :tax-breakdown="taxBreakdown"
      :total-tax-due="totalTaxPayable"
      @close="showDownloadModal = false"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { RefreshCw } from "lucide-vue-next";

// Composables
import { useTaxStore } from "@/composables/useTaxStore";
import { setupAutoSave, loadFromStorage } from "@/composables/usePersistence";
import { calculateItemValue } from "@/composables/useInputHandler";

// Utils
import { formatCurrency } from "@/utils/formatters";

// Components — inputs
import StreamPanel from "@/components/inputs/StreamPanel.vue";
import ToggleSwitch from "@/components/shared/ToggleSwitch.vue";

// Components — summary
import TaxTotalsCard from "@/components/summary/TaxTotalsCard.vue";
import SummarySection from "@/components/summary/SummarySection.vue";
import TaxBreakdown from "@/components/summary/TaxBreakdown.vue";

// Components — modal
import DownloadModal from "@/components/DownloadModal.vue";

// ─── Store ───────────────────────────────────────────────────────────────────

const store = useTaxStore();

// Destructure for clean template bindings
const {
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
  // UI toggles
  isDescriptionToggleOn,
  showDescriptions,
  toggleDescriptions,
  showIncomeOptions,
  showReliefOptions,
  showIncomeSummary,
  showReliefSummary,
  showDownloadModal,
  // Results
  hasCalculated,
  isCalculating,
  totalIncome,
  totalRelief,
  taxableIncome,
  totalTaxPayable,
  effectiveTaxRate,
  taxBreakdown,
  calculatedIncomes,
  calculatedReliefs,
  // Actions
  scheduleCalculation,
} = store;

// ─── Persistence ─────────────────────────────────────────────────────────────

// Flag prevents the auto-save watcher from firing during the initial load
const isHydrating = ref(true);

onMounted(() => {
  loadFromStorage(store);
  isHydrating.value = false;
});

setupAutoSave(store, isHydrating);

// ─── Auto-calculation watcher ─────────────────────────────────────────────────

// Trigger a debounced recalculation whenever any income or relief value changes.
// The isHydrating guard ensures the first load doesn't kick off a redundant calculation.
watch(
  [incomes, reliefs],
  () => {
    if (isHydrating.value) return;
    scheduleCalculation();
  },
  { deep: true },
);
</script>

<style lang="scss">
// ─── Description toggle ───────────────────────────────────────────────────────
.toggle {
  position: relative;
  width: 32px;
  height: 18px;
  background-color: #ccc;
  border-radius: 18px;
  cursor: pointer;
  transition: background-color 0.3s;

  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    background-color: white;
    border-radius: 50%;
    transition: left 0.3s;
  }

  &.on {
    background-color: var(--brand);

    .knob {
      left: 16px;
    }
  }
}

// ─── Page layout ──────────────────────────────────────────────────────────────
.main {
  min-height: calc(100vh - 130px);
  padding: 64px 80px;
  background-color: var(--bg-alt);
  display: flex;
  flex-direction: column;
  gap: 28px;
  position: relative;

  @media (max-width: 800px) {
    padding: 60px 20px;
  }

  .calculation-load {
    display: flex;
    flex-direction: row;
    gap: 6px;
    align-items: center;
    font-size: 14px;
    position: absolute;
    top: 24px;
  }

  .calculator-main {
    display: flex;
    flex-direction: row;
    gap: 28px;

    @media (max-width: 800px) {
      flex-direction: column;
    }
  }
}

.currency {
  font-family: var(--font-naira);
  font-style: italic;
  letter-spacing: 6px;
}

.input,
.calc-side {
  width: 100%;
}

// ─── Input blocks (shared between income and relief rows) ──────────────────────
.input-block {
  display: flex;
  flex-direction: column;
  gap: 8px;

  .label-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
  }
}

.tooltip {
  width: fit-content;
  position: relative;
  cursor: pointer;

  .tip-info {
    position: absolute;
    left: -120px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 260px;
    background: #232323;
    padding: 12px;
    border-radius: 12px;
    box-shadow: 0px 4px 8px -2px rgba(18, 127, 101, 0.12);

    p {
      font-size: 14px;
      color: var(--text-alt);
      font-weight: 400;
    }
  }
}

.input-label {
  font-size: 15px;
  font-weight: 600;
  line-height: 135%;
  color: var(--text);
}

.description-toggle {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.income-description,
.amount-calc {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 15px;
  font-weight: 500;
  color: var(--text);
  max-height: 45px;
}

.income-description {
  width: 60%;
}

.input-details {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.amount-calc {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 2px;
  width: 40%;

  .currency {
    color: var(--placeholder);
  }

  input,
  input:hover,
  input:active,
  input:focus {
    border: none;
    padding: 0px;
    margin: 0;
    outline: none;
    width: 100%;
  }

  &.expand {
    width: 100%;
  }
}

.remove-icon {
  cursor: pointer;
}

// ─── Columns ──────────────────────────────────────────────────────────────────
.calc-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.input {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

// ─── Stream panels ────────────────────────────────────────────────────────────
.stream-panel {
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  border-radius: 12px;
  /* Stacking context so each panel's dropdown sits above the panel below it */
  position: relative;

  &:nth-child(1) {
    z-index: 2;
  } /* income dropdown opens above the relief panel */
  &:nth-child(2) {
    z-index: 1;
  }
}

.streams {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

// ─── Add-item dropdown ────────────────────────────────────────────────────────
.dropdown-selection {
  position: relative; /* anchors .dropdown-menu so it opens in-place, not over sibling panels */

  .dropdown-trigger {
    border: 1px solid var(--border);
    border-radius: 99px;
    font-size: 15px;
    font-weight: 500;
    background-color: var(--bg-main);
    padding: 10px 14px;
    width: fit-content;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
  }

  .dropdown-menu {
    position: absolute;
    background-color: var(--bg-main);
    margin: 8px;
    padding: 4px;
    border-radius: 12px;
    box-shadow: 0px 4px 8px -2px rgba(18, 127, 101, 0.12);
    z-index: 199;

    ul {
      padding: 0;
      margin: 0;

      li {
        list-style: none;
        padding: 10px 14px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 500;

        &:hover {
          border-radius: 8px;
          background-color: var(--bg-alt);
        }
      }
    }
  }
}

// ─── Heading ──────────────────────────────────────────────────────────────────
.heading {
  padding: 20px 20px 16px 20px;
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.description {
  font-size: 14px;
  font-weight: 400;
  color: var(--placeholder);
}

// ─── Results column ───────────────────────────────────────────────────────────
.calc {
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
}

.total-tax,
.tax-summary,
.breakdown {
  padding: 20px;
}

.total-tax {
  border-radius: 12px 12px 0 0;
  border-bottom: 1px solid var(--border);
  background-image: linear-gradient(to right, #fff, #f0fffb);
  position: relative;
  overflow: hidden;

  img {
    position: absolute;
    right: -20px;
    top: -12px;
  }
}

.total-tp {
  font-size: 14px;
  font-weight: 600;
  color: #303030;
  line-height: 135%;
}

.tax-payable {
  font-size: 32px;
  letter-spacing: 0.15px;
  font-weight: 600;
  color: #131313;
  padding-bottom: 4px;
}

.tr-block {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.effective-tr {
  font-size: 13px;
  font-weight: 500;
  color: #494949;
  line-height: 135%;
}

.tax-rate {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  color: #127f65;
  line-height: 120%;
  padding: 4px 6px;
  background-color: #e5fff9;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.tax-summary {
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-main);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ts-card,
.tb-card {
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
}

.ts-heading {
  background-color: var(--bg-main);
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 500;
  color: var(--text);

  .heading-summary {
    font-size: 16px;
    font-weight: 600;
  }
}

.heading-click {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.last {
  border-bottom: none;
}

.ts-summary {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background-color: var(--bg-alt);
  color: var(--text);
  border-top: 1px solid var(--border);

  .income-name {
    font-size: 13px;
    font-weight: 500;
  }

  .income-about {
    font-size: 12px;
    font-weight: 400;
    color: var(--placeholder);
  }

  .income-amount {
    font-size: 13px;
    font-weight: 400;
  }
}

// ─── Tax breakdown ─────────────────────────────────────────────────────────────
.breakdown {
  background-color: var(--bg-main);
}

.breakdown-bracket {
  padding: 16px 20px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  font-size: 15px;
  font-weight: 500;

  .rate {
    color: var(--placeholder);
  }
}

.bracket-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.taxable-amount {
  font-size: 13px;
  font-weight: 400;
  color: var(--placeholder);
}

.income-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.hide-border {
  border-bottom: none;
}

// ─── Utility ──────────────────────────────────────────────────────────────────
.rotate {
  transform: rotate(180deg);
  transition: transform 0.3s ease;
}

// ─── Action buttons ───────────────────────────────────────────────────────────
.action-buttons {
  display: flex;
  flex-direction: row;
  gap: 16px;

  .generate-report,
  .download-summary {
    width: 100%;
    padding: 10px 20px;
    background-color: var(--bg-main);
    color: var(--text);
    font-weight: 600;
    border-radius: 24px;
    border: 1px solid var(--border);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
  }
}
</style>
