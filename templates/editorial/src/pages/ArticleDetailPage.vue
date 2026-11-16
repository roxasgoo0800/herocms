<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ARTICLES, estimateReadingMinutes } from '../data/articles';

const route = useRoute();
const progressPct = ref(0);

const article = computed(() => {
  const slug = String(route.query.slug || '');
  return ARTICLES.find(a => a.slug === slug) || ARTICLES[0];
});
const related = computed(() => ARTICLES.filter(a => a.slug !== article.value.slug).slice(0, 2));

function onScroll() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressPct.value = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>

<template>
  <div id="reading-progress-bar" class="reading-progress-bar" :style="{ width: `${progressPct}%` }" />
  <article id="article-reader-mount" class="reader-article-wrap" data-cms-id="section_reader">
    <span class="rubric-label">{{ article.categoryLabel.toUpperCase() }}</span>
    <h1 class="headline-lead" style="margin-top:8px;">{{ article.title }}</h1>
    <p class="meta-line" style="margin-top:12px;">
      Oleh <RouterLink :to="`/author/?id=${article.authorId}`" style="text-decoration:underline;">{{ article.authorName }}</RouterLink>
      &bull; {{ article.publishedAt }} &bull; {{ estimateReadingMinutes(article.paragraphs) }} menit baca
    </p>
    <p class="prose-body" style="margin-top:18px; font-weight:600; color:var(--ink-primary);">{{ article.deck }}</p>

    <figure class="editorial-cover-figure" style="margin: 24px 0;">
      <div class="editorial-cover-media">
        <img :src="article.imageUrl" :alt="article.imageAlt" loading="eager" />
      </div>
      <figcaption class="editorial-cover-meta">
        <span class="rubric-label">{{ article.imageAlt }}</span>
      </figcaption>
    </figure>

    <div class="reader-prose-flow">
      <p
        v-for="(para, idx) in article.paragraphs"
        :key="idx"
        class="prose-body"
        :class="{ 'prose-dropcap': idx === 0 }"
      >
        {{ para }}
      </p>
    </div>

    <blockquote class="reader-pullquote">
      &ldquo;{{ article.pullQuote }}&rdquo;
    </blockquote>

    <section style="margin-top:40px; padding-top:24px; border-top:2px solid var(--rule-heavy);">
      <h2 class="article-heading" style="margin-bottom:16px;">Bacaan Terkait</h2>
      <div class="articles-archive-two" style="padding: 0;">
        <article v-for="rel in related" :key="rel.slug" class="editorial-thumb-card">
          <RouterLink :to="`/article/?slug=${rel.slug}`" class="thumb-card-media">
            <img :src="rel.imageUrl" :alt="rel.imageAlt" loading="lazy" />
          </RouterLink>
          <span class="rubric-label">{{ rel.categoryLabel.toUpperCase() }}</span>
          <RouterLink :to="`/article/?slug=${rel.slug}`">
            <h3 class="article-heading">{{ rel.title }}</h3>
          </RouterLink>
        </article>
      </div>
    </section>
  </article>
</template>
