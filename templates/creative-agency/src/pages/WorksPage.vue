<script setup lang="ts">
import { computed, ref } from 'vue';
import { ATELIER_WORKS } from '../data/works';

const selectedDiscipline = ref<string>('Semua');
const disciplines = ['Semua', 'Editorial', 'Identitas', 'Arsitektur Web'];

const filteredWorks = computed(() =>
  selectedDiscipline.value === 'Semua'
    ? ATELIER_WORKS
    : ATELIER_WORKS.filter(w => w.discipline === selectedDiscipline.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_works_archive">
    <div class="container">
      <div class="section-rule-header">
        <div>
          <span class="accent-tag">ARSIP KURATORIAL 2025–2026</span>
          <h1 class="atelier-display" style="margin-top: 8px;">Arsip Karya Studio</h1>
          <p class="lead-copy" style="margin-top: 10px; max-width: 68ch;">
            Koleksi terkurasi proyek identitas visual, katalog pameran, dan arsitektur web publik.
          </p>
        </div>
        <span class="footer-pwa-status">{{ filteredWorks.length }} Monograf</span>
      </div>

      <div class="filter-bar" role="group" aria-label="Filter Disiplin">
        <button
          v-for="item in disciplines"
          :key="item"
          type="button"
          class="filter-btn"
          :aria-pressed="selectedDiscipline === item ? 'true' : 'false'"
          @click="selectedDiscipline = item"
        >
          {{ item }}
        </button>
      </div>

      <div id="atelier-works-mount" class="two-col-grid">
        <article v-for="work in filteredWorks" :key="work.slug" class="monograph-card">
          <div class="monograph-media">
            <img :src="work.imageUrl" :alt="work.imageAlt" />
          </div>
          <div class="monograph-body">
            <div class="monograph-meta-row">
              <span class="accent-tag">{{ work.discipline }} · {{ work.year }}</span>
              <span class="monograph-num">{{ work.indexNo }}</span>
            </div>
            <h2 class="work-title">{{ work.title }}</h2>
            <p class="body-copy">{{ work.summary }}</p>
            <div class="deliverable-list">
              <span v-for="deliv in work.deliverables" :key="deliv" class="deliverable-chip">{{ deliv }}</span>
            </div>
            <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
              <span class="body-copy" style="font-size: 0.82rem;">Klien: <strong>{{ work.client }}</strong></span>
              <RouterLink :to="{ path: '/work-detail/', query: { slug: work.slug } }" class="btn-secondary">
                Detail Karya
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
