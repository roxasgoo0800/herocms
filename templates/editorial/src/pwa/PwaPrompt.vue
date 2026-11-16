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
      <span>Mode Offline: Seluruh artikel &amp; edisi arsip publik tetap dapat dibaca tanpa koneksi internet.</span>
      <RouterLink to="/offline/" class="pwa-banner-link">Info Offline</RouterLink>
    </div>

    <div v-if="needRefresh" class="pwa-toast" role="alertdialog" aria-label="Edisi Terbaru Tersedia">
      <div class="pwa-toast-copy">
        <strong>Pembaruan Artikel Tersedia</strong>
        <span>Muat ulang untuk melihat edisi artikel dan catatan redaksi terbaru.</span>
      </div>
      <div class="pwa-toast-actions">
        <button type="button" class="btn-outline pwa-btn-sm" @click="dismissNeedRefresh">Nanti</button>
        <button type="button" class="btn-action pwa-btn-sm" @click="confirmUpdate">Muat Ulang</button>
      </div>
    </div>
  </div>
</template>
