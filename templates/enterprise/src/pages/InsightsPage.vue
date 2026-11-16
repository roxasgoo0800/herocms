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
        Esai ringkas dan panduan teknis dari tim arsitek prinsipal kami seputar isolasi data B2B, modernisasi bertahap, serta kesiapan rilis produksi.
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
            placeholder="Cari topik arsitektur, RLS, Strangler Fig, keamanan CI/CD, atau observabilitas..."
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
          Keamanan &amp; DevSecOps
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCat === 'operasional' ? 'true' : 'false'"
          @click="activeCat = 'operasional'"
        >
          Keandalan Operasional
        </button>
      </div>

      <div v-if="filteredArticles.length > 0" class="two-col-grid">
        <article v-for="art in filteredArticles" :key="art.slug" class="case-visual-card">
          <div class="case-media-box">
            <img :src="art.coverImage" :alt="art.coverAlt" width="800" height="500" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
              <span class="status-tag">{{ art.categoryLabel }}</span>
              <span class="mono-label">
                {{ art.publishedAt }} &bull; {{ calculateArticleReadingMinutes(art) }} menit baca
              </span>
            </div>
            <h2 class="subsection-title">{{ art.title }}</h2>
            <p class="body-copy">{{ art.summary }}</p>
            <div
              style="
                margin-top: auto;
                padding-top: 14px;
                border-top: 1px solid var(--border-subtle);
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <span class="meta-copy">Oleh {{ getAuthorName(art.authorId) }}</span>
              <RouterLink :to="`/insights/${art.slug}`" class="text-arrow-link">
                <span>Baca Artikel</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">PENCARIAN TIDAK DITEMUKAN</span>
        <h2 class="subsection-title" style="margin-top: 8px;">Tidak Ada Artikel yang Sesuai</h2>
        <p class="body-copy" style="margin: 8px auto 18px;">
          Coba gunakan kata kunci lain atau tampilkan kembali seluruh kategori artikel.
        </p>
        <div>
          <button type="button" class="btn-primary" @click="resetFilters">Tampilkan Semua Artikel</button>
        </div>
      </div>
    </div>
  </section>
</template>
