<script setup lang="ts">
import { computed, ref } from 'vue';
import type { CaseStudyRecord } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type SectorFilter = 'all' | CaseStudyRecord['sector'];
const activeSector = ref<SectorFilter>('all');
const searchQuery = ref('');

const filteredCases = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return cms.caseStudies.filter(cs => {
    const matchSector = activeSector.value === 'all' || cs.sector === activeSector.value;
    if (!matchSector) return false;
    if (!q) return true;
    const hay = [cs.title, cs.clientType, cs.sectorLabel, cs.challenge, cs.architecture, ...cs.stack]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
});

function resetFilters() {
  activeSector.value = 'all';
  searchQuery.value = '';
}
</script>

<template>
  <section class="section-block" data-cms-id="section_portfolio">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Arsip Studi Kasus' }]" />

      <span class="mono-label">{{ cms.caseStudiesHeader.kicker }}</span>
      <h1 class="display-title" style="margin-top: 8px;">{{ cms.caseStudiesHeader.title }}</h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Dokumentasi konteks proyek, keputusan rancangan arsitektur, tahapan eksekusi, dan dampak operasional yang terverifikasi lintas sektor industri.
      </p>

      <div class="search-toolbar" style="margin-top: 28px;">
        <div class="search-field-wrap">
          <EnterpriseIcon name="search" :size="16" />
          <label for="cases-search-input" class="skip-link">Cari studi kasus</label>
          <input
            id="cases-search-input"
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Cari studi kasus, sektor (keuangan, pelabuhan, publik, gudang), atau teknologi..."
          />
        </div>
        <button v-if="searchQuery || activeSector !== 'all'" type="button" class="btn-secondary" @click="resetFilters">
          Reset Filter
        </button>
      </div>

      <div class="filter-tabs" role="group" aria-label="Filter Sektor Industri">
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSector === 'all' ? 'true' : 'false'"
          @click="activeSector = 'all'"
        >
          Semua Sektor ({{ cms.caseStudies.length }})
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSector === 'fintech' ? 'true' : 'false'"
          @click="activeSector = 'fintech'"
        >
          Keuangan
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSector === 'logistics' ? 'true' : 'false'"
          @click="activeSector = 'logistics'"
        >
          Logistik &amp; Pelabuhan
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSector === 'public' ? 'true' : 'false'"
          @click="activeSector = 'public'"
        >
          Layanan Publik
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeSector === 'manufacturing' ? 'true' : 'false'"
          @click="activeSector = 'manufacturing'"
        >
          Manufaktur &amp; Gudang
        </button>
      </div>

      <div v-if="filteredCases.length > 0" id="portfolio-cases-grid" class="case-featured-grid">
        <article v-for="(item, idx) in filteredCases" :key="item.id" class="case-visual-card">
          <div class="case-media-box">
            <img
              :src="item.imageUrl"
              :alt="item.imageAlt"
              width="1280"
              height="714"
              :loading="idx < 2 ? 'eager' : 'lazy'"
            />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ item.clientType }}</span>
              <span class="case-metric-pill">{{ item.metricValue }}</span>
            </div>
            <h2 class="card-title" style="font-size: 1.24rem;">{{ item.title }}</h2>
            <p class="body-copy">{{ item.challenge }}</p>
            <div class="case-outcome-line">
              <span>{{ item.sectorLabel }} • {{ item.duration }}</span>
              <RouterLink :to="`/case-studies/${item.slug}/`" class="btn-primary">
                Baca Detail Studi Kasus
              </RouterLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 36px; display: grid; gap: 14px; justify-items: center;">
        <h2 class="card-title">Belum Ada Studi Kasus yang Cocok</h2>
        <p class="body-copy">Ubah kata kunci pencarian atau pilih semua sektor industri.</p>
        <button type="button" class="btn-primary" @click="resetFilters">Lihat Semua Studi Kasus</button>
      </div>
    </div>
  </section>
</template>
