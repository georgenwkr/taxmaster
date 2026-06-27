<template>
  <div class="page-wrap">
    <div class="top-actions no-print">
      <button class="download-btn" @click="downloadPDF">Download PDF</button>
    </div>

    <div class="tax-document" ref="pdfContent">
      <div class="document-inner">
        <h1 class="document-title">Personal Income Tax Computation</h1>

        <div class="info-grid">
          <div class="info-item">
            <p class="info-label">Name</p>
            <p class="info-value">{{ taxpayerData.name || "N/A" }}</p>
          </div>
          <div class="info-item">
            <p class="info-label">Address</p>
            <p class="info-value">{{ taxpayerData.address || "N/A" }}</p>
          </div>
          <div class="info-item">
            <p class="info-label">Tax Identification Number (TIN)</p>
            <p class="info-value">{{ taxpayerData.tin || "N/A" }}</p>
          </div>
          <div class="info-item">
            <p class="info-label">Tax Year</p>
            <p class="info-value">{{ taxpayerData.taxYear || "N/A" }}</p>
          </div>
        </div>

        <div class="divider"></div>

        <div class="table-card">
          <table class="tax-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Amount</th>
                <th>Rate</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              <tr class="section-row">
                <td colspan="4">Income</td>
              </tr>
              <tr v-for="(item, index) in incomeItems" :key="`income-${index}`">
                <td class="income-data">
                  <p class="table-label">{{ item.label }}</p>
                  <p class="label-description">{{ item.description }}</p>
                </td>
                <td></td>
                <td></td>
                <td>{{ formatCurrency(item.calculatedValue) }}</td>
              </tr>

              <tr class="section-row">
                <td colspan="4">Less Relief</td>
              </tr>
              <tr v-for="(item, index) in reliefItems" :key="`relief-${index}`">
                <td>{{ item.label }}</td>
                <td></td>
                <td></td>
                <td>{{ formatCurrency(item.calculatedValue) }}</td>
              </tr>

              <tr class="summary-row">
                <td>Taxable Income</td>
                <td></td>
                <td></td>
                <td>{{ formatCurrency(taxableIncome) }}</td>
              </tr>

              <tr class="section-row">
                <td colspan="4">Tax Breakdown</td>
              </tr>
              <tr v-for="(item, index) in taxBreakdown" :key="`tax-${index}`">
                <td>{{ item.label }}</td>
                <td>{{ formatCurrency(item.taxableAmount) }}</td>
                <td>@ {{ item.rate * 100 }}%</td>
                <td>{{ formatCurrency(item.taxAmount) }}</td>
              </tr>

              <tr class="summary-row total-tax-row">
                <td>Total Tax Due</td>
                <td></td>
                <td></td>
                <td>{{ formatCurrency(totalTaxDue) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import html2pdf from "html2pdf.js";

// FIX: Assigned defineProps to the variable 'props'
const props = defineProps({
  incomeItems: { type: Array, required: true },
  reliefItems: { type: Array, required: true },
  taxableIncome: { type: Number, required: true },
  taxBreakdown: { type: Array, required: true },
  totalTaxDue: { type: Number, required: true },
  triggerDownload: { type: Boolean, default: false },
  // Register the taxpayerData object prop
  taxpayerData: {
    type: Object,
    default: () => ({ name: "", address: "", tin: "", taxYear: "" }),
  },
});

const emit = defineEmits(["downloaded"]);
const pdfContent = ref(null);

const taxpayer = {
  name: "Tax Payer",
  address: "1 Alhaji Tinubu Way, Lekki, Lagos",
  tin: "00193093232",
  taxYear: "2025 - 2026",
};

function formatCurrency(value) {
  const cleanValue =
    typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
  const finalNum = Number.isFinite(cleanValue) ? cleanValue : 0;

  const formattedNumber = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(finalNum);

  return `N${formattedNumber}`;
}

// Watch the prop and run the download function when true
watch(
  () => props.triggerDownload,
  (newVal) => {
    if (newVal === true) {
      downloadPDF();
    }
  },
);

function downloadPDF() {
  const element = pdfContent.value;
  if (!element) return;

  const options = {
    margin: [32, 0, 60, 0],
    filename: "personal-income-tax-computation.pdf",
    image: { type: "jpeg", quality: 1 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      top: 0,
      scrollX: 0,
      scrollY: 0,
      backgroundColor: "#ffffff",
    },
    jsPDF: { unit: "px", format: [768, 1086], orientation: "portrait" },
    pagebreak: { mode: ["css", "legacy"] },
  };

  html2pdf()
    .set(options)
    .from(element)
    .toPdf()
    .get("pdf")
    .then(function (pdf) {
      const totalPages = pdf.internal.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(12);
        pdf.setTextColor(150);

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const xPosition = pageWidth / 2;
        const yPosition = pageHeight - 20;

        pdf.text("Powered by TaxMaster", xPosition, yPosition, {
          align: "center",
        });
      }
    })
    .save()
    .then(() => {
      emit("downloaded");
    });
}
</script>

<style scoped>
* {
  font-family: "Inter", sans-serif;
}

.page-wrap {
  font-family: "Inter", sans-serif;
  min-height: 100vh;
  background: #e3e3e3;
  padding: 24px;
  box-sizing: border-box;
}

.top-actions {
  width: 768px;
  margin: 0 auto 20px;
  display: flex;
  justify-content: flex-end;
}

.download-btn {
  border: none;
  background: #0f8b6d;
  color: #ffffff;
  padding: 12px 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.download-btn:hover {
  opacity: 0.92;
}

.tax-document {
  width: 768px;
  min-height: auto;
  overflow: hidden;
  margin: 0 auto;
  background: #ffffff;
  color: #222222;
  box-sizing: border-box;
  font-family: Inter, Arial, sans-serif;
}

.document-inner {
  padding: 0px 32px 20px 32px;
  box-sizing: border-box;
}

.document-title {
  margin: 0;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #1f1f1f;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 72px;
  row-gap: 18px;
  margin-top: 52px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  color: #7a7a7a;
  font-weight: 500;
}

.info-value {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: #2b2b2b;
  font-weight: 500;
}

.divider {
  width: 100%;
  height: 1px;
  background: #ebebeb;
  margin: 26px 0 32px;
}

.table-card {
  border: 1px solid #dddddd;
  border-radius: 4px;
  overflow: hidden;
  background: #f7f7f7;
  margin-bottom: 0;
}

.tax-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.tax-table tbody tr {
  page-break-inside: avoid;
  break-inside: avoid;
}

.tax-table thead th {
  background: #11876a;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  padding: 12px 16px;
  text-align: left;
  vertical-align: middle;
}

.label-description {
  font-size: 10.5px;
  color: #6d6d6d;
}

.tax-table thead th:nth-child(1) {
  width: 50%;
}

.tax-table thead th:nth-child(2),
.tax-table thead th:nth-child(3),
.tax-table thead th:nth-child(4) {
  width: 20%;
  text-align: right;
}

.tax-table thead th:nth-child(4) {
  width: 28%;
}

.tax-table tbody td {
  border-top: 1px solid #dddddd;
  padding: 12px 16px;
  font-size: 11px;
  line-height: 1.25;
  color: #232323;
  background: #ffffff;
  vertical-align: middle;
}

.tax-table tbody td:nth-child(2),
.tax-table tbody td:nth-child(3),
.tax-table tbody td:nth-child(4) {
  text-align: right;
}

.section-row td {
  font-weight: 700;
  color: #1f1f1f;
  background: #f7f7f7;
}

.summary-row td {
  font-weight: 700;
  color: #1f1f1f;
}

.total-tax-row td {
  font-size: 12px;
}

.footer-text {
  margin: 255px 0 0;
  font-size: 14px;
  color: #777777;
  font-weight: 500;
}

@media (max-width: 820px) {
  .top-actions,
  .tax-document {
    width: 100%;
  }

  .document-inner {
    padding: 32px 20px 40px;
  }

  .document-title {
    font-size: 30px;
  }

  .info-grid {
    grid-template-columns: 1fr;
    column-gap: 0;
  }

  .tax-table {
    font-size: 12px;
  }

  .tax-table thead th,
  .tax-table tbody td {
    padding: 14px 12px;
  }

  .footer-text {
    margin-top: 80px;
  }
}
</style>
