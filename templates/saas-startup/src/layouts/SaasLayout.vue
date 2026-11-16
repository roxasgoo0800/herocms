<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useSaasStore } from '../stores/saasStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const route = useRoute();
const store = useSaasStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const drawerOpen = ref(false);
const footerYear = new Date().getFullYear();

const navLinks = [
  { to: '/', label: 'Produk' },
  { to: '/features/', label: 'Kapabilitas' },
  { to: '/pricing/', label: 'Harga & Kuota' },
  { to: '/docs/', label: 'Dokumentasi API' },
  { to: '/contact/', label: 'Kontak' }
];

const activePath = computed(() => route.path);

function isNavActive(to: string): boolean {
  if (to === '/') return activePath.value === '/';
  return activePath.value.startsWith(to.replace(/\/$/, ''));
}

function handleEscape(e: KeyboardEvent) {
  if (e.key === 'Escape' && drawerOpen.value) {
    drawerOpen.value = false;
  }
}

watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false;
  }
);

onMounted(() => document.addEventListener('keydown', handleEscape));
onUnmounted(() => document.removeEventListener('keydown', handleEscape));
</script>

<template>
  <div class="saas-shell">
    <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

    <header class="saas-header" data-cms-id="saas_header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand-link">
          <span class="brand-mark" data-config="brandMark">{{ store.brandMark }}</span>
          <span data-config="siteName">{{ store.siteConfig.siteName }}</span>
        </RouterLink>

        <nav class="desktop-nav" aria-label="Navigasi Produk">
          <RouterLink
            v-for="item in navLinks"
            :key="item.to"
            :to="item.to"
            class="nav-link"
            :aria-current="isNavActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <div class="header-actions">
          <button
            id="theme-toggle-btn"
            type="button"
            class="btn-icon"
            :aria-pressed="store.isDarkTheme ? 'true' : 'false'"
            @click="store.toggleTheme()"
          >
            {{ store.isDarkTheme ? 'Terang' : 'Gelap' }}
          </button>
          <button
            id="mobile-menu-toggle"
            type="button"
            class="btn-icon mobile-menu-toggle"
            :aria-expanded="drawerOpen ? 'true' : 'false'"
            aria-controls="mobile-drawer"
            @click="drawerOpen = !drawerOpen"
          >
            {{ drawerOpen ? 'Tutup' : 'Menu' }}
          </button>
        </div>
      </div>
    </header>

    <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu Mobile" :hidden="!drawerOpen">
      <RouterLink
        v-for="item in navLinks"
        :key="item.to"
        :to="item.to"
        class="mobile-drawer-link"
        @click="drawerOpen = false"
      >
        {{ item.label }}
      </RouterLink>
    </nav>

    <PwaPrompt />

    <main id="main-content">
      <slot />
    </main>

    <footer class="saas-footer" data-cms-id="saas_footer">
      <div class="container footer-row">
        <span>
          &copy; <span id="footer-year">{{ footerYear }}</span>&#32;<span data-config="siteName">{{ store.siteConfig.siteName }}</span>
          &bull; Container &amp; Edge Control Plane
        </span>
        <div class="footer-links-inline">
          <a :href="`mailto:${store.siteConfig.contactEmail}`" data-config="contactEmail">
            {{ store.siteConfig.contactEmail }}
          </a>
          <RouterLink to="/offline/">{{ offlineReady ? 'Docs Siap Offline' : 'Akses Offline' }}</RouterLink>
          <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
            Pasang Console
          </button>
        </div>
      </div>
    </footer>
  </div>
</template>
