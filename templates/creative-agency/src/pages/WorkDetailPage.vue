<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ATELIER_WORKS } from '../data/works';

const route = useRoute();

const currentIndex = computed(() => {
  const slug = typeof route.query.slug === 'string' ? route.query.slug : ATELIER_WORKS[0].slug;
  const idx = ATELIER_WORKS.findIndex(w => w.slug === slug);
  return idx >= 0 ? idx : 0;
});

const work = computed(() => ATELIER_WORKS[currentIndex.value]);
const nextWork = computed(() => ATELIER_WORKS[(currentIndex.value + 1) % ATELIER_WORKS.length]);
</script>

<template>
  <section class="section-block" data-cms-id="section_work_detail">
    <div class="container">
      <div style="margin-bottom: 16px;">
        <RouterLink to="/works/" class="btn-secondary">&larr; Semua Karya</RouterLink>
      </div>

      <span class="accent-tag">MONOGRAF {{ work.indexNo }} · {{ work.discipline }}</span>
      <h1 class="atelier-display" style="margin-top: 8px;">{{ work.title }}</h1>
      <p class="lead-copy" style="margin-top: 12px; max-width: 72ch;">{{ work.summary }}</p>

      <div class="detail-plate">
        <div class="detail-plate-media">
          <img :src="work.imageUrl" :alt="work.imageAlt" />
        </div>
        <div class="detail-spec-grid">
          <div class="detail-spec-item">
            <span class="spec-index">KLIEN</span>
            <span class="spec-label">{{ work.client }}</span>
          </div>
          <div class="detail-spec-item">
            <span class="spec-index">TAHUN EDISI</span>
            <span class="spec-label">{{ work.year }}</span>
          </div>
          <div class="detail-spec-item">
            <span class="spec-index">DISIPLIN</span>
            <span class="spec-label">{{ work.discipline }}</span>
          </div>
          <div class="detail-spec-item">
            <span class="spec-index">SPESIFIKASI</span>
            <span class="spec-label">{{ work.dimensionTag }}</span>
          </div>
        </div>
      </div>

      <div class="two-col-grid">
        <article class="poster-card">
          <span class="accent-tag">01 · PENDEKATAN ARSITEKTUR</span>
          <h2 class="work-title">Konstruksi Grid &amp; Sistem Antarmuka</h2>
          <p class="body-copy">{{ work.overview }}</p>
        </article>
        <article class="poster-card">
          <span class="accent-tag">02 · DELIVERABLES &amp; DAMPAK</span>
          <h2 class="work-title">Hasil Terukur Pameran</h2>
          <p class="body-copy">{{ work.outcome }}</p>
          <div class="deliverable-list">
            <span v-for="deliv in work.deliverables" :key="deliv" class="deliverable-chip">{{ deliv }}</span>
          </div>
          <div style="margin-top: 12px; display: flex; gap: 10px; flex-wrap: wrap;">
            <RouterLink to="/contact/" class="btn-primary">Ajukan Proyek Serupa</RouterLink>
            <RouterLink :to="{ path: '/work-detail/', query: { slug: nextWork.slug } }" class="btn-secondary">
              Berikutnya: {{ nextWork.indexNo }} &rarr;
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
