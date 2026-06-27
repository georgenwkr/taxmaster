<template>
  <!-- Add-item dropdown. Hidden entirely when there are no options left to add. -->
  <div v-if="options.length > 0" class="dropdown-selection">
    <button class="dropdown-trigger" @click="$emit('toggle')">
      {{ label }}
      <ChevronDown
        :size="16"
        color="#A6A6A6"
        :stroke-width="1.5"
        absoluteStrokeWidth
        :class="{ rotate: isOpen }"
      />
    </button>

    <div v-if="isOpen" class="dropdown-menu">
      <ul>
        <li
          v-for="(option, idx) in options"
          :key="idx"
          class="option-item"
          @click="$emit('select', option)"
        >
          {{ option.label }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ChevronDown } from "lucide-vue-next";

defineProps({
  /** List of option objects, each with at minimum a `label` string */
  options: { type: Array, required: true },
  /** Button label text, e.g. "Add income stream" */
  label: { type: String, required: true },
  /** Whether the dropdown menu is currently open */
  isOpen: { type: Boolean, default: false },
});

defineEmits([
  "toggle", // User clicked the trigger button
  "select", // User clicked an option — emits the full option object
]);
</script>
