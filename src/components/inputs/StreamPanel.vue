<template>
  <!-- Unified input panel used for both "Income Stream" and "Relief and Deductions". -->
  <!-- The `showDescriptions` prop and `heading` slot allow income-specific behaviour -->
  <!-- without duplicating the panel layout. -->
  <div class="stream-panel">
    <div class="heading">
      <h3 class="title">{{ title }}</h3>
      <!-- Optional slot: income panel passes in the description toggle; relief panel leaves it empty -->
      <slot name="heading-action" />
    </div>

    <div class="streams">
      <div v-for="(item, index) in items" :key="index" class="input-block">
        <!-- Label + tooltip row -->
        <div class="label-info">
          <label class="input-label">{{ item.label }}</label>
          <TooltipIcon :text="item.tooltipText" />
        </div>

        <!-- Input row: optional description field + amount input + remove icon -->
        <div class="input-details">
          <input
            v-if="showDescriptions"
            v-model="item.description"
            placeholder="Add description"
            class="income-description"
          />

          <AmountInput
            v-model="item.value"
            :show-description="showDescriptions"
            @blur="$emit('item-change', item)"
          />

          <Trash
            :size="16"
            color="#A6A6A6"
            :stroke-width="1.5"
            absoluteStrokeWidth
            class="remove-icon"
            @click="$emit('remove', item)"
          />
        </div>
      </div>

      <!-- "Add …" dropdown at the bottom of the item list -->
      <DropdownList
        :options="options"
        :label="addLabel"
        :is-open="isDropdownOpen"
        @toggle="$emit('toggle-dropdown')"
        @select="$emit('add', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { Trash } from "lucide-vue-next";
import TooltipIcon from "@/components/shared/TooltipIcon.vue";
import AmountInput from "@/components/inputs/AmountInput.vue";
import DropdownList from "@/components/shared/DropdownList.vue";

defineProps({
  /** Section heading, e.g. "Income Stream" or "Relief and Deductions" */
  title: { type: String, required: true },
  /** Active rows currently displayed in the panel */
  items: { type: Array, required: true },
  /** Remaining options available in the "add" dropdown */
  options: { type: Array, required: true },
  /** Label for the add-item button */
  addLabel: { type: String, required: true },
  /** Whether the add-item dropdown is currently open */
  isDropdownOpen: { type: Boolean, default: false },
  /** Whether to show the description text field next to each amount input */
  showDescriptions: { type: Boolean, default: false },
});

defineEmits([
  "add", // User selected an option from the dropdown — emits the option object
  "remove", // User clicked the trash icon — emits the item object
  "item-change", // Input blurred — emits the item so the parent can recalculate
  "toggle-dropdown", // User clicked the add button
]);
</script>
