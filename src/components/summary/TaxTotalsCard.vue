<template>
  <!-- Hero card showing total tax payable and the effective tax rate badge. -->
  <div class="total-tax">
    <img src="@/assets/cubes.svg" alt="" aria-hidden="true" />
    <h6 class="total-tp">Total Tax Payable</h6>
    <p class="tax-payable">
      <span class="currency">₦</span>{{ formatCurrency(totalTaxPayable) }}
    </p>
    <div class="tr-block">
      <h6 class="effective-tr">Effective Tax Rate</h6>
      <div class="tax-rate">
        <p>{{ formatPercent(effectiveTaxRate) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatCurrency, formatPercent } from "@/utils/formatters";

defineProps({
  totalTaxPayable: { type: Number, default: 0 },
  effectiveTaxRate: { type: Number, default: 0 },
});
</script>
