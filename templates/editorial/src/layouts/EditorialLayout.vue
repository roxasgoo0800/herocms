<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useEditorialStore } from '../stores/editorialStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const cms = useEditorialStore();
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

  <header class="masthead" data-cms-id="ed_header">
    <div class="container">
      <div class="masthead-top">
        <span data-config="editionLabel">{{ cms.siteConfig.editionLabel }}</span>
        <div style="display:flex; gap:10px; align-items:center;">
          <button
            type="button"
            id="theme-toggle-btn"
            class="btn-outline"
            style="min-height:36px; padding:0 12px;"
            :aria-pressed="cms.isDarkTheme ? 'true' : 'false'"
            @click="cms.toggleTheme"
          >
            {{ cms.isDarkTheme ? 'Edisi Terang' : 'Edisi Gelap' }}
          </button>
          <button
            type="button"
            id="mobile-menu-toggle"
            class="btn-outline mobile-menu-toggle"
            style="min-height:36px; padding:0 12px;"
            :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
            aria-controls="mobile-drawer"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
          </button>
        </div>
      </div>

      <div class="masthead-center">
        <RouterLink to="/" class="masthead-title" data-config="siteName" @click="closeDrawer">
          {{ cms.siteConfig.siteName }}
        </RouterLink>
        <p class="meta-line" style="max-width:46ch;" data-config="roleOrHeadline">
          {{ cms.siteConfig.roleOrHeadline }}
        </p>
      </div>

      <nav class="masthead-nav" aria-label="Navigasi Redaksi">
        <RouterLink to="/" class="nav-link">Edisi Utama</RouterLink>
        <RouterLink to="/articles/" class="nav-link">Daftar Artikel</RouterLink>
        <RouterLink to="/category/" class="nav-link">Kategori Rubrik</RouterLink>
        <RouterLink to="/author/" class="nav-link">Profil Redaksi</RouterLink>
      </nav>
    </div>
  </header>

  <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu Mobile" :hidden="!mobileMenuOpen">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
      <strong class="article-heading" data-config="siteName">{{ cms.siteConfig.siteName }}</strong>
      <button type="button" id="mobile-drawer-close" class="btn-outline" style="min-height:40px;" @click="closeDrawer">Tutup</button>
    </div>
    <RouterLink to="/" class="mobile-drawer-link" @click="closeDrawer">Edisi Utama</RouterLink>
    <RouterLink to="/articles/" class="mobile-drawer-link" @click="closeDrawer">Daftar Artikel</RouterLink>
    <RouterLink to="/category/" class="mobile-drawer-link" @click="closeDrawer">Kategori Rubrik</RouterLink>
    <RouterLink to="/author/" class="mobile-drawer-link" @click="closeDrawer">Profil Redaksi</RouterLink>
  </nav>

  <main id="main-content" class="container">
    <slot />
  </main>

  <footer class="site-footer" data-cms-id="ed_footer">
    <div class="container footer-row">
      <span>&copy; <span id="footer-year">{{ currentYear }}</span> <span data-config="siteName">{{ cms.siteConfig.siteName }}</span> &bull; Jurnal Riset Sistem &amp; Teknologi</span>
      <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
        <RouterLink to="/offline/">{{ offlineReady ? 'Siap Baca Offline' : 'Mode Offline' }}</RouterLink>
        <button v-if="canInstall" type="button" class="btn-outline pwa-btn-sm" @click="triggerInstall">
          Pasang Jurnal
        </button>
        <span>Publikasi Independen Vue 3 + PWA</span>
      </div>
    </div>
  </footer>

  <PwaPrompt />
</template>
