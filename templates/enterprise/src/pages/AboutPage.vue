<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';

const cms = useCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_about_intro">
    <div class="container hero-split" style="padding: 0; align-items: center;">
      <div>
        <nav class="page-breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Beranda</RouterLink>
          <span>/</span>
          <span>Perusahaan</span>
        </nav>
        <h1 class="display-title" style="max-width: 18ch;">Disiplin Rekayasa yang Dapat Diaudit dan Dipelihara Jangka Panjang</h1>
        <p class="lead-copy" style="max-width: 58ch; margin-top: 16px;">
          <span data-config="siteName">{{ cms.siteConfig.siteName }}</span> didirikan oleh kelompok arsitek sistem dan insinyur backend yang berfokus pada ketahanan infrastruktur produksi, dokumentasi terbuka, dan transfer pengetahuan menyeluruh ke tim internal klien.
        </p>
      </div>
      <figure class="enterprise-hero-media">
        <div class="hero-media-frame">
          <img
            :src="'./images/case-finance.jpg'"
            alt="Tim arsitek infrastruktur dan pimpinan teknis di ruang tinjauan arsitektur"
            loading="eager"
          />
        </div>
        <figcaption class="hero-media-caption">
          <span class="mono-label">EXECUTIVE ENGINEERING SQUAD</span>
          <span class="mono-label">JAKARTA &bull; BANDUNG</span>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="section-block section-surface" data-cms-id="section_about_principles">
    <div class="container two-col-grid">
      <article class="surface-card">
        <span class="mono-label">PRINSIP 01</span>
        <h2 class="card-title">Tidak Ada Ketergantungan Tersembunyi</h2>
        <p class="body-copy">Setiap komponen infrastruktur didefinisikan secara deklaratif dengan skrip migrasi dan konfigurasi yang dimiliki sepenuhnya oleh tim klien.</p>
      </article>
      <article class="surface-card">
        <span class="mono-label">PRINSIP 02</span>
        <h2 class="card-title">Isolasi Keamanan Sejak Desain Awal</h2>
        <p class="body-copy">Pembatasan hak akses proses, kebijakan Row-Level Security, dan pengujian penetrasi dijalankan sebelum kode masuk ke lingkungan produksi.</p>
      </article>
      <article class="surface-card">
        <span class="mono-label">PRINSIP 03</span>
        <h2 class="card-title">Observabilitas Berbasis Bukti</h2>
        <p class="body-copy">Keputusan peningkatan kapasitas dan optimasi selalu didasarkan pada metrik nyata dari sistem terukur, bukan perkiraan kasar.</p>
      </article>
      <article class="surface-card">
        <span class="mono-label">PRINSIP 04</span>
        <h2 class="card-title">Kesiapan Tim Operasional</h2>
        <p class="body-copy">Setiap proyek ditutup dengan sesi pelatihan insiden, buku panduan darurat, dan pendampingan serah terima operasional.</p>
      </article>
    </div>
  </section>
</template>
