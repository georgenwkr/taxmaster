<template>
  <div class="overlay" @click="closeModal">
    <div class="download-modal" @click.stop>
      <div class="modal-heading">
        <h3>Enter Personal Details</h3>
        <X
          :size="16"
          color="#0A0A0A"
          :stroke-width="1.5"
          absoluteStrokeWidth
          @click="closeModal"
          style="cursor: pointer"
        />
      </div>

      <div class="modal-content">
        <div class="input-item">
          <label class="input-label">Full Name</label>
          <input
            v-model="form.name"
            placeholder="e.g. John Smith"
            class="input"
          />
        </div>

        <div class="input-item">
          <label class="input-label">Address</label>
          <input
            v-model="form.address"
            placeholder="e.g. 321 Allen Avenue, Ikeja"
            class="input"
          />
        </div>

        <div class="input-item">
          <label class="input-label">TIN</label>
          <input
            v-model="form.tin"
            placeholder="e.g. 9182736450"
            class="input"
          />
        </div>

        <div class="input-item">
          <label class="input-label">Tax Year</label>
          <input
            v-model="form.taxYear"
            placeholder="e.g. 2025/26"
            class="input"
          />
        </div>
      </div>

      <div class="modal-actions">
        <button class="download-summary" @click="handleDownload">
          Download Summary
        </button>
      </div>

      <SummaryPdf
        :income-items="incomeItems"
        :relief-items="reliefItems"
        :taxable-income="taxableIncome"
        :tax-breakdown="taxBreakdown"
        :total-tax-due="totalTaxDue"
        :trigger-download="isDownloading"
        :taxpayer-data="form"
        @downloaded="handleDownloadComplete"
        class="disappear"
      />
    </div>
  </div>
</template>

<script setup>
import { X } from "lucide-vue-next";
import SummaryPdf from "./SummaryPdf.vue";
import { ref } from "vue";

// 1. Move defineProps to the top level (outside any functions)
defineProps({
  incomeItems: {
    type: Array,
    required: true,
    default: () => [],
  },
  reliefItems: {
    type: Array,
    required: true,
    default: () => [],
  },
  taxableIncome: {
    type: Number,
    required: true,
    default: 0,
  },
  taxBreakdown: {
    type: Array,
    required: true,
    default: () => [],
  },
  totalTaxDue: {
    type: Number,
    required: true,
    default: 0,
  },
});

const emit = defineEmits(["close"]);
const isDownloading = ref(false); // Track download trigger state

// Created reactive object to store the modal inputs
const form = ref({
  name: "",
  address: "",
  tin: "",
  taxYear: "",
});

function closeModal() {
  emit("close");
}

function handleDownload() {
  // Fire the trigger to start the PDF generation inside SummaryPdf
  isDownloading.value = true;
}

function handleDownloadComplete() {
  // Reset the trigger and close modal after the PDF generation completes
  isDownloading.value = false;
  closeModal();
}
</script>

<style lang="scss">
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  background: rgba(0, 0, 0, 0.267);
  z-index: 999;

  animation: fadeIn 0.2s ease;

  .download-modal {
    z-index: 1000;
    width: 500px;
    overflow: hidden;
    border-radius: var(--radius);
    background-color: var(--bg-main);
  }
}

.disappear {
  display: none;
}

.modal-heading {
  padding: 16px 20px;
  background-color: var(--bg-alt);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border);

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text);
  }
}

.modal-content {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  .input-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .input {
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 12px;
    font-size: 15px;
    font-weight: 500;
    color: var(--text);
    max-height: 45px;
  }
}

.modal-actions {
  display: flex;
  justify-content: end;
  padding: 16px 20px;
  border-top: 1px solid var(--border);

  .download-summary {
    padding: 10px 20px;
    background-color: var(--brand);
    color: var(--text-alt);
    font-size: 15px;
    font-weight: 500;
    border-radius: 24px;
    border: none;
    cursor: pointer;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
