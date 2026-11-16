<script setup lang="ts">
import { useCartStore } from '../stores/cartStore';
import StoreIcon from './StoreIcon.vue';

const cart = useCartStore();
</script>

<template>
  <div class="toast-stack" aria-live="polite" aria-atomic="true">
    <div
      v-for="toast in cart.toasts"
      :key="toast.id"
      class="toast-banner"
      :class="`toast-${toast.tone}`"
      role="status"
    >
      <StoreIcon :name="toast.tone === 'error' ? 'alert' : toast.tone === 'warning' ? 'info' : 'check'" :size="16" />
      <span class="toast-text">{{ toast.message }}</span>
      <button
        type="button"
        class="toast-close-btn"
        aria-label="Tutup notifikasi"
        @click="cart.dismissToast(toast.id)"
      >
        <StoreIcon name="close" :size="14" />
      </button>
    </div>
  </div>
</template>
