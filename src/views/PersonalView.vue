<template>
  <div class="main">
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
      <div class="input">
        <div class="income">
          <div class="heading">
            <h3 class="title">Income Stream</h3>
            <div class="description-toggle">
              <div
                class="toggle"
                :class="{ on: isFirstOn }"
                @click="
                  () => {
                    toggleFirst();
                    toggleDescriptions();
                  }
                "
              >
                <div class="knob"></div>
              </div>
              <p class="description">Add description</p>
            </div>
          </div>

          <div class="streams">
            <div
              v-for="(income, index) in incomes"
              :key="index"
              class="input-block"
            >
              <div class="label-info">
                <label class="input-label">{{ income.label }}</label>
                <div class="tooltip">
                  <Info
                    :size="12"
                    color="#A6A6A6"
                    :stroke-width="1.5"
                    absoluteStrokeWidth
                    @mouseenter="income.showTooltip = true"
                    @mouseleave="income.showTooltip = false"
                  />
                  <div class="tip-info" v-show="income.showTooltip">
                    <p>{{ income.tooltipText }}</p>
                  </div>
                </div>
              </div>

              <div class="input-details">
                <input
                  v-if="showDescriptions"
                  v-model="income.description"
                  placeholder="Add description"
                  class="income-description"
                />

                <div class="amount-calc" :class="{ expand: !showDescriptions }">
                  <p class="currency">₦</p>
                  <input
                    type="text"
                    placeholder="0"
                    v-model="income.value"
                    @keydown="onKeyDown"
                    @blur="calculate(income)"
                    class="income-input"
                  />
                </div>

                <Trash
                  :size="16"
                  color="#A6A6A6"
                  :stroke-width="1.5"
                  absoluteStrokeWidth
                  @click="removeIncome(income)"
                  style="cursor: pointer"
                />
              </div>
            </div>

            <div class="dropdown-selection">
              <button
                v-if="incomeOptions.length > 0"
                class="select-income"
                @click="toggleIncomeOptions"
              >
                Add income stream
                <ChevronDown
                  :size="16"
                  color="#A6A6A6"
                  :stroke-width="1.5"
                  absoluteStrokeWidth
                  :class="{ rotate: showReliefSummary }"
                />
              </button>

              <div v-if="showIncomeOptions" class="income-options">
                <ul>
                  <li
                    v-for="(option, idx) in incomeOptions"
                    :key="idx"
                    @click="addIncome(option)"
                    class="option-item"
                  >
                    {{ option.label }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div class="relief">
          <div class="heading">
            <h3 class="title">Relief and Deductions</h3>
          </div>

          <div class="reliefs">
            <div
              v-for="(relief, index) in reliefs"
              :key="index"
              class="input-block"
            >
              <div class="label-info">
                <label class="input-label">{{ relief.label }}</label>
                <div class="tooltip">
                  <Info
                    :size="12"
                    color="#A6A6A6"
                    :stroke-width="1.5"
                    absoluteStrokeWidth
                    @mouseenter="relief.showTooltip = true"
                    @mouseleave="relief.showTooltip = false"
                  />
                  <div class="tip-info" v-show="relief.showTooltip">
                    <p>{{ relief.tooltipText }}</p>
                  </div>
                </div>
              </div>

              <div class="input-details">
                <div class="amount-calc">
                  <p class="currency">₦</p>
                  <input
                    type="text"
                    placeholder="0"
                    v-model="relief.value"
                    @keydown="onKeyDown"
                    @blur="calculate(relief)"
                  />
                </div>

                <Trash
                  :size="16"
                  color="#A6A6A6"
                  :stroke-width="1.5"
                  absoluteStrokeWidth
                  @click="removeRelief(relief)"
                  style="cursor: pointer"
                />
              </div>
            </div>

            <div class="dropdown-selection">
              <button
                v-if="reliefOptions.length > 0"
                class="select-relief"
                @click="toggleReliefOptions"
              >
                Add Relief
                <ChevronDown
                  :size="16"
                  color="#A6A6A6"
                  :stroke-width="1.5"
                  absoluteStrokeWidth
                  :class="{ rotate: showReliefSummary }"
                />
              </button>

              <div v-if="showReliefOptions" class="relief-options">
                <ul>
                  <li
                    v-for="(option, idx) in reliefOptions"
                    :key="idx"
                    @click="addRelief(option, idx)"
                    class="option-item"
                  >
                    {{ option.label }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="calc-side">
        <div class="calc">
          <div class="total-tax">
            <img src="../assets/cubes.svg" alt="cubes" />
            <h6 class="total-tp">Total Tax Payable</h6>
            <p class="tax-payable">
              <span class="currency">₦</span
              >{{ formatCurrency(totalTaxPayable) }}
            </p>
            <div class="tr-block">
              <h6 class="effective-tr">Effective Tax Rate</h6>
              <div class="tax-rate">
                <p>{{ formatPercent(effectiveTaxRate) }}</p>
              </div>
            </div>
          </div>

          <div class="tax-summary">
            <div class="income-summary">
              <div class="ts-card">
                <div class="ts-heading">
                  <div class="heading-click" @click="toggleIncomeSummary">
                    <h4 class="heading-summary">Total Income</h4>
                    <ChevronDown
                      :size="16"
                      color="#A6A6A6"
                      :stroke-width="1.5"
                      absoluteStrokeWidth
                      :class="{ rotate: showIncomeSummary }"
                    />
                  </div>
                  <p>
                    <span class="currency">₦</span>
                    {{ formatCurrency(totalIncome) }}
                  </p>
                </div>

                <div
                  class="ts-summary"
                  v-if="
                    hasCalculated &&
                    showIncomeSummary &&
                    calculatedIncomes.length > 0
                  "
                >
                  <div
                    v-for="(income, index) in calculatedIncomes"
                    :key="index"
                    class="input-block"
                  >
                    <div class="income-item">
                      <div>
                        <h5 class="income-name">{{ income.label }}</h5>
                        <p class="income-about" v-if="income.description">
                          {{ income.description }}
                        </p>
                      </div>
                      <p class="income-amount">
                        <span class="currency">₦</span>
                        {{ formatCurrency(income.calculatedValue) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="relief-summary">
              <div class="ts-card">
                <div class="ts-heading">
                  <div class="heading-click" @click="toggleReliefSummary">
                    <h4 class="heading-summary">Less Total Relief</h4>
                    <ChevronDown
                      :size="16"
                      color="#A6A6A6"
                      :stroke-width="1.5"
                      absoluteStrokeWidth
                      :class="{ rotate: showReliefSummary }"
                    />
                  </div>
                  <p>
                    <span class="currency">₦</span>
                    {{ formatCurrency(totalRelief) }}
                  </p>
                </div>

                <div
                  class="ts-summary"
                  v-if="
                    hasCalculated &&
                    showReliefSummary &&
                    calculatedReliefs.length > 0
                  "
                >
                  <div
                    v-for="(relief, index) in calculatedReliefs"
                    :key="index"
                    class="input-block"
                  >
                    <div class="income-item">
                      <div>
                        <h5 class="income-name">{{ relief.label }}</h5>
                      </div>
                      <p class="income-amount">
                        <span class="currency">₦</span>
                        {{ formatCurrency(relief.calculatedValue) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="taxable-income">
              <div class="ts-card">
                <div class="ts-heading last">
                  <h4 class="heading-summary">Taxable Annual Income</h4>
                  <p>
                    <span class="currency">₦</span>
                    {{ formatCurrency(taxableIncome) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="breakdown">
            <div class="tb-card">
              <div class="ts-heading">
                <h3 class="heading-summary">Tax Breakdown</h3>
              </div>
              <div class="ts-breakdown">
                <div
                  v-for="(band, index) in taxBreakdown"
                  :key="index"
                  class="breakdown-bracket"
                  :class="{ 'hide-border': index === taxBreakdown.length - 1 }"
                >
                  <div class="bracket-details">
                    <p class="bracket-name">
                      {{ band.label }}
                      <span class="rate">@ {{ band.rate * 100 }}%</span>
                    </p>
                    <p class="taxable-amount">
                      taxable amount: <span class="currency">₦</span>
                      {{ formatCurrency(band.taxableAmount) }}
                    </p>
                  </div>
                  <p class="bracket-amount">
                    <span class="currency">₦</span>
                    {{ formatCurrency(band.taxAmount) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="action-buttons">
          <button class="generate-report">Generate Report</button>
          <button class="download-summary" @click="showModal = true">
            Download Summary
          </button>
        </div>
      </div>
    </div>
    <DownloadModal
      v-if="showModal"
      @close="showModal = false"
      :income-items="calculatedIncomes"
      :relief-items="calculatedReliefs"
      :taxable-income="taxableIncome"
      :tax-breakdown="taxBreakdown"
      :total-tax-due="totalTaxPayable"
    />
    <!-- <SummaryPdf
      v-if="hasCalculated"
      :income-items="calculatedIncomes"
      :relief-items="calculatedReliefs"
      :taxable-income="taxableIncome"
      :tax-breakdown="taxBreakdown"
      :total-tax-due="totalTaxPayable"
    /> -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { Info, Trash, ChevronDown, RefreshCw } from "lucide-vue-next";
import DownloadModal from "@/components/DownloadModal.vue";
import SummaryPdf from "@/components/SummaryPdf.vue";

// --------------------
// DOWNLOAD MODAL
// --------------------
const showModal = ref(false);

// --------------------
// LOCAL STORAGE
// --------------------
const STORAGE_KEY = "taxAppData";

// --------------------
// TOGGLES
// --------------------
const isFirstOn = ref(false);
const showDescriptions = ref(false);
const showTooltip = ref(false);

const showIncomeSummary = ref(false);
const showReliefSummary = ref(false);

const toggleFirst = () => {
  isFirstOn.value = !isFirstOn.value;
};

function toggleDescriptions() {
  showDescriptions.value = !showDescriptions.value;

  if (!showDescriptions.value) {
    incomes.forEach((income) => {
      income.description = "";
    });
  }
}

const toggleTooltip = () => {
  showTooltip.value = !showTooltip.value;
};

function toggleIncomeSummary() {
  showIncomeSummary.value = !showIncomeSummary.value;
}

function toggleReliefSummary() {
  showReliefSummary.value = !showReliefSummary.value;
}

// --------------------
// VALIDATION
// --------------------
const validExpression = /^[0-9+\-*/().\s,]*$/;

// --------------------
// INCOMES
// --------------------
const incomes = reactive([]);

const incomeOptions = reactive([
  {
    label: "Employment Income",
    description: "",
    value: "",
    showTooltip: false,
    tooltipText: "Compensation earned under an employer-employee relationship.",
    index: 0,
  },
  {
    label: "Freelancing",
    description: "",
    value: "",
    showTooltip: false,
    tooltipText: "Income from independent contract work or gigs.",
    index: 1,
  },
  {
    label: "Business Profit",
    description: "",
    value: "",
    showTooltip: false,
    tooltipText:
      "Profit made when total revenue exceeds total business expenses and costs.",
    index: 2,
  },
  {
    label: "Rental Income",
    description: "",
    value: "",
    showTooltip: false,
    tooltipText: "Money received from leasing property or assets.",
    index: 3,
  },
  {
    label: "Capital Gains",
    description: "",
    value: "",
    showTooltip: false,
    tooltipText:
      "Profits made from selling or disposing of an asset that has increased in value.",
    index: 4,
  },
]);

const showIncomeOptions = ref(false);

function toggleIncomeOptions() {
  showIncomeOptions.value = !showIncomeOptions.value;
}

function addIncome(option) {
  incomes.push({ ...option });

  const idx = incomeOptions.findIndex((o) => o.label === option.label);
  if (idx !== -1) incomeOptions.splice(idx, 1);

  showIncomeOptions.value = false;
}

function removeIncome(income) {
  const idx = incomes.findIndex((i) => i.label === income.label);
  if (idx !== -1) incomes.splice(idx, 1);

  const resetIncome = {
    ...income,
    value: "",
    description: "",
    showTooltip: false,
  };

  incomeOptions.splice(income.index, 0, resetIncome);
}

// --------------------
// RELIEFS
// --------------------
const reliefs = reactive([]);

const reliefOptions = reactive([
  {
    label: "Rent Relief",
    value: "",
    showTooltip: false,
    tooltipText: "20% of rent paid, capped at ₦500,000.",
    index: 0,
  },
  {
    label: "Mortgage Interest",
    value: "",
    showTooltip: false,
    tooltipText: "Deduction for qualifying mortgage interest.",
    index: 1,
  },
  {
    label: "NHIS Contribution",
    value: "",
    showTooltip: false,
    tooltipText: "National Health Insurance Scheme contributions.",
    index: 2,
  },
  {
    label: "NHF Contribution",
    value: "",
    showTooltip: false,
    tooltipText: "National Housing Fund contributions.",
    index: 3,
  },
  {
    label: "Pension Contribution",
    value: "",
    showTooltip: false,
    tooltipText: "Mandatory pension fund contributions.",
    index: 4,
  },
  {
    label: "Life Insurance Premium",
    value: "",
    showTooltip: false,
    tooltipText: "Premiums paid for life insurance policies.",
    index: 5,
  },
]);

const showReliefOptions = ref(false);

function toggleReliefOptions() {
  showReliefOptions.value = !showReliefOptions.value;
}

function addRelief(option, idx) {
  reliefs.push({ ...option });
  reliefOptions.splice(idx, 1);
  showReliefOptions.value = false;
}

function removeRelief(relief) {
  const idx = reliefs.findIndex((r) => r.label === relief.label);
  if (idx !== -1) reliefs.splice(idx, 1);

  const resetRelief = {
    ...relief,
    value: "",
    showTooltip: false,
  };

  reliefOptions.splice(relief.index, 0, resetRelief);
}

// --------------------
// INPUT STATE
// --------------------
const hasInputData = computed(() => {
  const hasIncome = incomes.some(
    (i) => i.value && i.value.toString().trim() !== "" && i.value !== "0",
  );

  const hasRelief = reliefs.some(
    (r) => r.value && r.value.toString().trim() !== "" && r.value !== "0",
  );

  return hasIncome || hasRelief;
});

function resetCalculatedState() {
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

// --------------------
// INPUT HANDLING
// --------------------
function onKeyDown(e) {
  if (e.key.length === 1 && !/[0-9+\-*/().\s,]/.test(e.key)) {
    e.preventDefault();
  }
}

function sanitizeExpression(expr) {
  return expr
    .replace(/,/g, "")
    .replace(/\b0+(\d+)/g, "$1")
    .trim();
}

function formatNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num.toLocaleString() : "0";
}

function calculate(item) {
  const input = item.value?.trim?.() || "";

  if (!input) {
    item.value = "0";
    return;
  }

  const expression = sanitizeExpression(input);

  if (!validExpression.test(expression)) {
    item.value = "0";
    return;
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    const numericResult = Number(result);

    if (!Number.isFinite(numericResult) || numericResult < 0) {
      item.value = "0";
      return;
    }

    item.value = formatNumber(numericResult);
  } catch {
    item.value = "0";
  }
}

function evaluateValue(str) {
  if (!str || !str.trim()) return 0;

  const expression = sanitizeExpression(str);

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    const numericResult = Number(result);

    return Number.isFinite(numericResult) && numericResult > 0
      ? numericResult
      : 0;
  } catch {
    return 0;
  }
}

function normalizeAllInputs() {
  incomes.forEach((income) => calculate(income));
  reliefs.forEach((relief) => calculate(relief));
}

// --------------------
// INCOME / RELIEF RULES
// --------------------
function getTaxableIncomePortion(income) {
  const amount = evaluateValue(income.value);

  switch (income.label) {
    case "Employment Income":
      return amount;
    case "Freelancing":
      return amount;
    case "Business Profit":
      return amount;
    case "Capital Gains":
      return amount * 0.3;
    case "Rental Income":
      return amount * 0.1;
    default:
      return 0;
  }
}

function getGrantedReliefPortion(relief) {
  const amount = evaluateValue(relief.value);

  switch (relief.label) {
    case "Pension Contribution":
      return amount;
    case "NHF Contribution":
      return amount;
    case "NHIS Contribution":
      return amount;
    case "Life Insurance Premium":
      return amount;
    case "Mortgage Interest":
      return amount;
    case "Rent Relief":
      return Math.min(amount * 0.2, 500000);
    default:
      return 0;
  }
}

// --------------------
// TAX STATE
// --------------------
const hasCalculated = ref(false);

const totalIncome = ref(0);
const totalRelief = ref(0);
const totalTaxableIncomePortion = ref(0);
const totalGrantedReliefPortion = ref(0);

const taxableIncome = ref(0);
const totalTaxPayable = ref(0);
const effectiveTaxRate = ref(0);
const taxBreakdown = ref([]);

const calculatedIncomes = ref([]);
const calculatedReliefs = ref([]);

// --------------------
// AUTO CALCULATION STATE
// --------------------
const isCalculating = ref(false);
const isHydrating = ref(true);
let calculationTimer = null;

// --------------------
// TAX BANDS
// --------------------
const TAX_BANDS = [
  { label: "First 800,000", limit: 800000, rate: 0 },
  { label: "Next 2,200,000", limit: 2200000, rate: 0.15 },
  { label: "Next 9,000,000", limit: 9000000, rate: 0.18 },
  { label: "Next 13,000,000", limit: 13000000, rate: 0.21 },
  { label: "Next 25,000,000", limit: 25000000, rate: 0.23 },
  { label: "Above 50,000,000", limit: Infinity, rate: 0.25 },
];

function calculateTaxFromBands(amount) {
  let remaining = amount;
  let totalTax = 0;
  let runningStart = 0;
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
      bandStart: runningStart,
      bandEnd: band.limit === Infinity ? null : runningStart + band.limit,
      taxableAmount: taxableInBand,
      taxAmount,
    });

    remaining -= taxableInBand;

    if (band.limit !== Infinity) {
      runningStart += band.limit;
    }
  }

  return {
    totalTax,
    breakdown,
  };
}

// --------------------
// MAIN CALCULATION
// --------------------
function calculateTaxableIncome() {
  hasCalculated.value = false;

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

  const netTaxableIncome =
    totalTaxableIncomePortion.value - totalGrantedReliefPortion.value;

  taxableIncome.value = netTaxableIncome < 0 ? 0 : netTaxableIncome;

  const taxResult = calculateTaxFromBands(taxableIncome.value);

  totalTaxPayable.value = taxResult.totalTax;
  taxBreakdown.value = taxResult.breakdown;

  effectiveTaxRate.value =
    taxableIncome.value > 0
      ? (totalTaxPayable.value / taxableIncome.value) * 100
      : 0;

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

function runAutoCalculation() {
  if (calculationTimer) {
    clearTimeout(calculationTimer);
  }

  if (!hasInputData.value) {
    isCalculating.value = false;
    resetCalculatedState();
    return;
  }

  hasCalculated.value = false;
  isCalculating.value = true;

  calculationTimer = setTimeout(() => {
    normalizeAllInputs();
    calculateTaxableIncome();
    isCalculating.value = false;
    calculationTimer = null;
  }, 1500);
}

// --------------------
// LOCAL STORAGE HELPERS
// --------------------
function saveToLocalStorage() {
  const data = {
    incomes: incomes.map((income) => ({
      label: income.label,
      description: income.description,
      value: income.value,
      index: income.index,
    })),
    reliefs: reliefs.map((relief) => ({
      label: relief.label,
      value: relief.value,
      index: relief.index,
    })),
    showDescriptions: showDescriptions.value,
    isFirstOn: isFirstOn.value,

    hasCalculated: hasCalculated.value,
    totalIncome: totalIncome.value,
    totalRelief: totalRelief.value,
    totalTaxableIncomePortion: totalTaxableIncomePortion.value,
    totalGrantedReliefPortion: totalGrantedReliefPortion.value,
    taxableIncome: taxableIncome.value,
    totalTaxPayable: totalTaxPayable.value,
    effectiveTaxRate: effectiveTaxRate.value,
    taxBreakdown: taxBreakdown.value,
    calculatedIncomes: calculatedIncomes.value,
    calculatedReliefs: calculatedReliefs.value,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  try {
    const data = JSON.parse(saved);

    showDescriptions.value = data.showDescriptions || false;
    isFirstOn.value = data.isFirstOn || false;

    if (data.incomes?.length) {
      data.incomes.forEach((savedIncome) => {
        const idx = incomeOptions.findIndex(
          (option) => option.label === savedIncome.label,
        );

        if (idx !== -1) {
          const option = incomeOptions.splice(idx, 1)[0];

          incomes.push({
            ...option,
            description: savedIncome.description || "",
            value: savedIncome.value || "",
          });
        }
      });
    }

    if (data.reliefs?.length) {
      data.reliefs.forEach((savedRelief) => {
        const idx = reliefOptions.findIndex(
          (option) => option.label === savedRelief.label,
        );

        if (idx !== -1) {
          const option = reliefOptions.splice(idx, 1)[0];

          reliefs.push({
            ...option,
            value: savedRelief.value || "",
          });
        }
      });
    }

    hasCalculated.value = data.hasCalculated || false;
    totalIncome.value = data.totalIncome || 0;
    totalRelief.value = data.totalRelief || 0;
    totalTaxableIncomePortion.value = data.totalTaxableIncomePortion || 0;
    totalGrantedReliefPortion.value = data.totalGrantedReliefPortion || 0;
    taxableIncome.value = data.taxableIncome || 0;
    totalTaxPayable.value = data.totalTaxPayable || 0;
    effectiveTaxRate.value = data.effectiveTaxRate || 0;
    taxBreakdown.value = data.taxBreakdown || [];
    calculatedIncomes.value = data.calculatedIncomes || [];
    calculatedReliefs.value = data.calculatedReliefs || [];
  } catch (error) {
    console.error("Failed to load tax app data from localStorage:", error);
  }
}

// --------------------
// FORMATTERS
// --------------------
function formatCurrency(value) {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

// --------------------
// LIFECYCLE
// --------------------
onMounted(() => {
  loadFromLocalStorage();
  isHydrating.value = false;
});

// --------------------
// WATCHERS
// --------------------
watch(
  [incomes, reliefs],
  () => {
    if (isHydrating.value) return;
    runAutoCalculation();
  },
  { deep: true },
);

watch(
  [
    incomes,
    reliefs,
    showDescriptions,
    isFirstOn,
    hasCalculated,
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
  ],
  () => {
    saveToLocalStorage();
  },
  { deep: true },
);
</script>

<style lang="scss">
// description toggle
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

.main {
  min-height: calc(100vh - 130px);
  padding: 64px 80px;
  background-color: var(--bg-alt);
  display: flex;
  flex-direction: column;
  gap: 28px;
  position: relative;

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

    .tip-heading {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
    }

    h3 {
      font-size: 14px;
      color: #a6a6a6;
      font-weight: 500;
    }

    .icon {
      cursor: pointer;
    }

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

.income,
.relief {
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.income {
  .dropdown-selection {
    z-index: 10;
  }
}

.relief {
  .dropdown-selection {
    z-index: 9;
  }
}

.heading-click {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.streams,
.reliefs {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.select-income,
.select-relief {
  border: 1px solid var(--border);
  border-radius: 99px;
  font-size: 15px;
  font-weight: 500;
  background-color: var(--bg-main);
  padding: 10px 14px;
  width: fit-content;
}

.dropdown-selection {
  position: relative;

  .select-income,
  .select-relief {
    position: relative;
  }

  .income-options,
  .relief-options {
    position: absolute;
    background-color: var(--bg-main);
    margin: 8px;
    padding: 4px;
    border-radius: 12px;
    box-shadow: 0px 4px 8px -2px rgba(18, 127, 101, 0.12);

    ul {
      padding: 0px;
      margin: 0px;

      li {
        list-style: none;
        padding: 10px 14px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 500;
      }
    }
  }
}

.reliefs {
  padding: 20px;

  .amount-calc {
    width: 100%;
  }
}

.option-item:hover {
  border-radius: 8;
  background-color: var(--bg-alt);
}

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

.calculate-tax {
  padding: 10px 20px;
  background-color: var(--brand);
  color: var(--text-alt);
  font-weight: 500;
  border-radius: 24px;
  border: none;
}

.calculate-tax.disabled {
  background-color: #dfdfdf;
  cursor: not-allowed;
}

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
  border-radius: 12px 12px 0px 0px;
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

button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
}

.bracket-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0px;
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

.hide-border {
  border-bottom: none;
}

.rotate {
  transform: rotate(180deg);
  transition: transform 0.3s ease;
}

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
  }
}
</style>
