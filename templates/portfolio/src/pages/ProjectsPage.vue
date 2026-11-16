<script setup lang="ts">
import { computed, ref } from 'vue';
import { PORTFOLIO_PROJECTS, type PortfolioProject } from '../data/portfolio-data';

type DomainFilter = 'all' | PortfolioProject['domain'];
const activeDomain = ref<DomainFilter>('all');

const filteredProjects = computed(() =>
  activeDomain.value === 'all'
    ? PORTFOLIO_PROJECTS
    : PORTFOLIO_PROJECTS.filter(p => p.domain === activeDomain.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_projects_archive">
    <div class="container">
      <span class="mono-tag">ARSIP IMPLEMENTASI</span>
      <h1 class="section-heading" style="margin-top:8px;">Proyek &amp; Studi Kasus</h1>

      <div class="filter-bar" role="group" aria-label="Filter Domain Proyek" style="margin-top:24px;">
        <button type="button" class="filter-btn" :aria-pressed="activeDomain === 'all' ? 'true' : 'false'" @click="activeDomain = 'all'">Semua</button>
        <button type="button" class="filter-btn" :aria-pressed="activeDomain === 'infrastructure' ? 'true' : 'false'" @click="activeDomain = 'infrastructure'">Infrastruktur</button>
        <button type="button" class="filter-btn" :aria-pressed="activeDomain === 'backend' ? 'true' : 'false'" @click="activeDomain = 'backend'">Backend &amp; Data</button>
        <button type="button" class="filter-btn" :aria-pressed="activeDomain === 'security' ? 'true' : 'false'" @click="activeDomain = 'security'">Keamanan</button>
      </div>

      <div id="projects-grid-mount" class="two-col-grid">
        <article v-for="proj in filteredProjects" :key="proj.slug" class="port-project-card panel-enter">
          <div class="port-project-media">
            <img :src="proj.imageUrl" :alt="proj.imageAlt" loading="lazy" />
          </div>
          <div class="port-project-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="mono-tag">{{ proj.domain.toUpperCase() }}</span>
              <span class="tech-pill">{{ proj.metric }}</span>
            </div>
            <h2 class="card-heading">{{ proj.title }}</h2>
            <p class="body-text">{{ proj.summary }}</p>
            <div class="tag-row">
              <span v-for="s in proj.stack" :key="s" class="tech-pill">{{ s }}</span>
            </div>
            <div style="display:flex; gap:10px; margin-top:auto; padding-top:8px;">
              <RouterLink :to="`/project-detail/?slug=${proj.slug}`" class="btn-primary" style="flex:1;">Studi Kasus</RouterLink>
              <a :href="proj.repoUrl" target="_blank" rel="noopener noreferrer" class="btn-secondary">GitHub</a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
