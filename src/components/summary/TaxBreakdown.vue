<template>
  <!-- Displays each tax band with its taxable amount and tax due. -->
  <div class="breakdown">
    <div class="tb-card">
      <div class="ts-heading">
        <h3 class="heading-summary">Tax Breakdown</h3>
      </div>

      <div class="ts-breakdown">
        <div
          v-for="(band, index) in bands"
          :key="index"
          class="breakdown-bracket"
          :class="{ 'hide-border': index === bands.length - 1 }"
        >
          <div class="bracket-details">
            <p class="bracket-name">
              {{ band.label }}
              <span class="rate">@ {{ band.rate * 100 }}%</span>
            </p>
            <p class="taxable-amount">
              taxable amount: <span class="currency">₦</span
              >{{ formatCurrency(band.taxableAmount) }}
            </p>
          </div>
          <p class="bracket-amount">
            <span class="currency">₦</span>{{ formatCurrency(band.taxAmount) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatCurrency } from "@/utils/formatters";

defineProps({
  /**
   * Array of band result objects from calculateTaxFromBands().
   * Each entry: { label, rate, taxableAmount, taxAmount }
   */
  bands: { type: Array, default: () => [] },
});
</script>
