<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useUmkmStore } from '../stores/umkmStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const route = useRoute();
const store = useUmkmStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const drawerOpen = ref(false);
const footerYear = new Date().getFullYear();

const navLinks = [
  { to: '/', label: 'Beranda', drawerLabel: 'Beranda' },
  { to: '/menu/', label: 'Menu & Paket', drawerLabel: 'Menu & Paket' },
  { to: '/about/', label: 'Cerita Usaha', drawerLabel: 'Cerita Usaha' },
  { to: '/location/', label: 'Lokasi & Jam', drawerLabel: 'Lokasi & Jam' },
  { to: '/order/', label: 'Pesan', drawerLabel: 'Pesan & Reservasi' }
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
  <div class="umkm-shell">
    <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

    <header class="umkm-header" data-cms-id="umkm_header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand-link">
          <span class="brand-emblem" data-config="brandMark">{{ store.brandMark }}</span>
          <span data-config="siteName">{{ store.siteConfig.siteName }}</span>
        </RouterLink>

        <nav class="desktop-nav" aria-label="Navigasi Usaha">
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
        {{ item.drawerLabel }}
      </RouterLink>
    </nav>

    <PwaPrompt />

    <main id="main-content">
      <slot />
    </main>

    <footer class="umkm-footer" data-cms-id="umkm_footer">
      <div class="container footer-row">
        <div>
          <span>
            &copy; <span id="footer-year">{{ footerYear }}</span>&#32;<span data-config="siteName">{{ store.siteConfig.siteName }}</span>
          </span>
          &middot;
          <span data-config="businessAddress">{{ store.siteConfig.businessAddress }}</span>
        </div>
        <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
          <RouterLink to="/offline/">{{ offlineReady ? 'Menu Siap Offline' : 'Info Offline' }}</RouterLink>
          <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
            Pasang Menu Kedai
          </button>
          <RouterLink to="/order/">Pesan WhatsApp</RouterLink>
        </div>
      </div>
    </footer>
  </div>
</template>
