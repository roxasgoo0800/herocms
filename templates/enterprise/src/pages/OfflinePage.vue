<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';

const cms = useCmsStore();
</script>

<template>
  <section class="section-block">
    <div class="container">
      <article class="surface-card" style="max-width: 680px; margin: 0 auto;">
        <span class="status-tag">STATUS KONEKTIVITAS PWA</span>
        <h1 class="section-title">Akses Offline {{ cms.siteConfig.siteName }}</h1>
        <p class="lead-copy">
          Halaman profil perusahaan, layanan rekayasa, spesifikasi teknis, dan arsip studi kasus telah di-precache untuk dapat dibaca tanpa koneksi internet.
        </p>
        <div class="spec-panel" style="margin-top: 8px;">
          <div class="spec-row">
            <span class="spec-key">TERSEDIA OFFLINE</span>
            <span class="spec-val">Beranda, Tentang, Layanan, Studi Kasus</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">BUTUH INTERNET</span>
            <span class="spec-val">Pengiriman Formulir Kontak Eksternal</span>
          </div>
        </div>
        <div class="hero-actions">
          <RouterLink to="/" class="btn-primary">Kembali ke Beranda</RouterLink>
          <RouterLink to="/services/" class="btn-secondary">Lihat Layanan</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
