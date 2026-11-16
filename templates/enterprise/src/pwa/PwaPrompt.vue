<script setup lang="ts">
import { usePwaSupport } from './usePwa';

const {
  isOnline,
  needRefresh,
  dismissNeedRefresh,
  confirmUpdate
} = usePwaSupport();
</script>

<template>
  <div class="pwa-ui-root" aria-live="polite">
    <div v-if="!isOnline" class="pwa-offline-banner" role="status">
      <span>Mode Offline: Profil perusahaan &amp; katalog layanan tersedia dari cache lokal. Pengiriman formulir membutuhkan koneksi internet.</span>
      <RouterLink to="/offline/" class="pwa-banner-link">Info Offline</RouterLink>
    </div>

    <div v-if="needRefresh" class="pwa-toast" role="alertdialog" aria-label="Pembaruan Aplikasi Tersedia">
      <div class="pwa-toast-copy">
        <strong>Versi Baru Tersedia</strong>
        <span>Muat ulang untuk menerapkan pembaruan konten dan aplikasi terbaru.</span>
      </div>
      <div class="pwa-toast-actions">
        <button type="button" class="btn-secondary pwa-btn-sm" @click="dismissNeedRefresh">Nanti</button>
        <button type="button" class="btn-primary pwa-btn-sm" @click="confirmUpdate">Muat Ulang</button>
      </div>
    </div>
  </div>
</template>
