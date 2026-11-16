<script setup lang="ts">
import { ARTICLES } from '../data/articles';

const categories = ['arsitektur', 'keamanan', 'frontend', 'infrastruktur'] as const;
</script>

<template>
  <section style="padding: 36px 0;">
    <span class="rubric-label">ARSIP RUBRIK</span>
    <h1 class="headline-lead" style="margin-top:8px; margin-bottom:24px;">Kategori Topik</h1>

    <div id="category-archive-mount" class="articles-grid" style="padding: 0;">
      <section v-for="cat in categories" :key="cat" class="article-card">
        <span class="rubric-label">{{ cat.toUpperCase() }} ({{ ARTICLES.filter(a => a.category === cat).length }} Artikel)</span>
        <div style="display:grid; gap:12px; margin-top:8px;">
          <RouterLink
            v-for="art in ARTICLES.filter(a => a.category === cat)"
            :key="art.slug"
            :to="`/article/?slug=${art.slug}`"
            style="text-decoration:none;"
          >
            <strong class="article-heading" style="font-size:1.05rem;">{{ art.title }}</strong>
            <p class="meta-line">{{ art.publishedAt }}</p>
          </RouterLink>
        </div>
      </section>
    </div>
  </section>
</template>
