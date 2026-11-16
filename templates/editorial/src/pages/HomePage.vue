<script setup lang="ts">
import { useEditorialStore } from '../stores/editorialStore';
import { ARTICLES, estimateReadingMinutes } from '../data/articles';

const cms = useEditorialStore();
const lead = ARTICLES[0];
const indexArticles = ARTICLES.slice(1, 4);
const featureEssay = ARTICLES[1];
const diagramEssays = ARTICLES.slice(2, 4);
</script>

<template>
  <section class="broadsheet-grid" data-cms-id="section_lead_story">
    <div class="lead-story-col">
      <figure class="editorial-cover-figure">
        <div class="editorial-cover-media">
          <img :src="lead.imageUrl" :alt="lead.imageAlt" loading="eager" />
        </div>
        <figcaption class="editorial-cover-meta">
          <span class="rubric-label">LAPORAN SAMPUL NO. 01</span>
          <span class="rubric-label">{{ lead.categoryLabel.toUpperCase() }}</span>
        </figcaption>
      </figure>

      <h1 class="headline-lead" style="margin-top: 18px;">
        <RouterLink :to="`/article/?slug=${lead.slug}`" style="text-decoration:none; color:inherit;">
          {{ lead.title }}
        </RouterLink>
      </h1>
      <p class="prose-body" style="margin-top: 14px;" data-config="bioIntro">
        {{ cms.siteConfig.bioIntro }}
      </p>
      <p class="meta-line" style="margin-top: 12px;">
        Oleh <RouterLink :to="`/author/?id=${lead.authorId}`" style="text-decoration:underline;">{{ lead.authorName }}</RouterLink>
        &bull; {{ lead.publishedAt }} &bull; {{ estimateReadingMinutes(lead.paragraphs) }} menit baca
      </p>
      <div style="margin-top: 20px;">
        <RouterLink :to="`/article/?slug=${lead.slug}`" class="btn-action">Baca Laporan Lengkap</RouterLink>
      </div>
    </div>

    <aside class="sidebar-index" aria-label="Daftar Isi Edisi">
      <div class="sidebar-index-head">
        <span class="rubric-label">DAFTAR ISI EDISI</span>
        <span class="meta-line" data-config="editionLabel">{{ cms.siteConfig.editionLabel }}</span>
      </div>
      <article
        v-for="(art, idx) in indexArticles"
        :key="art.slug"
        class="sidebar-index-item"
      >
        <span class="edition-num">0{{ idx + 1 }}</span>
        <div>
          <span class="rubric-label">{{ art.categoryLabel.toUpperCase() }}</span>
          <RouterLink :to="`/article/?slug=${art.slug}`">
            <h2 class="article-heading" style="font-size: 1.05rem; margin-top: 4px;">{{ art.title }}</h2>
          </RouterLink>
          <p class="meta-line" style="margin-top: 4px;">{{ art.authorName }} &bull; {{ estimateReadingMinutes(art.paragraphs) }} mnt</p>
        </div>
      </article>
      <div class="sidebar-quote-card">
        <span class="rubric-label">CATATAN REDAKSI</span>
        <p class="editorial-pull-quote">&ldquo;{{ lead.pullQuote }}&rdquo;</p>
      </div>
    </aside>
  </section>

  <section class="editorial-feature-strip" data-cms-id="section_feature_essay">
    <div class="feature-essay-grid">
      <div class="feature-essay-media">
        <img :src="featureEssay.imageUrl" :alt="featureEssay.imageAlt" loading="lazy" />
      </div>
      <div class="feature-essay-copy">
        <span class="rubric-label">ESAI PILIHAN &bull; {{ featureEssay.categoryLabel.toUpperCase() }}</span>
        <RouterLink :to="`/article/?slug=${featureEssay.slug}`" style="text-decoration:none; color:inherit;">
          <h2 class="headline-secondary">{{ featureEssay.title }}</h2>
        </RouterLink>
        <p class="prose-body">{{ featureEssay.deck }}</p>
        <p class="meta-line">
          Oleh <RouterLink :to="`/author/?id=${featureEssay.authorId}`" style="text-decoration:underline;">{{ featureEssay.authorName }}</RouterLink>
          &bull; {{ featureEssay.publishedAt }} &bull; {{ estimateReadingMinutes(featureEssay.paragraphs) }} menit baca
        </p>
        <div>
          <RouterLink :to="`/article/?slug=${featureEssay.slug}`" class="btn-outline">Baca Esai Frontend</RouterLink>
        </div>
      </div>
    </div>
  </section>

  <section class="articles-grid" aria-label="Kajian Arsitektur & Infrastruktur" data-cms-id="section_archive_grid">
    <article v-for="art in diagramEssays" :key="art.slug" class="editorial-thumb-card">
      <RouterLink :to="`/article/?slug=${art.slug}`" class="thumb-card-media">
        <img :src="art.imageUrl" :alt="art.imageAlt" loading="lazy" />
      </RouterLink>
      <span class="rubric-label">{{ art.categoryLabel.toUpperCase() }}</span>
      <RouterLink :to="`/article/?slug=${art.slug}`">
        <h2 class="article-heading">{{ art.title }}</h2>
      </RouterLink>
      <p class="meta-line">{{ art.deck }}</p>
    </article>

    <article class="editorial-archive-box">
      <span class="rubric-label">ARSIP LENGKAP</span>
      <h2 class="article-heading">Jelajahi Seluruh Rubrik &amp; Kontributor</h2>
      <p class="meta-line">
        Saring edisi berdasarkan topik Keamanan, Frontend, Arsitektur, dan Infrastruktur atau telusuri indeks penulis.
      </p>
      <div style="display:flex; flex-direction:column; gap:8px; margin-top:auto;">
        <RouterLink to="/articles/" class="btn-action">Buka Indeks Artikel</RouterLink>
        <RouterLink to="/category/" class="btn-outline">Jelajahi Kategori</RouterLink>
      </div>
    </article>
  </section>
</template>
