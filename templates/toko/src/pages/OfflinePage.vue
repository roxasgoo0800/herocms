<script setup lang="ts">
import { useStoreCmsStore } from '../stores/storeCmsStore';
import StoreIcon from '../components/StoreIcon.vue';

const cms = useStoreCmsStore();
</script>

<template>
  <section class="section-block">
    <div class="container container--reading">
      <article class="summary-box" style="max-width: 680px; margin: 0 auto; display: grid; gap: 16px;">
        <span class="stock-pill stock-pill-low" style="justify-self: start;">
          <StoreIcon name="wifi-off" :size="15" />
          <span>Mode Offline PWA</span>
        </span>
        <h1 class="store-section-title">Jelajah Katalog Offline, {{ cms.siteConfig.siteName }}</h1>
        <p class="lead-copy">
          Katalog produk, galeri foto, spesifikasi bahan, dan isi keranjang belanja Anda tetap tersimpan secara lokal pada perangkat ini meski jaringan internet terputus.
        </p>
        <div style="border-top: 1px solid var(--border-subtle); padding-top: 14px; display: grid; gap: 8px;">
          <p class="body-copy">
            <strong>Tersedia Tanpa Internet:</strong> Beranda, Katalog Produk, Kategori, Pencarian Lokal, Detail Produk, Keranjang Belanja, Tentang Kami, dan Kebijakan Toko.
          </p>
          <p class="body-copy">
            <strong>Memerlukan Koneksi Aktif:</strong> Mengirimkan pesan checkout melalui tautan WhatsApp (<code>wa.me</code>) atau email resmi.
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <RouterLink to="/catalog/" class="btn-primary">Buka Katalog Tersimpan</RouterLink>
          <RouterLink to="/cart/" class="btn-secondary">Lihat Keranjang</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
