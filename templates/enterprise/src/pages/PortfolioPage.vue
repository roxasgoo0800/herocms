<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

const activeSector = ref<string>('all');
const activeService = ref<string>('all');

const filteredCases = computed(() =>
  cms.caseStudies.filter(cs => {
    const matchSector = activeSector.value === 'all' || cs.sectorId === activeSector.value;
    const matchService =
      activeService.value === 'all' || cs.serviceSlugs.includes(activeService.value);
    return matchSector && matchService;
  })
);

function resetFilters() {
  activeSector.value = 'all';
  activeService.value = 'all';
}
</script>

<template>
  <section class="section-block" data-cms-id="section_portfolio">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Studi Kasus & Referensi' }]" />

      <div class="section-header-split">
        <div>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
            <span class="mono-label">ARSIP STUDI KASUS ARSITEKTUR</span>
            <span class="status-tag status-tag--amber">SKENARIO REFERENSI TERANONIMISASI</span>
          </div>
          <h1
            class="display-title"
            style="margin-top: 10px;"
            data-cms-child="section_portfolio_heading"
            data-cms-field="content.title"
          >
            Bedah Implementasi &amp; Keputusan Arsitektur
          </h1>
        </div>
        <div>
          <p class="lead-copy">
            Seluruh studi kasus disajikan sebagai skenario referensi arsitektur yang menggambarkan permasalahan nyata, keputusan teknis (ADR), serta target hasil kualitatif tanpa melanggar kerahasiaan NDA klien.
          </p>
        </div>
      </div>

      <div class="surface-card" style="margin-bottom: 36px; padding: 24px;">
        <div class="two-col-grid">
          <div>
            <span class="mono-label" style="margin-bottom: 8px;">FILTER SEKTOR INDUSTRI</span>
            <div class="filter-tabs" style="margin-bottom: 0;" role="group" aria-label="Filter sektor studi kasus">
              <button
                type="button"
                class="filter-tab-btn"
                :aria-pressed="activeSector === 'all' ? 'true' : 'false'"
                @click="activeSector = 'all'"
              >
                Semua Sektor ({{ cms.caseStudies.length }})
              </button>
              <button
                v-for="ind in cms.industries"
                :key="ind.id"
                type="button"
                class="filter-tab-btn"
                :aria-pressed="activeSector === ind.id ? 'true' : 'false'"
                @click="activeSector = ind.id"
              >
                {{ ind.name.split('&')[0]?.trim() }}
              </button>
            </div>
          </div>

          <div>
            <span class="mono-label" style="margin-bottom: 8px;">FILTER LAYANAN ARSITEKTUR</span>
            <div class="filter-tabs" style="margin-bottom: 0;" role="group" aria-label="Filter layanan studi kasus">
              <button
                type="button"
                class="filter-tab-btn"
                :aria-pressed="activeService === 'all' ? 'true' : 'false'"
                @click="activeService = 'all'"
              >
                Semua Layanan
              </button>
              <button
                v-for="srv in cms.services"
                :key="srv.slug"
                type="button"
                class="filter-tab-btn"
                :aria-pressed="activeService === srv.slug ? 'true' : 'false'"
                @click="activeService = srv.slug"
              >
                {{ srv.shortTitle }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredCases.length > 0" class="two-col-grid">
        <article
          v-for="cs in filteredCases"
          :key="cs.slug"
          class="case-visual-card"
        >
          <div class="case-media-box">
            <img :src="cs.coverImage" :alt="cs.coverAlt" width="800" height="500" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
              <span class="status-tag">{{ cs.sectorLabel }}</span>
              <span class="status-tag status-tag--amber">SKENARIO REFERENSI</span>
              <span class="mono-label">{{ cs.code }}</span>
            </div>
            <h2 class="subsection-title">{{ cs.title }}</h2>
            <p class="meta-copy" style="font-weight: 600;">{{ cs.clientDescriptor }}</p>
            <p class="body-copy">{{ cs.summary }}</p>

            <div class="spec-panel" style="margin-top: 8px;">
              <div class="spec-row">
                <span class="spec-key">JENIS PENUGASAN</span>
                <span class="spec-val">{{ cs.engagementType }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">DURASI PROGRAM</span>
                <span class="spec-val">{{ cs.duration }}</span>
              </div>
            </div>

            <div style="margin-top: auto; padding-top: 14px; display: flex; justify-content: space-between; align-items: center;">
              <RouterLink :to="`/case-studies/${cs.slug}`" class="btn-primary btn-sm">
                <span>Baca Bedah Arsitektur</span>
                <EnterpriseIcon name="arrow-right" :size="14" />
              </RouterLink>
              <RouterLink :to="`/consultation?sector=${cs.sectorId}`" class="text-arrow-link">
                <span>Diskusikan Skenario Serupa</span>
              </RouterLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">FILTER TIDAK COCOK</span>
        <h2 class="subsection-title" style="margin-top: 8px;">Tidak Ada Studi Kasus untuk Kombinasi Filter Ini</h2>
        <p class="body-copy" style="margin: 8px auto 18px;">
          Silakan atur ulang filter sektor atau layanan untuk melihat seluruh skenario referensi arsitektur.
        </p>
        <div>
          <button type="button" class="btn-primary" @click="resetFilters">Reset Filter</button>
        </div>
      </div>
    </div>
  </section>
</template>
