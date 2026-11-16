<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ARTICLES, estimateReadingMinutes } from '../data/articles';

const route = useRoute();
const activeCat = ref<string>(String(route.query.cat || 'all'));
const searchQuery = ref('');

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return ARTICLES.filter(a => {
    const okCat = activeCat.value === 'all' || a.category === activeCat.value;
    const okSearch = !q || a.title.toLowerCase().includes(q) || a.deck.toLowerCase().includes(q);
    return okCat && okSearch;
  });
});
</script>

<template>
  <section style="padding: 36px 0;" data-cms-id="section_articles_list">
    <span class="rubric-label">INDEKS PUBLIKASI</span>
    <h1 class="headline-lead" style="margin-top:8px;">Daftar Artikel &amp; Kajian</h1>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:14px; margin: 24px 0;">
      <div style="display:flex; flex-wrap:wrap; gap:8px;" role="group" aria-label="Filter Rubrik">
        <button type="button" class="btn-outline" :aria-pressed="activeCat === 'all' ? 'true' : 'false'" @click="activeCat = 'all'">Semua</button>
        <button type="button" class="btn-outline" :aria-pressed="activeCat === 'keamanan' ? 'true' : 'false'" @click="activeCat = 'keamanan'">Keamanan</button>
        <button type="button" class="btn-outline" :aria-pressed="activeCat === 'frontend' ? 'true' : 'false'" @click="activeCat = 'frontend'">Frontend</button>
        <button type="button" class="btn-outline" :aria-pressed="activeCat === 'infrastruktur' ? 'true' : 'false'" @click="activeCat = 'infrastruktur'">Infrastruktur</button>
        <button type="button" class="btn-outline" :aria-pressed="activeCat === 'arsitektur' ? 'true' : 'false'" @click="activeCat = 'arsitektur'">Arsitektur</button>
      </div>
      <input v-model="searchQuery" id="articles-search" type="search" class="search-input" placeholder="Cari judul atau topik..." />
    </div>

    <div id="articles-list-mount" class="articles-archive-two">
      <div v-if="filteredArticles.length === 0" style="grid-column:1/-1;">
        <p class="meta-line">Tidak ada artikel yang cocok dengan filter saat ini.</p>
      </div>
      <article v-for="art in filteredArticles" :key="art.slug" class="editorial-thumb-card">
        <RouterLink :to="`/article/?slug=${art.slug}`" class="thumb-card-media">
          <img :src="art.imageUrl" :alt="art.imageAlt" loading="lazy" />
        </RouterLink>
        <span class="rubric-label">{{ art.categoryLabel.toUpperCase() }}</span>
        <RouterLink :to="`/article/?slug=${art.slug}`">
          <h2 class="article-heading">{{ art.title }}</h2>
        </RouterLink>
        <p class="meta-line">{{ art.deck }}</p>
        <p class="meta-line" style="margin-top:auto;">
          Oleh <RouterLink :to="`/author/?id=${art.authorId}`" style="text-decoration:underline;">{{ art.authorName }}</RouterLink>
          &bull; {{ art.publishedAt }} &bull; {{ estimateReadingMinutes(art.paragraphs) }} menit baca
        </p>
      </article>
    </div>
  </section>
</template>
