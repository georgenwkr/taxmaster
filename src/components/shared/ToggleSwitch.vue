<template>
  <!-- Pill-style toggle switch. Emits 'change' on click; parent owns the state. -->
  <div class="toggle" :class="{ on: modelValue }" @click="$emit('change')">
    <div class="knob"></div>
  </div>
</template>

<script setup>
defineProps({
  /** Drives the on/off visual state */
  modelValue: { type: Boolean, required: true },
});

defineEmits(["change"]);
</script>
