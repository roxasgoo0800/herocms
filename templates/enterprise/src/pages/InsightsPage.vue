<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculateArticleReadingMinutes, type InsightArticle } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type InsightFilter = 'all' | InsightArticle['category'];
const activeCat = ref<InsightFilter>('all');
const searchQuery = ref('');

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return cms.insights.filter(art => {
    const matchCat = activeCat.value === 'all' || art.category === activeCat.value;
    if (!matchCat) return false;
    if (!q) return true;
    const hay = [art.title, art.subtitle, art.summary, art.categoryLabel].join(' ').toLowerCase();
    return hay.includes(q);
  });
});

function getAuthorName(id: string): string {
  return cms.leadership.find(l => l.id === id)?.name || cms.brandName;
}

function resetFilters() {
  activeCat.value = 'all';
  searchQuery.value = '';
}
</script>

<template>
  <section class="section-block" data-cms-id="section_insights">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Wawasan Teknis' }]" />

      <span class="mono-label">PUBLIKASI &amp; CATATAN REKAYASA</span>
      <h1 class="display-title" style="margin-top: 8px;">Wawasan Arsitektur &amp; Tata Kelola Sistem</h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Esai ringkas dan panduan teknis dari tim arsitek kami seputar isolasi data B2B, modernisasi bertahap, serta kesiapan rilis produksi.
      </p>

      <div class="search-toolbar" style="margin-top: 28px;">
        <div class="search-field-wrap">
          <EnterpriseIcon name="search" :size="16" />
          <label for="insights-search-input" class="skip-link">Cari artikel wawasan</label>
          <input
            id="insights-search-input"
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Cari topik arsitektur, RLS, keamanan rilis, atau aksesibilitas..."
          />
        </div>
        <button v-if="searchQuery || activeCat !== 'all'" type="button" class="btn-secondary" @click="resetFilters">
          Reset Filter
        </button>
      </div>

      <div class="filter-tabs" role="group" aria-label="Filter kategori wawasan">
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCat === 'all' ? 'true' : 'false'"
          @click="activeCat = 'all'"
        >
          Semua Topik ({{ cms.insights.length }})
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCat === 'arsitektur' ? 'true' : 'false'"
          @click="activeCat = 'arsitektur'"
        >
          Arsitektur Sistem
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCat === 'keamanan' ? 'true' : 'false'"
          @click="activeCat = 'keamanan'"
        >
          Keamanan Sistem
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCat === 'operasional' ? 'true' : 'false'"
          @click="activeCat = 'operasional'"
        >
          Operasional &amp; Aksesibilitas
        </button>
      </div>

      <div v-if="filteredArticles.length > 0" class="two-col-grid">
        <article v-for="(art, idx) in filteredArticles" :key="art.slug" class="case-visual-card">
          <div class="case-media-box">
            <img
              :src="art.coverImage"
              :alt="art.coverAlt"
              width="1280"
              height="714"
              :loading="idx < 2 ? 'eager' : 'lazy'"
            />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ art.code }} • {{ art.categoryLabel }}</span>
              <span class="case-metric-pill">{{ calculateArticleReadingMinutes(art) }} menit baca</span>
            </div>
            <h2 class="card-title" style="font-size: 1.24rem;">{{ art.title }}</h2>
            <p class="body-copy">{{ art.subtitle }}</p>
            <div class="case-outcome-line">
              <span>{{ getAuthorName(art.authorId) }} &bull; {{ art.publishedAt }}</span>
              <RouterLink :to="`/insights/${art.slug}/`" class="btn-primary">Baca Catatan</RouterLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 36px; display: grid; gap: 14px; justify-items: center;">
        <h2 class="card-title">Artikel Tidak Ditemukan</h2>
        <button type="button" class="btn-primary" @click="resetFilters">Tampilkan Semua Wawasan</button>
      </div>
    </div>
  </section>
</template>
