<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ARTICLES, AUTHORS } from '../data/articles';

const route = useRoute();
const targetId = computed(() => String(route.query.id || ''));
const visibleAuthors = computed(() => {
  if (!targetId.value) return AUTHORS;
  const match = AUTHORS.filter(a => a.id === targetId.value);
  return match.length > 0 ? match : AUTHORS;
});

function initials(name: string): string {
  return name.split(' ').map(s => s[0]).join('').slice(0, 2);
}
</script>

<template>
  <section style="padding: 36px 0;">
    <span class="rubric-label">REDAKSI &amp; PENULIS</span>
    <h1 class="headline-lead" style="margin-top:8px; margin-bottom:24px;">Profil Kontributor</h1>

    <div id="authors-mount" style="display:grid; gap:24px;">
      <article v-for="author in visibleAuthors" :key="author.id" class="article-card" style="gap:16px;">
        <div class="author-box">
          <div class="author-monogram">{{ initials(author.name) }}</div>
          <div>
            <h2 class="article-heading">{{ author.name }}</h2>
            <p class="rubric-label" style="margin-top:2px;">{{ author.role }}</p>
            <p class="meta-line" style="margin-top:6px;">{{ author.bio }}</p>
          </div>
        </div>
        <div style="display:grid; gap:10px;">
          <RouterLink
            v-for="art in ARTICLES.filter(a => a.authorId === author.id)"
            :key="art.slug"
            :to="`/article/?slug=${art.slug}`"
            style="text-decoration:underline;"
          >
            {{ art.title }} ({{ art.publishedAt }})
          </RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
