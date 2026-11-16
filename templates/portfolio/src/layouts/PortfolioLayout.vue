<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { usePortfolioStore } from '../stores/portfolioStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const cms = usePortfolioStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const mobileMenuOpen = ref(false);
const currentYear = new Date().getFullYear();

function closeDrawer() { mobileMenuOpen.value = false; }
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) mobileMenuOpen.value = false;
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

  <header class="site-header" data-cms-id="port_header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand-link" @click="closeDrawer">
        <span class="brand-monogram" data-config="brandMark">{{ cms.brandMark }}</span>
        <span data-config="siteName">{{ cms.siteConfig.siteName }}</span>
      </RouterLink>
      <nav class="desktop-nav" aria-label="Navigasi Portofolio">
        <RouterLink to="/" class="nav-link">Beranda</RouterLink>
        <RouterLink to="/about/" class="nav-link">Tentang</RouterLink>
        <RouterLink to="/experience/" class="nav-link">Pengalaman</RouterLink>
        <RouterLink to="/skills/" class="nav-link">Keahlian</RouterLink>
        <RouterLink to="/projects/" class="nav-link">Proyek</RouterLink>
        <RouterLink to="/contact/" class="nav-link">Kontak</RouterLink>
      </nav>
      <div class="header-actions">
        <button
          type="button"
          id="theme-toggle-btn"
          class="btn-icon"
          :aria-pressed="!cms.isDarkTheme ? 'true' : 'false'"
          @click="cms.toggleTheme"
        >
          {{ cms.isDarkTheme ? 'Terang' : 'Gelap' }}
        </button>
        <button
          type="button"
          id="mobile-menu-toggle"
          class="btn-icon mobile-menu-toggle"
          :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
          aria-controls="mobile-drawer"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
        </button>
      </div>
    </div>
  </header>

  <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu Mobile" :hidden="!mobileMenuOpen">
    <RouterLink to="/" class="mobile-drawer-link" @click="closeDrawer">Beranda</RouterLink>
    <RouterLink to="/about/" class="mobile-drawer-link" @click="closeDrawer">Tentang</RouterLink>
    <RouterLink to="/experience/" class="mobile-drawer-link" @click="closeDrawer">Pengalaman</RouterLink>
    <RouterLink to="/skills/" class="mobile-drawer-link" @click="closeDrawer">Keahlian</RouterLink>
    <RouterLink to="/projects/" class="mobile-drawer-link" @click="closeDrawer">Proyek</RouterLink>
    <RouterLink to="/project-detail/" class="mobile-drawer-link" @click="closeDrawer">Studi Kasus</RouterLink>
    <RouterLink to="/contact/" class="mobile-drawer-link" @click="closeDrawer">Kontak</RouterLink>
  </nav>

  <main id="main-content">
    <slot />
  </main>

  <footer class="site-footer" data-cms-id="port_footer">
    <div class="container footer-row">
      <span>&copy; <span id="footer-year">{{ currentYear }}</span> <span data-config="siteName">{{ cms.siteConfig.siteName }}</span> &bull; Principal Systems Architecture</span>
      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center;">
        <RouterLink to="/offline/">{{ offlineReady ? 'Siap Offline PWA' : 'Status Offline' }}</RouterLink>
        <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
          Pasang App
        </button>
        <a :href="`mailto:${cms.siteConfig.contactEmail}`" data-config="contactEmail">{{ cms.siteConfig.contactEmail }}</a>
      </div>
    </div>
  </footer>

  <PwaPrompt />
</template>
