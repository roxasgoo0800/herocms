<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { calculateArticleReadingMinutes } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();
const copiedShareUrl = ref(false);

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

async function copyArticleLink() {
  if (typeof window === 'undefined') return;
  try {
    await navigator.clipboard.writeText(window.location.href);
    copiedShareUrl.value = true;
    setTimeout(() => {
      copiedShareUrl.value = false;
    }, 2500);
  } catch {
    copiedShareUrl.value = false;
  }
}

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
      <div v-if="!article" class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">ARTIKEL TIDAK TERSEDIA</span>
        <h1 class="section-title" style="margin-top: 10px;">Catatan Wawasan Tidak Ditemukan</h1>
        <p class="body-copy" style="margin: 10px auto 0;">
          Tautan artikel ini tidak ditemukan di arsip wawasan saat ini.
        </p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/insights" class="btn-primary">Buka Arsip Wawasan</RouterLink>
          <RouterLink to="/" class="btn-secondary">Ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Wawasan', to: '/insights' },
            { label: article.code }
          ]"
        />

        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px;">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
            <span class="status-tag">{{ article.categoryLabel }}</span>
            <span class="mono-label">
              {{ article.publishedAt }} &bull; {{ calculateArticleReadingMinutes(article) }} menit baca
            </span>
          </div>
          <button type="button" class="btn-secondary btn-sm" @click="copyArticleLink">
            <EnterpriseIcon name="copy" :size="14" />
            <span>{{ copiedShareUrl ? 'Tautan Tersalin' : 'Salin Tautan' }}</span>
          </button>
        </div>

        <h1 class="display-title">{{ article.title }}</h1>
        <p class="lead-copy" style="margin-top: 14px;">{{ article.subtitle }}</p>

        <figure class="case-hero-cover" style="margin-top: 26px;">
          <img
            :src="article.coverImage"
            :alt="article.coverAlt"
            width="1280"
            height="714"
            loading="eager"
          />
        </figure>

        <!-- Table of Contents & Key Takeaways -->
        <div class="two-col-grid" style="margin-top: 28px;">
          <div class="surface-card" style="padding: 22px;">
            <span class="mono-label">DAFTAR ISI ESAI</span>
            <ol style="padding-left: 18px; display: grid; gap: 8px; font-size: 0.9rem; color: var(--text-secondary);">
              <li v-for="sec in article.sections" :key="sec.id">
                <a :href="`#${sec.id}`" style="color: var(--accent-primary); font-weight: 500;">
                  {{ sec.heading }}
                </a>
              </li>
            </ol>
          </div>

          <div class="surface-card" style="padding: 22px;">
            <span class="mono-label">INTISARI REKAYASA</span>
            <ul class="editorial-checklist">
              <li v-for="pt in article.keyTakeaways" :key="pt">
                <EnterpriseIcon name="check" :size="16" />
                <span>{{ pt }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="prose-reading" style="margin-top: 36px;">
          <section v-for="sec in article.sections" :id="sec.id" :key="sec.id">
            <h2>{{ sec.heading }}</h2>
            <p v-for="(p, pIdx) in sec.paragraphs" :key="pIdx" style="margin-top: 12px;">
              {{ p }}
            </p>

            <blockquote v-if="sec.callout" style="margin-top: 18px;">
              <strong style="display: block; font-style: normal; font-size: 0.9rem; margin-bottom: 4px;">
                {{ sec.callout.title }}
              </strong>
              {{ sec.callout.body }}
            </blockquote>

            <div v-if="sec.codeSnippet" style="margin-top: 18px;">
              <span class="mono-label" style="margin-bottom: 6px;">{{ sec.codeSnippet.caption }}</span>
              <pre class="prose-code-block"><code>{{ sec.codeSnippet.code }}</code></pre>
            </div>
          </section>
        </div>

        <div v-if="author" class="surface-card" style="margin-top: 40px;">
          <div class="leader-portrait-row">
            <div class="leader-portrait-thumb">
              <img :src="author.portraitImage" :alt="author.name" width="184" height="220" loading="lazy" />
            </div>
            <div>
              <span class="mono-label">PENULIS ESAI // {{ author.practiceLabel }}</span>
              <h3 class="card-title" style="margin-top: 4px;">{{ author.name }}</h3>
              <p class="meta-copy" style="font-weight: 600;">{{ author.role }}</p>
              <p class="body-copy" style="margin-top: 8px; font-size: 0.94rem;">{{ author.summary }}</p>
            </div>
          </div>
        </div>

        <div class="two-col-grid" style="margin-top: 36px; padding-top: 24px; border-top: 1px solid var(--border-subtle);">
          <div>
            <template v-if="adjacentArticles.prev">
              <span class="mono-label">ARTIKEL SEBELUMNYA</span>
              <RouterLink
                :to="`/insights/${adjacentArticles.prev.slug}`"
                class="card-title"
                style="display: block; margin-top: 6px;"
              >
                &larr; {{ adjacentArticles.prev.title }}
              </RouterLink>
            </template>
          </div>
          <div style="text-align: right;">
            <template v-if="adjacentArticles.next">
              <span class="mono-label">ARTIKEL BERIKUTNYA</span>
              <RouterLink
                :to="`/insights/${adjacentArticles.next.slug}`"
                class="card-title"
                style="display: block; margin-top: 6px;"
              >
                {{ adjacentArticles.next.title }} &rarr;
              </RouterLink>
            </template>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
