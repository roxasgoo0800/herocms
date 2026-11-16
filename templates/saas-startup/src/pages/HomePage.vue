<script setup lang="ts">
import { useSaasStore } from '../stores/saasStore';
import ConsoleMockup from '../components/ConsoleMockup.vue';

const store = useSaasStore();
const ecosystemItems = [
  'Docker Engine SDK',
  'Traefik v3 Edge',
  'PostgreSQL 16 RLS',
  'Redis 7 Cache',
  'Nginx Alpine UID 10001',
  'Vite + Vue 3 PWA'
];
</script>

<template>
  <section class="section-block saas-hero-band" data-cms-id="section_hero">
    <div class="container saas-hero-split">
      <div>
        <span class="saas-kicker">EDGE ORCHESTRATION PLATFORM</span>
        <h1 class="saas-display" style="margin-top: 10px;" data-config="roleOrHeadline">
          {{ store.siteConfig.roleOrHeadline }}
        </h1>
        <p class="lead-copy" style="margin-top: 16px; max-width: 52ch;" data-config="bioIntro">
          {{ store.siteConfig.bioIntro }}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:26px;">
          <RouterLink to="/pricing/" class="btn-primary">Hitung Kebutuhan Kuota</RouterLink>
          <RouterLink to="/docs/" class="btn-secondary">Baca Referensi API</RouterLink>
        </div>

        <dl class="saas-trust-strip">
          <div>
            <dt>PROVISIONING</dt>
            <dd>&lt; 450 ms</dd>
          </div>
          <div>
            <dt>ISOLASI</dt>
            <dd>cgroups v2</dd>
          </div>
          <div>
            <dt>UPTIME TARGET</dt>
            <dd>99.98% SLA</dd>
          </div>
        </dl>
      </div>

      <ConsoleMockup />
    </div>
  </section>

  <section class="ecosystem-bar" data-cms-id="section_ecosystem">
    <div class="container ecosystem-inner">
      <span class="ecosystem-label">TERINTEGRASI DENGAN EKOSISTEM:</span>
      <div class="ecosystem-pills">
        <span v-for="tech in ecosystemItems" :key="tech" class="eco-pill">{{ tech }}</span>
      </div>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_architecture">
    <div class="container two-col-grid" style="align-items: center;">
      <figure class="arch-visual-frame">
        <img
          :src="'./images/architecture-edge.svg'"
          alt="Diagram topologi Traefik Edge v3, validator RFC-1123, dan kontainer non-root cgroups v2"
          loading="lazy"
        />
      </figure>
      <div>
        <span class="saas-kicker">KEAMANAN &amp; RELIABILITAS</span>
        <h2 class="saas-heading" style="margin-top: 8px;">Isolasi Kontainer Read-Only Tanpa Kompromi Performa</h2>
        <p class="lead-copy" style="margin-top: 12px;">
          Setiap situs pelanggan berjalan pada proses Nginx UID 10001 tersendiri dengan batas memori deterministik dan snapshot rollback otomatis.
        </p>
        <ul class="saas-check-list">
          <li><strong>Validasi Subdomain Ketat:</strong> Menolak karakter berbahaya sebelum menulis label Traefik v3.</li>
          <li><strong>Row-Level Security:</strong> Memastikan batas data antar organisasi dijaga langsung di engine PostgreSQL.</li>
          <li><strong>Snapshot &amp; Rollback 1-Klik:</strong> Memulihkan rilis sebelumnya seketika tanpa downtime.</li>
        </ul>
        <div style="margin-top: 22px; display:flex; gap:12px; flex-wrap:wrap;">
          <RouterLink to="/features/" class="btn-primary">Jelajahi Kapabilitas</RouterLink>
          <RouterLink to="/contact/" class="btn-secondary">Minta Akses Sandbox</RouterLink>
        </div>
      </div>
    </div>
  </section>

  <section class="section-block saas-tiers-band" data-cms-id="section_tiers_preview">
    <div class="container">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px; margin-bottom:24px; flex-wrap:wrap;">
        <div>
          <span class="saas-kicker">SKALABILITAS TRANSPARAN</span>
          <h2 class="saas-heading" style="margin-top: 6px;">Arsitektur Siap Berkembang dari 1 hingga Ratusan Node</h2>
        </div>
        <RouterLink to="/pricing/" class="btn-secondary">Buka Kalkulator Kuota &rarr;</RouterLink>
      </div>

      <div class="three-col-grid">
        <article class="tier-card">
          <span class="tier-tag">STARTER POD</span>
          <strong class="tier-price">Rp 69.000 <small>/ node / bln</small></strong>
          <p class="body-copy">Cocok untuk situs profil independen dan portofolio produk bertrafik stabil.</p>
          <span class="tier-spec">256 MB RAM &bull; 0.5 vCPU &bull; TLS 1.3 Otomatis</span>
        </article>
        <article class="tier-card tier-card--highlight">
          <span class="tier-tag">GROWTH FLEET</span>
          <strong class="tier-price">Rp 55.000 <small>/ node (tahunan)</small></strong>
          <p class="body-copy">Paket tahunan hemat 20% dengan snapshot rollback otomatis dan domain kustom.</p>
          <span class="tier-spec">Multi-Node &bull; Custom Domain &bull; Snapshot Rollback</span>
        </article>
        <article class="tier-card">
          <span class="tier-tag">DEDICATED CLUSTER</span>
          <strong class="tier-price">Kustom SLA</strong>
          <p class="body-copy">Dedicated PostgreSQL RLS cluster, audit pentest rutin, dan isolasi jaringan privat.</p>
          <span class="tier-spec">Private Network &bull; Security Gate CI &bull; 24/7 Support</span>
        </article>
      </div>
    </div>
  </section>
</template>
