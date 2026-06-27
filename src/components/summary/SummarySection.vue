<template>
  <!-- Collapsible card that shows a line-item breakdown of either incomes or reliefs. -->
  <!-- Used twice in the summary column: once for income, once for relief. -->
  <div class="ts-card">
    <div class="ts-heading">
      <!-- Clickable heading row toggles the breakdown list -->
      <div class="heading-click" @click="$emit('toggle')">
        <h4 class="heading-summary">{{ label }}</h4>
        <ChevronDown
          :size="16"
          color="#A6A6A6"
          :stroke-width="1.5"
          absoluteStrokeWidth
          :class="{ rotate: isOpen }"
        />
      </div>
      <p><span class="currency">₦</span>{{ formatCurrency(total) }}</p>
    </div>

    <!-- Line items — only shown when the section is expanded and data exists -->
    <div class="ts-summary" v-if="isOpen && hasCalculated && items.length > 0">
      <div v-for="(item, index) in items" :key="index" class="income-item">
        <div>
          <h5 class="income-name">{{ item.label }}</h5>
          <!-- Description is optional — only income items have it -->
          <p class="income-about" v-if="item.description">
            {{ item.description }}
          </p>
        </div>
        <p class="income-amount">
          <span class="currency">₦</span
          >{{ formatCurrency(item.calculatedValue) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ChevronDown } from "lucide-vue-next";
import { formatCurrency } from "@/utils/formatters";

defineProps({
  /** Heading text, e.g. "Total Income" or "Less Total Relief" */
  label: { type: String, required: true },
  /** Formatted subtotal to show beside the heading */
  total: { type: Number, default: 0 },
  /** Line-item array — each entry must have `label`, `calculatedValue`, and optionally `description` */
  items: { type: Array, default: () => [] },
  /** Whether this card's breakdown list is currently visible */
  isOpen: { type: Boolean, default: false },
  /** Hides the breakdown until a calculation has run */
  hasCalculated: { type: Boolean, default: false },
});

defineEmits([
  "toggle", // User clicked the heading row to expand/collapse
]);
</script>
