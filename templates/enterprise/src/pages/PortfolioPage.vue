<script setup lang="ts">
import { computed, ref } from 'vue';
import { CASE_STUDIES, type CaseStudyRecord } from '../data/enterprise-data';

type SectorFilter = 'all' | CaseStudyRecord['sector'];
const activeSector = ref<SectorFilter>('all');

const filteredCases = computed(() =>
  activeSector.value === 'all'
    ? CASE_STUDIES
    : CASE_STUDIES.filter(c => c.sector === activeSector.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_portfolio">
    <div class="container">
      <nav class="page-breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/">Beranda</RouterLink>
        <span>/</span>
        <span>Studi Kasus</span>
      </nav>
      <h1 class="display-title">Arsip Studi Kasus</h1>
      <p class="lead-copy" style="max-width: 60ch; margin-top: 14px;">Dokumentasi tantangan teknis, pendekatan arsitektur, dan hasil operasional dari proyek implementasi.</p>

      <div class="filter-tabs" style="margin-top: 28px;" role="group" aria-label="Filter Sektor Industri">
        <button type="button" class="filter-tab-btn" :aria-pressed="activeSector === 'all' ? 'true' : 'false'" @click="activeSector = 'all'">Semua Sektor</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeSector === 'fintech' ? 'true' : 'false'" @click="activeSector = 'fintech'">Keuangan</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeSector === 'logistics' ? 'true' : 'false'" @click="activeSector = 'logistics'">Logistik</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeSector === 'public' ? 'true' : 'false'" @click="activeSector = 'public'">Layanan Publik</button>
      </div>

      <div id="portfolio-cases-grid" class="case-featured-grid">
        <article v-for="item in filteredCases" :key="item.id" class="case-visual-card">
          <div class="case-media-box">
            <img :src="item.imageUrl" :alt="item.imageAlt" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ item.clientType }}</span>
              <span class="case-metric-pill">{{ item.metricValue }} &bull; {{ item.metricLabel }}</span>
            </div>
            <h2 class="card-title">{{ item.title }}</h2>
            <p class="body-copy"><strong>Konteks:</strong> {{ item.challenge }}</p>
            <p class="body-copy"><strong>Pendekatan:</strong> {{ item.architecture }}</p>
            <p class="case-outcome-line"><strong>Dampak:</strong> {{ item.outcome }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
