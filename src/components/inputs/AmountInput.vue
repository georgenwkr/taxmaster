<template>
  <!-- ₦-prefixed input. Accepts numeric expressions (e.g. "500000 + 200000"). -->
  <!-- The `expand` modifier removes the fixed width so it fills its container. -->
  <div class="amount-calc" :class="{ expand: !showDescription }">
    <p class="currency">₦</p>
    <input
      type="text"
      placeholder="0"
      :value="modelValue"
      @keydown="onKeyDown"
      @input="$emit('update:modelValue', $event.target.value)"
      @blur="$emit('blur')"
      class="income-input"
    />
  </div>
</template>

<script setup>
import { onKeyDown } from "@/composables/useInputHandler";

defineProps({
  /** The raw string value of the input (v-model compatible) */
  modelValue: { type: String, default: "" },
  /** When true the input shrinks to 40% width to share space with the description field */
  showDescription: { type: Boolean, default: false },
});

defineEmits([
  "update:modelValue", // Standard v-model event
  "blur", // Forwarded so the parent can trigger calculation on blur
]);
</script>
