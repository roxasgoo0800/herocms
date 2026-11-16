<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useEducationStore } from '../stores/educationStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const route = useRoute();
const store = useEducationStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const drawerOpen = ref(false);
const footerYear = new Date().getFullYear();

const navLinks = [
  { to: '/', label: 'Beranda', drawerLabel: 'Beranda' },
  { to: '/courses/', label: 'Katalog Kursus', drawerLabel: 'Katalog Kursus' },
  { to: '/course/?slug=docker-isolation-cgroups', matchPrefix: '/course', label: 'Ruang Belajar', drawerLabel: 'Ruang Belajar' },
  { to: '/instructor/', label: 'Pengajar', drawerLabel: 'Profil Pengajar' },
  { to: '/dashboard/', label: 'Dasbor Siswa', drawerLabel: 'Dasbor Siswa' }
];

const activePath = computed(() => route.path);

function isNavActive(item: { to: string; matchPrefix?: string }): boolean {
  if (item.matchPrefix) return activePath.value.startsWith(item.matchPrefix);
  if (item.to === '/') return activePath.value === '/';
  return activePath.value.startsWith(item.to.replace(/\/$/, ''));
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
  <div class="lms-shell">
    <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

    <header class="lms-header" data-cms-id="lms_header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand-link">
          <span class="brand-badge" data-config="brandMark">{{ store.brandMark }}</span>
          <span data-config="siteName">{{ store.siteConfig.siteName }}</span>
        </RouterLink>

        <nav class="desktop-nav" aria-label="Navigasi Akademi">
          <RouterLink
            v-for="item in navLinks"
            :key="item.to"
            :to="item.to"
            class="nav-link"
            :aria-current="isNavActive(item) ? 'page' : undefined"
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

    <footer class="lms-footer" data-cms-id="lms_footer">
      <div class="container footer-row">
        <span>
          &copy; <span id="footer-year">{{ footerYear }}</span>&#32;<span data-config="siteName">{{ store.siteConfig.siteName }}</span>
          <template v-if="store.siteConfig.supportEmail">
            &middot;
            <a :href="`mailto:${store.siteConfig.supportEmail}`" data-config="supportEmail">
              {{ store.siteConfig.supportEmail }}
            </a>
          </template>
        </span>
        <div class="footer-links-inline">
          <RouterLink to="/courses/">Katalog Kursus</RouterLink>
          <RouterLink to="/dashboard/">Dasbor Siswa</RouterLink>
          <RouterLink to="/offline/">{{ offlineReady ? 'Siap Offline PWA' : 'Akses Offline' }}</RouterLink>
          <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
            Pasang LMS
          </button>
        </div>
      </div>
    </footer>
  </div>
</template>
