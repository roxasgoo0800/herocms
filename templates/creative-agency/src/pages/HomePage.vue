<script setup lang="ts">
import { ATELIER_WORKS } from '../data/works';
import { useAgencyStore } from '../stores/agencyStore';

const store = useAgencyStore();
const featuredWork = ATELIER_WORKS[0];
const monographWorks = ATELIER_WORKS.slice(1);

const studioSpecs = [
  { index: '01', label: 'Sistem Tipografi DIN', note: 'Hirarki editorial presisi' },
  { index: '02', label: 'Identitas Visual', note: 'Sistem merek lintas media' },
  { index: '03', label: 'Arsitektur Web', note: 'Antarmuka ringan 99+ Lighthouse' },
  { index: '04', label: 'Katalog & Monograf', note: 'Pameran digital & arsip' }
];

const manifestoPillars = [
  { num: 'A.', title: 'Grid & Ritme Optis', desc: 'Setiap piksel ditopang oleh konstruksi kolom terukur dan rasio tipografi klasik tanpa ornamen kosong.' },
  { num: 'B.', title: 'Materialitas Digital', desc: 'Kontras tajam, struktur geometris jujur, serta fotografi kuratorial beresolusi penuh.' },
  { num: 'C.', title: 'Performa Tanpa Kompromi', desc: 'Dibangun dengan kode modular ringan dan cache offline agar arsip selalu siaga di galeri.' }
];
</script>

<template>
  <div>
    <!-- Asymmetric Exhibition Hero -->
    <section class="atelier-hero-section" data-cms-id="section_hero">
      <div class="container">
        <div class="asymmetric-grid">
          <div class="atelier-hero-copy">
            <div>
              <div class="atelier-eyebrow-row" style="margin-bottom: 14px;">
                <span class="atelier-badge-dot" aria-hidden="true"></span>
                <span class="accent-tag">ATELIER DESAIN &amp; TIPOGRAFI SWISS</span>
              </div>
              <h1 class="atelier-display" data-config="roleOrHeadline">
                {{ store.siteConfig.roleOrHeadline }}
              </h1>
              <p class="lead-copy" style="margin-top: 16px;" data-config="bioIntro">
                {{ store.siteConfig.bioIntro }}
              </p>
            </div>

            <div class="atelier-hero-actions">
              <RouterLink to="/works/" class="btn-primary">Buka Arsip Karya</RouterLink>
              <RouterLink to="/contact/" class="btn-secondary">Ajukan Brief Proyek</RouterLink>
            </div>
          </div>

          <figure class="atelier-hero-figure">
            <div class="atelier-hero-frame">
              <span class="exhibition-stamp">EXHIBITION {{ featuredWork.year }}</span>
              <img :src="featuredWork.imageUrl" :alt="featuredWork.imageAlt" />
            </div>
            <figcaption class="atelier-figure-caption">
              <div>
                <div class="accent-tag">{{ featuredWork.indexNo }} · {{ featuredWork.discipline }}</div>
                <div class="work-title" style="margin-top: 4px;">{{ featuredWork.title }}</div>
                <div class="body-copy">{{ featuredWork.client }} — {{ featuredWork.dimensionTag }}</div>
              </div>
              <RouterLink
                :to="{ path: '/work-detail/', query: { slug: featuredWork.slug } }"
                class="btn-secondary"
              >
                Telusuri
              </RouterLink>
            </figcaption>
          </figure>
        </div>

        <!-- Architectural Discipline Ticker -->
        <div class="atelier-strip-wrap">
          <div class="four-col-strip">
            <div v-for="spec in studioSpecs" :key="spec.index" class="spec-cell">
              <span class="spec-index">{{ spec.index }}</span>
              <span class="spec-label">{{ spec.label }}</span>
              <span class="spec-note">{{ spec.note }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Curatorial Monograph Grid -->
    <section class="section-block" data-cms-id="section_selected_works">
      <div class="container">
        <div class="section-rule-header">
          <div>
            <span class="accent-tag">PILIHAN KURATORIAL · MONOGRAF</span>
            <h2 class="atelier-heading" style="margin-top: 6px;">Studi Kasus &amp; Identitas Terpilih</h2>
          </div>
          <RouterLink to="/works/" class="btn-secondary">Lihat Semua Karya ({{ ATELIER_WORKS.length }})</RouterLink>
        </div>

        <div class="two-col-grid">
          <article v-for="work in monographWorks" :key="work.slug" class="monograph-card">
            <div class="monograph-media">
              <img :src="work.imageUrl" :alt="work.imageAlt" />
            </div>
            <div class="monograph-body">
              <div class="monograph-meta-row">
                <span class="accent-tag">{{ work.discipline }} · {{ work.year }}</span>
                <span class="monograph-num">{{ work.indexNo }}</span>
              </div>
              <h3 class="work-title">{{ work.title }}</h3>
              <p class="body-copy">{{ work.summary }}</p>
              <div class="deliverable-list">
                <span v-for="item in work.deliverables" :key="item" class="deliverable-chip">{{ item }}</span>
              </div>
              <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
                <span class="body-copy" style="font-size: 0.82rem;">Klien: <strong>{{ work.client }}</strong></span>
                <RouterLink :to="{ path: '/work-detail/', query: { slug: work.slug } }" class="btn-secondary">
                  Baca Studi
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Atelier Manifesto Dark Plate -->
    <section class="section-block" style="padding-top: 8px;" data-cms-id="section_atelier_manifesto">
      <div class="container">
        <div class="atelier-manifesto-plate">
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <span class="accent-tag">MANIFESTO ATELIER</span>
            <h2 class="manifesto-quote">Presisi ruang negatif adalah disiplin rekayasa, bukan kekosongan.</h2>
            <p class="manifesto-sub">
              Kami bermitra dengan museum, penerbit independen, dan institusi teknologi untuk membangun sistem identitas serta antarmuka publik yang tahan uji waktu.
            </p>
            <div class="atelier-hero-actions" style="margin-top: 6px;">
              <RouterLink to="/studio/" class="btn-primary">Profil Atelier</RouterLink>
              <RouterLink to="/contact/" class="btn-secondary">Diskusikan Proyek</RouterLink>
            </div>
          </div>

          <div class="method-rows">
            <div v-for="pillar in manifestoPillars" :key="pillar.num" class="method-row">
              <span class="method-num">{{ pillar.num }}</span>
              <div>
                <div style="font-weight: 700; font-size: 0.96rem; color: #ffffff;">{{ pillar.title }}</div>
                <p class="manifesto-sub" style="margin-top: 4px; font-size: 0.86rem;">{{ pillar.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
