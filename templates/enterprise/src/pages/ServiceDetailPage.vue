<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const router = useRouter();
const cms = useCmsStore();

const initialSlug = computed(() =>
  String(route.params.slug || route.query.service || cms.services[0]?.slug || 'cloud-foundation')
);

const activeSpec = computed(
  () => cms.services.find(s => s.slug === initialSlug.value) || cms.services[0]
);

const openFaqIdx = ref<number | null>(0);
const scopeSavedNotice = ref(false);

function selectService(slug: string) {
  openFaqIdx.value = 0;
  void router.push(`/services/${slug}/`);
}

function downloadScopeBriefTxt() {
  const s = activeSpec.value;
  if (!s) return;
  const lines = [
    `${cms.brandName} - Ringkasan Spesifikasi Layanan`,
    `Kode: ${s.code}`,
    `Layanan: ${s.title}`,
    `Kategori: ${s.categoryLabel}`,
    `Estimasi Durasi: ${s.timeline}`,
    `Model Keterlibatan: ${s.engagementModel}`,
    '',
    'Ringkasan:',
    s.overview,
    '',
    'Prasyarat Klien:',
    ...s.prerequisites.map((p, idx) => `${idx + 1}. ${p}`),
    '',
    'Daftar Artefak Serah Terima:',
    ...s.deliverables.map((d, idx) => `${idx + 1}. ${d}`),
    '',
    `Kontak Resmi: ${cms.contactInfo.email} | ${cms.contactInfo.phone}`
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${s.code.toLowerCase()}-${s.slug}-lingkup.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  scopeSavedNotice.value = true;
  window.setTimeout(() => {
    scopeSavedNotice.value = false;
  }, 2400);
}

function syncServiceJsonLd() {
  if (typeof document === 'undefined' || !activeSpec.value) return;
  const s = activeSpec.value;
  document.title = `${s.title} | ${cms.brandName}`;
  let scriptEl = document.getElementById('ent-service-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'ent-service-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.title,
    serviceType: s.categoryLabel,
    description: s.summary,
    provider: {
      '@type': 'Organization',
      name: cms.brandName
    }
  });
}

watch(activeSpec, () => syncServiceJsonLd(), { immediate: true });
onUnmounted(() => {
  document.getElementById('ent-service-jsonld')?.remove();
});
</script>

<template>
  <section id="service-detail-mount" class="section-block" data-cms-id="section_service_detail">
    <div class="container">
      <EnterpriseBreadcrumbs
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Katalog Layanan', to: '/services/' },
          { label: activeSpec?.code || 'Spesifikasi Layanan' }
        ]"
      />

      <div class="filter-tabs" role="group" aria-label="Pilih Spesifikasi Layanan">
        <button
          v-for="srv in cms.services"
          :key="srv.slug"
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSpec?.slug === srv.slug ? 'true' : 'false'"
          @click="selectService(srv.slug)"
        >
          {{ srv.code }} &bull; {{ srv.categoryLabel }}
        </button>
      </div>

      <div v-if="activeSpec" class="two-col-asymmetric">
        <div style="display: grid; gap: 24px;">
          <div class="surface-card">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span id="detail-code" class="status-tag">{{ activeSpec.code }} • {{ activeSpec.categoryLabel }}</span>
              <span class="mono-label">{{ activeSpec.scopeFocus }}</span>
            </div>
            <h1 id="detail-title" class="section-title">{{ activeSpec.title }}</h1>
            <p id="detail-summary" class="lead-copy">{{ activeSpec.summary }}</p>
            <p class="body-copy">{{ activeSpec.overview }}</p>

            <div style="padding-top: 14px; border-top: 1px solid var(--border-subtle); display: grid; gap: 8px;">
              <p class="body-copy"><strong>Cocok Untuk:</strong> {{ activeSpec.idealFor }}</p>
              <p class="body-copy"><strong>Estimasi Durasi:</strong> <span id="detail-timeline">{{ activeSpec.timeline }}</span></p>
              <p class="body-copy"><strong>Model Keterlibatan:</strong> <span id="detail-model">{{ activeSpec.engagementModel }}</span></p>
            </div>

            <div class="hero-actions" style="margin-top: 8px;">
              <RouterLink :to="`/consultation/?service=${activeSpec.slug}`" class="btn-primary">
                <span>Ajukan Konsultasi Layanan Ini</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <button type="button" class="btn-secondary" @click="downloadScopeBriefTxt">
                <EnterpriseIcon name="download" :size="16" />
                <span>{{ scopeSavedNotice ? 'Berkas Lingkup Diunduh (.txt)' : 'Unduh Ringkasan Lingkup (.txt)' }}</span>
              </button>
            </div>
          </div>

          <div v-if="activeSpec.faqs.length > 0" class="surface-card">
            <span class="mono-label">PERTANYAAN TEKNIS LAYANAN</span>
            <h2 class="card-title">Klarifikasi Ruang Lingkup</h2>
            <div class="faq-accordion">
              <div v-for="(faq, fIdx) in activeSpec.faqs" :key="faq.q" class="faq-item">
                <button
                  type="button"
                  class="faq-trigger"
                  :aria-expanded="openFaqIdx === fIdx ? 'true' : 'false'"
                  :aria-controls="`srv-faq-${fIdx}`"
                  @click="openFaqIdx = openFaqIdx === fIdx ? null : fIdx"
                >
                  <span>{{ faq.q }}</span>
                  <EnterpriseIcon name="chevron-down" :size="16" />
                </button>
                <div v-if="openFaqIdx === fIdx" :id="`srv-faq-${fIdx}`" class="faq-panel">
                  {{ faq.a }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside style="display: grid; gap: 20px;">
          <div class="spec-panel spec-panel--sticky">
            <span class="mono-label">DAFTAR ARTEFAK SERAH TERIMA</span>
            <h2 class="card-title" style="margin-top: 6px; margin-bottom: 10px;">Deliverables Proyek</h2>
            <ul id="detail-deliverables">
              <li v-for="(item, idx) in activeSpec.deliverables" :key="idx" class="spec-row">
                <span class="spec-key">0{{ idx + 1 }}</span>
                <span class="spec-val" style="text-align: left; font-weight: 600;">{{ item }}</span>
              </li>
            </ul>

            <div v-if="activeSpec.prerequisites.length > 0" style="margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--border-subtle);">
              <span class="mono-label">PRASYARAT TIM KLIEN</span>
              <ul style="display: grid; gap: 8px; margin-top: 10px;">
                <li v-for="(pre, pIdx) in activeSpec.prerequisites" :key="pIdx" class="meta-copy">
                  &bull; {{ pre }}
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>
