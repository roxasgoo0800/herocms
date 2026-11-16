<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { calculateArticleReadingMinutes } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';

const route = useRoute();
const cms = useCmsStore();

const article = computed(() => {
  const slug = String(route.params.slug || '');
  return cms.insights.find(a => a.slug === slug);
});

const author = computed(() =>
  article.value ? cms.leadership.find(l => l.id === article.value!.authorId) : undefined
);

const adjacentArticles = computed(() => {
  if (!article.value) return { prev: undefined, next: undefined };
  const idx = cms.insights.findIndex(a => a.slug === article.value!.slug);
  return {
    prev: idx > 0 ? cms.insights[idx - 1] : undefined,
    next: idx >= 0 && idx < cms.insights.length - 1 ? cms.insights[idx + 1] : undefined
  };
});

function syncArticleJsonLd() {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('ent-article-jsonld');
  if (!article.value) {
    existing?.remove();
    return;
  }
  const a = article.value;
  document.title = `${a.title} | ${cms.brandName}`;
  const el =
    (existing as HTMLScriptElement | null) ||
    Object.assign(document.createElement('script'), {
      id: 'ent-article-jsonld',
      type: 'application/ld+json'
    });
  el.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.subtitle,
    author: {
      '@type': 'Person',
      name: author.value?.name || cms.brandName
    },
    publisher: {
      '@type': 'Organization',
      name: cms.brandName
    }
  });
  if (!existing) document.head.appendChild(el);
}

watch(article, () => syncArticleJsonLd(), { immediate: true });
onUnmounted(() => {
  document.getElementById('ent-article-jsonld')?.remove();
});
</script>

<template>
  <section class="section-block" data-cms-id="section_insight_reader">
    <div class="container container--reading">
      <div v-if="!article" class="surface-card" style="text-align: center;">
        <span class="status-tag">ARTIKEL TIDAK TERSEDIA</span>
        <h1 class="section-title">Catatan Wawasan Tidak Ditemukan</h1>
        <p class="body-copy">Tautan artikel ini tidak ditemukan di arsip wawasan saat ini.</p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/insights/" class="btn-primary">Buka Arsip Wawasan</RouterLink>
          <RouterLink to="/" class="btn-secondary">Ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Wawasan', to: '/insights/' },
            { label: article.code }
          ]"
        />

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px;">
          <span class="status-tag">{{ article.categoryLabel }}</span>
          <span class="mono-label">{{ article.publishedAt }} &bull; {{ calculateArticleReadingMinutes(article) }} menit baca</span>
        </div>

        <h1 class="display-title">{{ article.title }}</h1>
        <p class="lead-copy" style="margin-top: 14px;">{{ article.subtitle }}</p>

        <figure class="case-hero-cover" style="margin-top: 24px;">
          <img :src="article.coverImage" :alt="article.coverAlt" width="1280" height="714" loading="eager" />
        </figure>

        <div class="prose-reading" style="margin-top: 32px;">
          <section v-for="sec in article.sections" :key="sec.id">
            <h2>{{ sec.heading }}</h2>
            <p>{{ sec.body }}</p>
          </section>
        </div>

        <div v-if="author" class="leadership-card" style="margin-top: 40px;">
          <div class="leader-monogram-header">
            <span class="leader-monogram-box" aria-hidden="true">{{ author.initials }}</span>
            <div>
              <span class="mono-label">PENULIS CATATAN</span>
              <h2 class="card-title">{{ author.name }}</h2>
              <p class="meta-copy">{{ author.role }}</p>
            </div>
          </div>
          <p class="body-copy">{{ author.summary }}</p>
          <div>
            <RouterLink to="/team/" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
              Lihat Profil Kepemimpinan
            </RouterLink>
          </div>
        </div>

        <nav
          aria-label="Navigasi artikel berikutnya dan sebelumnya"
          style="margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;"
        >
          <RouterLink v-if="adjacentArticles.prev" :to="`/insights/${adjacentArticles.prev.slug}/`" class="btn-secondary">
            &larr; {{ adjacentArticles.prev.code }}
          </RouterLink>
          <span v-else></span>
          <RouterLink v-if="adjacentArticles.next" :to="`/insights/${adjacentArticles.next.slug}/`" class="btn-secondary">
            {{ adjacentArticles.next.code }} &rarr;
          </RouterLink>
        </nav>
      </template>
    </div>
  </section>
</template>
