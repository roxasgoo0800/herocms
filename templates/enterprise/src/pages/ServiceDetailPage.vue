<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ENTERPRISE_SERVICES } from '../data/enterprise-data';

const route = useRoute();
const router = useRouter();

const selectedSlug = ref<string>(
  String(route.query.service || ENTERPRISE_SERVICES[0].slug)
);

watch(
  () => route.query.service,
  val => {
    if (typeof val === 'string' && ENTERPRISE_SERVICES.some(s => s.slug === val)) {
      selectedSlug.value = val;
    }
  }
);

const activeSpec = computed(
  () => ENTERPRISE_SERVICES.find(s => s.slug === selectedSlug.value) || ENTERPRISE_SERVICES[0]
);

function selectService(slug: string) {
  selectedSlug.value = slug;
  void router.replace({ path: '/service-detail/', query: { service: slug } });
}
</script>

<template>
  <section id="service-detail-mount" class="section-block">
    <div class="container">
      <nav class="page-breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/">Beranda</RouterLink>
        <span>/</span>
        <RouterLink to="/services/">Layanan</RouterLink>
        <span>/</span>
        <span>Spesifikasi Detail</span>
      </nav>

      <div class="filter-tabs" role="group" aria-label="Pilih Layanan">
        <button
          v-for="srv in ENTERPRISE_SERVICES"
          :key="srv.slug"
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSpec.slug === srv.slug ? 'true' : 'false'"
          @click="selectService(srv.slug)"
        >
          {{ srv.code }} {{ srv.title.split('&')[0].trim() }}
        </button>
      </div>

      <div class="two-col-grid">
        <div class="surface-card">
          <span id="detail-code" class="status-tag">{{ activeSpec.code }}</span>
          <h1 id="detail-title" class="section-title">{{ activeSpec.title }}</h1>
          <p id="detail-summary" class="lead-copy">{{ activeSpec.summary }}</p>
          <div style="margin-top: 12px; display: grid; gap: 8px;">
            <p class="body-copy"><strong>Estimasi Durasi:</strong> <span id="detail-timeline">{{ activeSpec.timeline }}</span></p>
            <p class="body-copy"><strong>Model Keterlibatan:</strong> <span id="detail-model">{{ activeSpec.engagementModel }}</span></p>
          </div>
          <div class="hero-actions">
            <RouterLink to="/contact/" class="btn-primary">Ajukan Tinjauan Lingkup Kerja</RouterLink>
            <RouterLink to="/services/" class="btn-secondary">Kembali ke Katalog</RouterLink>
          </div>
        </div>

        <div class="spec-panel">
          <span class="mono-label">DAFTAR ARTEFAK SERAH TERIMA</span>
          <ul id="detail-deliverables" style="margin-top: 12px;">
            <li v-for="(item, idx) in activeSpec.deliverables" :key="idx" class="spec-row">
              <span class="spec-key">ARTEFAK</span>
              <span class="spec-val" style="text-align: left; font-weight: 600;">{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
