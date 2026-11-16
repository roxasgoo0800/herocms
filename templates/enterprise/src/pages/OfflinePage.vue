<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';

const cms = useCmsStore();
</script>

<template>
  <section class="section-block">
    <div class="container container--reading">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Status Offline' }]" />

      <article class="surface-card" style="padding: 28px;">
        <span class="status-tag">STATUS KONEKTIVITAS PWA</span>
        <h1 class="section-title">Akses Offline {{ cms.brandName }}</h1>
        <p class="lead-copy">
          Halaman profil perusahaan, jajaran pimpinan, katalog layanan, solusi industri, arsip studi kasus, dan catatan wawasan telah di-precache agar tetap dapat ditinjau ketika koneksi internet terputus.
        </p>
        <div class="spec-panel" style="margin-top: 8px;">
          <div class="spec-row">
            <span class="spec-key">TERSEDIA OFFLINE</span>
            <span class="spec-val">Seluruh Profil, Layanan, Studi Kasus &amp; Wawasan</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">BUTUH INTERNET</span>
            <span class="spec-val">Pengiriman Email / Integrasi API Eksternal</span>
          </div>
        </div>
        <div class="hero-actions">
          <RouterLink to="/" class="btn-primary">Kembali ke Beranda</RouterLink>
          <RouterLink to="/services/" class="btn-secondary">Lihat Layanan</RouterLink>
          <RouterLink to="/portfolio/" class="btn-secondary">Arsip Studi Kasus</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
