<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();
</script>

<template>
  <div>
    <section class="section-block" data-cms-id="section_about">
      <div class="container">
        <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Profil & Metodologi Perusahaan' }]" />

        <div class="positioning-split">
          <div class="positioning-left">
            <span class="mono-label">{{ cms.aboutCompany.eyebrow }}</span>
            <h1
              class="display-title"
              style="margin-top: 8px;"
              data-cms-child="section_about_heading"
              data-cms-field="content.title"
            >
              {{ cms.aboutCompany.title }}
            </h1>
            <p
              class="lead-copy"
              style="margin-top: 16px;"
              data-cms-child="section_about_text"
              data-cms-field="content.lead"
            >
              {{ cms.aboutCompany.lead }}
            </p>

            <div class="spec-panel" style="margin-top: 24px;">
              <div class="spec-row">
                <span class="spec-key">FOKUS PRAKTIK</span>
                <span class="spec-val">Cloud, Data RLS, AppSec &amp; Modernisasi Sistem Inti</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">MODEL PENUGASAN</span>
                <span class="spec-val">Audit Arsitektur (3-4 Minggu) &amp; Pendampingan (6-14 Minggu)</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">BASIS KOORDINASI</span>
                <span class="spec-val">Jakarta Selatan &bull; Surabaya</span>
              </div>
            </div>

            <div class="hero-actions">
              <RouterLink to="/company/leadership" class="btn-primary">
                <span>Lihat Jajaran Pimpinan Praktik</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <RouterLink to="/consultation" class="btn-secondary">
                <span>Ajukan Diskusi Awal</span>
              </RouterLink>
            </div>
          </div>

          <div class="positioning-right">
            <figure class="editorial-photo-frame">
              <img
                :src="cms.aboutCompany.studioImage"
                :alt="cms.aboutCompany.studioImageAlt"
                width="1120"
                height="700"
                loading="eager"
              />
              <figcaption class="editorial-inset-caption">
                <span>{{ cms.aboutCompany.studioImageAlt }}</span>
                <span class="mono-label">STUDIO REKAYASA</span>
              </figcaption>
            </figure>

            <div style="display: flex; flex-direction: column; gap: 16px;">
              <p
                v-for="(para, idx) in cms.aboutCompany.narrativeParagraphs"
                :key="idx"
                class="body-copy"
              >
                {{ para }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block section-block--surface">
      <div class="container">
        <span class="mono-label">PRINSIP KERJA &amp; ETIKA REKAYASA</span>
        <h2 class="section-title" style="margin-top: 8px; margin-bottom: 36px;">
          Tiga Pilar Pendekatan Arsitektur Kami
        </h2>

        <div class="three-col-grid">
          <article
            v-for="item in cms.aboutCompany.operatingPrinciples"
            :key="item.code"
            class="surface-card"
          >
            <span class="mono-label">{{ item.code }}</span>
            <h3 class="subsection-title">{{ item.title }}</h3>
            <p class="body-copy">{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="container">
        <span class="mono-label">TAHAPAN KOLABORASI</span>
        <h2 class="section-title" style="margin-top: 8px; margin-bottom: 36px;">
          Bagaimana Kami Bekerja Bersama Tim Rekayasa Internal Anda
        </h2>

        <div class="process-timeline-grid">
          <div
            v-for="stage in cms.engagementStages"
            :key="stage.step"
            class="process-stage-col"
          >
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="mono-label">{{ stage.step }} // {{ stage.phaseName }}</span>
              <span class="status-tag">{{ stage.durationHint }}</span>
            </div>
            <h3 class="card-title" style="margin-top: 4px;">{{ stage.title }}</h3>
            <p class="body-copy" style="font-size: 0.94rem; flex: 1;">{{ stage.summary }}</p>
            <div style="padding-top: 12px; border-top: 1px solid var(--border-subtle);">
              <span class="mono-label" style="font-size: 0.66rem; color: var(--text-muted);">ARTEFAK SERAH TERIMA</span>
              <p style="font-size: 0.84rem; font-weight: 600; color: var(--text-primary); margin-top: 2px;">
                {{ stage.keyArtifact }}
              </p>
            </div>
          </div>
        </div>

        <div class="surface-card" style="margin-top: 48px;">
          <div class="two-col-grid" style="align-items: center;">
            <div>
              <span class="mono-label">KERAHASIAAN &amp; TATA KELOLA</span>
              <h3 class="subsection-title" style="margin-top: 6px;">
                Standar Kerahasiaan Data &amp; Kepemilikan Artefak
              </h3>
              <ul class="editorial-checklist" style="margin-top: 16px;">
                <li v-for="comm in cms.aboutCompany.governanceCommitments" :key="comm">
                  <EnterpriseIcon name="shield" :size="17" />
                  <span>{{ comm }}</span>
                </li>
              </ul>
            </div>
            <div style="display: flex; flex-direction: column; gap: 14px; align-items: flex-start;">
              <p class="body-copy">
                Ingin mengenal latar belakang para Principal Architect yang memimpin setiap praktik domain kami?
              </p>
              <RouterLink to="/company/leadership" class="btn-primary">
                <span>Buka Profil Pimpinan &amp; Arsitek Utama</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
