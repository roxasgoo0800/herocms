<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import { CASE_STUDIES, ENTERPRISE_SERVICES } from '../data/enterprise-data';

const cms = useCmsStore();

const governanceMetrics = [
  { code: '01 / RUNTIME', title: 'Kontainer Non-Root cgroups v2', desc: 'Batas CPU, RAM 256MB, dan UID terisolasi untuk setiap beban kerja penyewa.' },
  { code: '02 / BASIS DATA', title: 'PostgreSQL Row-Level Security', desc: 'Pemisahan baris data tenant langsung di engine SQL produksi tanpa kebocoran.' },
  { code: '03 / INGRESS', title: 'Traefik v3 TLS 1.3 & Rate Limit', desc: 'Validasi subdomain RFC-1123 serta pembatasan laju rute otentikasi.' },
  { code: '04 / KEAMANAN', title: 'Suite Pentest HTTP Per Layanan', desc: 'Verifikasi otomatis CSRF, JWT, path traversal, dan security headers sebelum rilis.' }
];
</script>

<template>
  <section class="enterprise-hero-band" data-cms-id="section_hero">
    <div class="container hero-split">
      <div class="reveal-item">
        <p class="kicker-line">DIVISI INFRASTRUKTUR &amp; SISTEM KORPORAT</p>
        <h1 class="display-title" data-config="roleOrHeadline">{{ cms.siteConfig.roleOrHeadline }}</h1>
        <p class="lead-copy" style="margin-top: 18px; max-width: 56ch;" data-config="bioIntro">
          {{ cms.siteConfig.bioIntro }}
        </p>
        <div class="hero-actions">
          <RouterLink to="/services/" class="btn-primary">Tinjau Katalog Layanan</RouterLink>
          <RouterLink to="/portfolio/" class="btn-secondary">Lihat Studi Kasus</RouterLink>
        </div>

        <dl class="hero-sla-strip">
          <div>
            <dt>UPTIME SLA</dt>
            <dd>99.98%</dd>
          </div>
          <div>
            <dt>EDGE OVERHEAD</dt>
            <dd>&lt; 18ms</dd>
          </div>
          <div>
            <dt>ISOLASI</dt>
            <dd>UID 10001</dd>
          </div>
        </dl>
      </div>

      <figure class="enterprise-hero-media">
        <div class="hero-media-frame">
          <img
            :src="'./images/hero-datacenter.jpg'"
            alt="Pusat kendali operasi infrastruktur cloud dan pusat data modern"
            loading="eager"
          />
        </div>
        <figcaption class="hero-media-caption">
          <span class="mono-label">OPERATIONS &amp; INFRASTRUCTURE GOVERNANCE</span>
          <span class="mono-label">ISO-READY SANDBOX &bull; JAKARTA</span>
        </figcaption>
      </figure>
    </div>

    <div class="governance-strip">
      <div class="container governance-strip-grid">
        <article v-for="item in governanceMetrics" :key="item.code" class="governance-cell">
          <span class="mono-label">{{ item.code }}</span>
          <h2 class="gov-cell-title">{{ item.title }}</h2>
          <p class="body-copy">{{ item.desc }}</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block section-surface" data-cms-id="section_services">
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">KAPABILITAS INTI</span>
          <h2 class="section-title" style="margin-top: 8px;">Tiga Pilar Praktik Rekayasa</h2>
        </div>
        <RouterLink to="/services/" class="btn-secondary">Buka Seluruh Layanan</RouterLink>
      </div>

      <div class="ledger-list">
        <article v-for="(srv, idx) in ENTERPRISE_SERVICES" :key="srv.slug" class="ledger-item">
          <span class="mono-label">0{{ idx + 1 }} / {{ srv.category.toUpperCase() }}</span>
          <div>
            <h3 class="card-title">{{ srv.title }}</h3>
            <p class="body-copy" style="margin-top: 6px;">{{ srv.summary }}</p>
          </div>
          <div class="ledger-meta-col">
            <span class="status-tag">{{ srv.slaTarget }}</span>
            <RouterLink :to="`/service-detail/?service=${srv.slug}`" class="btn-secondary">Spesifikasi</RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_case_studies">
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">REKAM IMPLEMENTASI</span>
          <h2 class="section-title" style="margin-top: 8px;">Studi Kasus Terpilih</h2>
        </div>
        <RouterLink to="/portfolio/" class="btn-secondary">Semua Studi Kasus</RouterLink>
      </div>

      <div class="case-featured-grid">
        <article
          v-for="(cs, i) in CASE_STUDIES"
          :key="cs.id"
          class="case-visual-card"
          :class="{ 'case-visual-card--lead': i === 0 }"
        >
          <div class="case-media-box">
            <img :src="cs.imageUrl" :alt="cs.imageAlt" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ cs.clientType }}</span>
              <span class="case-metric-pill">{{ cs.metricValue }} &bull; {{ cs.metricLabel }}</span>
            </div>
            <h3 class="card-title">{{ cs.title }}</h3>
            <p class="body-copy">{{ cs.architecture }}</p>
            <p class="case-outcome-line"><strong>Dampak:</strong> {{ cs.outcome }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block-compact enterprise-dark-cta" data-cms-id="section_contact_cta">
    <div class="container enterprise-cta-flex">
      <div>
        <span class="mono-label" style="color: #93c5fd;">TINJAUAN ARSITEKTUR EKSEKUTIF</span>
        <h2 class="section-title" style="color: #ffffff; margin-top: 8px;">Siap Mengaudit Kesiapan Infrastruktur Anda?</h2>
        <p class="body-copy" style="color: #cbd5e1; max-width: 58ch; margin-top: 8px;">
          Tim arsitek kami menyusun evaluasi isolasi data, topologi kontainer, dan proyeksi reliabilitas dalam sesi teknis terstruktur.
        </p>
      </div>
      <div class="hero-actions" style="margin-top: 0;">
        <RouterLink to="/contact/" class="btn-primary">Jadwalkan Konsultasi</RouterLink>
        <RouterLink to="/service-detail/" class="btn-secondary">Unduh Daftar Artefak</RouterLink>
      </div>
    </div>
  </section>
</template>
