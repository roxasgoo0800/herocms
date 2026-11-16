<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useCmsStore } from '../stores/cmsStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';

const cms = useCmsStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const mobileMenuOpen = ref(false);
const currentYear = new Date().getFullYear();

function closeDrawer() {
  mobileMenuOpen.value = false;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

  <header class="site-header" data-cms-id="ent_header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand-link" @click="closeDrawer">
        <span class="brand-mark" data-config="brandMark">{{ cms.brandMark }}</span>
        <span data-config="siteName">{{ cms.siteConfig.siteName }}</span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="Navigasi Utama">
        <RouterLink to="/" class="nav-item-link">Beranda</RouterLink>
        <RouterLink to="/about/" class="nav-item-link">Perusahaan</RouterLink>
        <RouterLink to="/services/" class="nav-item-link">Layanan</RouterLink>
        <RouterLink to="/portfolio/" class="nav-item-link">Studi Kasus</RouterLink>
        <RouterLink to="/contact/" class="nav-item-link">Kontak</RouterLink>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          id="theme-toggle-btn"
          class="btn-icon"
          :aria-pressed="cms.isDarkTheme ? 'true' : 'false'"
          @click="cms.toggleTheme"
        >
          {{ cms.isDarkTheme ? 'Terang' : 'Gelap' }}
        </button>
        <RouterLink to="/contact/" class="btn-primary header-cta-desktop" data-config="ctaLabel">
          {{ cms.siteConfig.ctaLabel || 'Jadwalkan Tinjauan' }}
        </RouterLink>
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

  <nav id="mobile-drawer" class="mobile-drawer" aria-label="Navigasi Mobile" :hidden="!mobileMenuOpen">
    <RouterLink to="/" class="mobile-drawer-link" @click="closeDrawer">Beranda</RouterLink>
    <RouterLink to="/about/" class="mobile-drawer-link" @click="closeDrawer">Perusahaan</RouterLink>
    <RouterLink to="/services/" class="mobile-drawer-link" @click="closeDrawer">Layanan</RouterLink>
    <RouterLink to="/service-detail/" class="mobile-drawer-link" @click="closeDrawer">Spesifikasi Teknis</RouterLink>
    <RouterLink to="/portfolio/" class="mobile-drawer-link" @click="closeDrawer">Studi Kasus</RouterLink>
    <RouterLink to="/contact/" class="mobile-drawer-link" @click="closeDrawer">Kontak</RouterLink>
  </nav>

  <main id="main-content">
    <slot />
  </main>

  <footer class="site-footer" data-cms-id="ent_footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="brand-link" style="margin-bottom: 12px;">
            <span class="brand-mark" data-config="brandMark">{{ cms.brandMark }}</span>
            <span data-config="siteName">{{ cms.siteConfig.siteName }}</span>
          </div>
          <p class="body-copy" data-config="officeAddress">{{ cms.siteConfig.officeAddress }}</p>
          <p class="body-copy" style="margin-top: 6px;">
            Email:
            <a :href="`mailto:${cms.siteConfig.contactEmail}`" data-config="contactEmail">{{ cms.siteConfig.contactEmail }}</a>
          </p>
        </div>
        <div>
          <h3 class="card-title" style="margin-bottom: 12px; font-size: 0.95rem;">Arsitektur &amp; Halaman</h3>
          <ul style="display: grid; gap: 8px;">
            <li><RouterLink to="/about/" class="body-copy">Profil &amp; Tata Kelola</RouterLink></li>
            <li><RouterLink to="/services/" class="body-copy">Katalog Layanan</RouterLink></li>
            <li><RouterLink to="/service-detail/" class="body-copy">Spesifikasi Teknis</RouterLink></li>
            <li><RouterLink to="/portfolio/" class="body-copy">Arsip Studi Kasus</RouterLink></li>
            <li><RouterLink to="/contact/" class="body-copy">Tinjauan Arsitektur</RouterLink></li>
          </ul>
        </div>
        <div>
          <h3 class="card-title" style="margin-bottom: 12px; font-size: 0.95rem;">Operasional &amp; Akses Offline</h3>
          <p class="body-copy" data-config="contactPhone">{{ cms.siteConfig.contactPhone }}</p>
          <p class="body-copy" style="margin-top: 6px;">Senin &ndash; Jumat, 09.00 &ndash; 18.00 WIB</p>
          <div class="footer-pwa-row">
            <RouterLink to="/offline/" class="body-copy footer-offline-link">
              {{ offlineReady ? 'Cache Offline Aktif' : 'Status Offline PWA' }}
            </RouterLink>
            <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
              Pasang Aplikasi
            </button>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>Hak Cipta &copy; <span id="footer-year">{{ currentYear }}</span> <span data-config="siteName">{{ cms.siteConfig.siteName }}</span>.</span>
        <span>Infrastruktur Korporat &bull; Vue 3 + PWA Independen</span>
      </div>
    </div>
  </footer>

  <PwaPrompt />
</template>
