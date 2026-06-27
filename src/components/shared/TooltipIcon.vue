<template>
  <!-- Info icon that reveals a tooltip bubble on hover -->
  <div class="tooltip">
    <Info
      :size="12"
      color="#A6A6A6"
      :stroke-width="1.5"
      absoluteStrokeWidth
      @mouseenter="isVisible = true"
      @mouseleave="isVisible = false"
    />
    <div class="tip-info" v-show="isVisible">
      <p>{{ text }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Info } from "lucide-vue-next";

defineProps({
  /** The tooltip body text to display on hover */
  text: { type: String, required: true },
});

const isVisible = ref(false);
</script>
