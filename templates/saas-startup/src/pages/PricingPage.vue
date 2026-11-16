<script setup lang="ts">
import { computed, ref } from 'vue';

const billingCycle = ref<'monthly' | 'annual'>('monthly');
const nodeCount = ref(3);

const openFaq = ref<Record<string, boolean>>({
  'faq-1': true,
  'faq-2': false
});

const totalFormatted = computed(() => {
  const perNode = billingCycle.value === 'annual' ? 55000 : 69000;
  return `Rp ${(nodeCount.value * perNode).toLocaleString('id-ID')} / bulan`;
});

function toggleFaq(id: string) {
  openFaq.value[id] = !openFaq.value[id];
}
</script>

<template>
  <section class="section-block" data-cms-id="section_pricing">
    <div class="container two-col-grid">
      <div class="surface-box">
        <h1 class="saas-heading">Kalkulator Kuota Kontainer</h1>
        <p class="body-copy">Sesuaikan jumlah kontainer aktif untuk menghitung estimasi biaya per bulan.</p>

        <div class="tab-row" role="group" aria-label="Periode Tagihan">
          <button
            type="button"
            class="tab-btn"
            data-billing-cycle="monthly"
            :aria-pressed="billingCycle === 'monthly' ? 'true' : 'false'"
            @click="billingCycle = 'monthly'"
          >
            Bulanan
          </button>
          <button
            type="button"
            class="tab-btn"
            data-billing-cycle="annual"
            :aria-pressed="billingCycle === 'annual' ? 'true' : 'false'"
            @click="billingCycle = 'annual'"
          >
            Tahunan (Hemat 20%)
          </button>
        </div>

        <label for="node-count-slider" style="font-weight: 700;">
          Jumlah Kontainer: <span id="node-count-label">{{ nodeCount }} Kontainer</span>
        </label>
        <input id="node-count-slider" v-model.number="nodeCount" type="range" min="1" max="15" />

        <div style="margin-top: 8px;">
          <span class="body-copy">Estimasi Biaya:</span>
          <strong id="pricing-total-label" style="display:block; font-size:1.5rem; color:var(--accent);">
            {{ totalFormatted }}
          </strong>
        </div>

        <RouterLink to="/contact/" class="btn-primary" style="width:fit-content; margin-top:8px;">
          Ajukan Aktivasi Kuota
        </RouterLink>
      </div>

      <div style="display:grid; gap:12px;">
        <h2 class="card-title">Pertanyaan Teknis</h2>
        <div class="accordion-item">
          <button
            type="button"
            class="accordion-btn"
            data-faq-toggle
            :aria-expanded="openFaq['faq-1'] ? 'true' : 'false'"
            aria-controls="faq-1"
            @click="toggleFaq('faq-1')"
          >
            <span>Apakah setiap kontainer memiliki batas RAM terpisah?</span>
            <span>{{ openFaq['faq-1'] ? '-' : '+' }}</span>
          </button>
          <div id="faq-1" class="accordion-body" :hidden="!openFaq['faq-1']">
            Ya, setiap kontainer mendapatkan jatah 256 MB RAM dan 0.5 vCPU melalui Linux cgroups v2.
          </div>
        </div>

        <div class="accordion-item">
          <button
            type="button"
            class="accordion-btn"
            data-faq-toggle
            :aria-expanded="openFaq['faq-2'] ? 'true' : 'false'"
            aria-controls="faq-2"
            @click="toggleFaq('faq-2')"
          >
            <span>Bisakah saya mengganti template tanpa kehilangan cadangan lama?</span>
            <span>{{ openFaq['faq-2'] ? '-' : '+' }}</span>
          </button>
          <div id="faq-2" class="accordion-body" :hidden="!openFaq['faq-2']">
            Setiap penerapan template baru menyimpan snapshot direktori publik sebelumnya agar dapat dipulihkan via endpoint rollback.
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
