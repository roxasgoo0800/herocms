<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { PORTFOLIO_PROJECTS } from '../data/portfolio-data';

const route = useRoute();
const project = computed(() => {
  const slug = String(route.query.slug || '');
  return PORTFOLIO_PROJECTS.find(p => p.slug === slug) || PORTFOLIO_PROJECTS[0];
});
</script>

<template>
  <section class="section-block" data-cms-id="section_project_detail">
    <div class="container">
      <div id="project-detail-mount" class="panel-card" style="padding: 0; overflow: hidden;">
        <div class="port-detail-hero">
          <img :src="project.imageUrl" :alt="project.imageAlt" loading="eager" />
        </div>
        <div style="padding: 28px; display:grid; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="mono-tag">STUDI KASUS SISTEM &bull; {{ project.domain.toUpperCase() }}</span>
            <span class="tech-pill">{{ project.metric }}</span>
          </div>
          <h1 class="section-heading">{{ project.title }}</h1>
          <p class="lead-text">{{ project.summary }}</p>
          <div class="tag-row">
            <span v-for="s in project.stack" :key="s" class="tech-pill">{{ s }}</span>
          </div>
          <div class="two-col-grid" style="margin-top:8px;">
            <div class="panel-card" style="background:var(--bg-canvas);">
              <h2 class="card-heading">Permasalahan Teknis</h2>
              <p class="body-text">{{ project.problem }}</p>
            </div>
            <div class="panel-card" style="background:var(--bg-canvas);">
              <h2 class="card-heading">Keputusan Arsitektur</h2>
              <p class="body-text">{{ project.architecture }}</p>
            </div>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px;">
            <a :href="project.repoUrl" target="_blank" rel="noopener noreferrer" class="btn-primary">Buka Repositori GitHub</a>
            <RouterLink to="/projects/" class="btn-secondary">Semua Proyek</RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
