<script setup lang="ts">
import { usePortfolioStore } from '../stores/portfolioStore';
import { EXPERIENCE_ITEMS, PORTFOLIO_PROJECTS } from '../data/portfolio-data';

const cms = usePortfolioStore();
const flagship = PORTFOLIO_PROJECTS[0];
const secondaryProjects = PORTFOLIO_PROJECTS.slice(1);
</script>

<template>
  <section class="port-hero-band" data-cms-id="section_hero">
    <div class="container port-hero-grid">
      <div>
        <div class="port-status-row">
          <span class="port-live-dot" aria-hidden="true" />
          <span class="mono-tag" data-config="roleOrHeadline">{{ cms.siteConfig.roleOrHeadline }}</span>
        </div>
        <h1 class="hero-title" style="margin-top: 12px;" data-config="siteName">
          {{ cms.siteConfig.siteName }}
        </h1>
        <p class="lead-text" style="margin-top: 16px; max-width: 54ch;" data-config="bioIntro">
          {{ cms.siteConfig.bioIntro }}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:26px;">
          <RouterLink to="/projects/" class="btn-primary">Eksplorasi Studi Kasus</RouterLink>
          <button type="button" class="btn-secondary" @click="cms.downloadCv">Unduh CV (.txt)</button>
          <a
            :href="cms.siteConfig.githubUrl || 'https://github.com/rizalfahmi'"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
            data-config="githubUrl"
          >
            GitHub
          </a>
        </div>

        <dl class="port-metric-strip">
          <div>
            <dt>SPECIALTY</dt>
            <dd>Go &amp; Docker SDK</dd>
          </div>
          <div>
            <dt>ISOLATION</dt>
            <dd>PostgreSQL RLS</dd>
          </div>
          <div>
            <dt>SECURITY GATE</dt>
            <dd>HTTP Pentest CI</dd>
          </div>
        </dl>
      </div>

      <figure class="port-studio-frame">
        <div class="port-studio-img">
          <img
            :src="'./images/portrait-engineer.jpg'"
            alt="Meja kerja rekayasa sistem terdistribusi dan infrastruktur berarsitektur gelap"
            loading="eager"
          />
        </div>
        <figcaption class="port-studio-caption">
          <span class="mono-tag">SYSTEMS WORKBENCH &bull; JAKARTA</span>
          <span class="mono-tag">LINUX CGROUPS V2 &bull; TRAEFIK V3</span>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_flagship_project">
    <div class="container">
      <div class="port-section-head">
        <div>
          <span class="mono-tag">01 // ARSITEKTUR UNGGULAN</span>
          <h2 class="section-heading" style="margin-top: 6px;">Studi Kasus Utama</h2>
        </div>
        <RouterLink to="/projects/" class="btn-secondary">Seluruh Arsip Proyek</RouterLink>
      </div>

      <article class="flagship-split-card">
        <div class="flagship-media">
          <img :src="flagship.imageUrl" :alt="flagship.imageAlt" loading="eager" />
        </div>
        <div class="flagship-body">
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="mono-tag">{{ flagship.domain.toUpperCase() }}</span>
            <span class="tech-pill">{{ flagship.metric }}</span>
          </div>
          <h3 class="card-heading" style="font-size: 1.35rem;">{{ flagship.title }}</h3>
          <p class="body-text">{{ flagship.summary }}</p>
          <p class="body-text" style="font-size: 0.88rem;"><strong>Keputusan Inti:</strong> {{ flagship.architecture }}</p>
          <div class="tag-row">
            <span v-for="tech in flagship.stack" :key="tech" class="tech-pill">{{ tech }}</span>
          </div>
          <div style="margin-top: auto; padding-top: 8px;">
            <RouterLink :to="`/project-detail/?slug=${flagship.slug}`" class="btn-primary">Baca Studi Kasus Lengkap</RouterLink>
          </div>
        </div>
      </article>
    </div>
  </section>

  <section class="section-block" style="padding-top: 0;" data-cms-id="section_secondary_projects">
    <div class="container">
      <div class="two-col-grid">
        <article v-for="(proj, idx) in secondaryProjects" :key="proj.slug" class="port-project-card">
          <div class="port-project-media">
            <img :src="proj.imageUrl" :alt="proj.imageAlt" loading="lazy" />
          </div>
          <div class="port-project-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="mono-tag">0{{ idx + 2 }} // {{ proj.domain.toUpperCase() }}</span>
              <span class="tech-pill">{{ proj.metric }}</span>
            </div>
            <h3 class="card-heading">{{ proj.title }}</h3>
            <p class="body-text">{{ proj.summary }}</p>
            <div class="tag-row">
              <span v-for="tech in proj.stack" :key="tech" class="tech-pill">{{ tech }}</span>
            </div>
            <RouterLink :to="`/project-detail/?slug=${proj.slug}`" class="btn-secondary" style="margin-top: auto; width: fit-content;">
              Telusuri Arsitektur
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block" style="padding-top: 12px;" data-cms-id="section_experience_summary">
    <div class="container">
      <div class="panel-card">
        <div class="port-section-head" style="margin-bottom: 12px;">
          <div>
            <span class="mono-tag">REKAM JEJAK</span>
            <h2 class="card-heading" style="font-size: 1.25rem; margin-top: 4px;">Ringkasan Pengalaman Rekayasa</h2>
          </div>
          <RouterLink to="/experience/" class="btn-secondary">Lihat Linimasa Lengkap</RouterLink>
        </div>
        <div class="port-exp-row-grid">
          <div v-for="exp in EXPERIENCE_ITEMS" :key="exp.period" class="port-exp-mini">
            <span class="mono-tag">{{ exp.period }}</span>
            <strong style="display:block; margin-top:4px; color:var(--text-primary);">{{ exp.role }}</strong>
            <span class="body-text" style="font-size:0.84rem;">{{ exp.org }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
