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
      <span>Mode Offline: Portofolio &amp; studi kasus publik tersedia dari cache lokal. Tautan GitHub &amp; kontak memerlukan internet.</span>
      <RouterLink to="/offline/" class="pwa-banner-link">Info Offline</RouterLink>
    </div>

    <div v-if="needRefresh" class="pwa-toast" role="alertdialog" aria-label="Pembaruan Portofolio">
      <div class="pwa-toast-copy">
        <strong>Pembaruan Portofolio</strong>
        <span>Muat ulang untuk menampilkan versi proyek &amp; studi kasus terbaru.</span>
      </div>
      <div class="pwa-toast-actions">
        <button type="button" class="btn-secondary pwa-btn-sm" @click="dismissNeedRefresh">Tunda</button>
        <button type="button" class="btn-primary pwa-btn-sm" @click="confirmUpdate">Muat Ulang</button>
      </div>
    </div>
  </div>
</template>
