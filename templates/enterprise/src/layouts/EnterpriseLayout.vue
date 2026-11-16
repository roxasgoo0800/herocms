<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import { useCmsStore } from '../stores/cmsStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();

const mobileMenuOpen = ref(false);
const mobileToggleBtnRef = ref<HTMLButtonElement | null>(null);
const firstDrawerLinkRef = ref<HTMLElement | null>(null);
const currentYear = new Date().getFullYear();

function isInternal(url: string): boolean {
  return url.startsWith('/');
}

async function openDrawer() {
  mobileMenuOpen.value = true;
  await nextTick();
  const drawer = document.getElementById('mobile-drawer');
  const firstLink = drawer?.querySelector<HTMLElement>('a, button');
  firstLink?.focus();
}

function closeDrawer(restoreFocus = false) {
  if (!mobileMenuOpen.value) return;
  mobileMenuOpen.value = false;
  if (restoreFocus) {
    void nextTick().then(() => mobileToggleBtnRef.value?.focus());
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    e.preventDefault();
    closeDrawer(true);
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

  <div class="enterprise-utility-bar">
    <div class="container enterprise-utility-inner">
      <div class="utility-meta-group">
        <EnterpriseIcon name="building" :size="14" />
        <span>{{ cms.utilityBanner.text }}</span>
      </div>
      <RouterLink :to="cms.utilityBanner.linkUrl" class="utility-action-link">
        {{ cms.utilityBanner.linkLabel }}
      </RouterLink>
    </div>
  </div>

  <header class="site-header" data-cms-id="ent_header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand-link" @click="closeDrawer(false)">
        <img
          v-if="cms.siteConfig.logoUrl"
          :src="cms.siteConfig.logoUrl"
          :alt="cms.brandName"
          class="brand-logo-img"
        />
        <span v-else class="brand-mark" data-config="brandMark">{{ cms.brandMark }}</span>
        <span class="brand-name-text" data-config="siteName">{{ cms.brandName }}</span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="Navigasi Utama">
        <template v-for="link in cms.navLinks" :key="`${link.url}-${link.label}`">
          <RouterLink v-if="isInternal(link.url)" :to="link.url" class="nav-item-link">
            {{ link.label }}
          </RouterLink>
          <a v-else :href="link.url" class="nav-item-link">{{ link.label }}</a>
        </template>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          id="theme-toggle-btn"
          class="btn-icon"
          :aria-pressed="cms.isDarkTheme ? 'true' : 'false'"
          :aria-label="cms.isDarkTheme ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
          @click="cms.toggleTheme"
        >
          <EnterpriseIcon :name="cms.isDarkTheme ? 'sun' : 'moon'" :size="16" />
          <span class="btn-theme-label">{{ cms.isDarkTheme ? 'Terang' : 'Gelap' }}</span>
        </button>

        <RouterLink
          v-if="isInternal(cms.navCta.url)"
          :to="cms.navCta.url"
          class="btn-primary header-cta-desktop"
          data-config="ctaLabel"
        >
          {{ cms.navCta.label }}
        </RouterLink>
        <a v-else :href="cms.navCta.url" class="btn-primary header-cta-desktop" data-config="ctaLabel">
          {{ cms.navCta.label }}
        </a>

        <button
          ref="mobileToggleBtnRef"
          type="button"
          id="mobile-menu-toggle"
          class="btn-icon mobile-menu-toggle"
          :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
          aria-controls="mobile-drawer"
          @click="mobileMenuOpen ? closeDrawer(true) : openDrawer()"
        >
          <EnterpriseIcon :name="mobileMenuOpen ? 'close' : 'menu'" :size="17" />
          <span>{{ mobileMenuOpen ? 'Tutup' : 'Menu' }}</span>
        </button>
      </div>
    </div>
  </header>

  <nav id="mobile-drawer" class="mobile-drawer" aria-label="Navigasi Mobile" :hidden="!mobileMenuOpen">
    <RouterLink ref="firstDrawerLinkRef" to="/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Beranda</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/about/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Profil Perusahaan</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/team/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Pimpinan &amp; Arsitek</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/services/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Katalog Layanan</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/industries/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Industri &amp; Solusi</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/portfolio/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Arsip Studi Kasus</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/insights/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Wawasan Teknis</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/contact/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Kontak Perusahaan</span>
      <EnterpriseIcon name="chevron-right" :size="15" />
    </RouterLink>
    <RouterLink to="/consultation/" class="btn-primary" style="margin-top: 8px;" @click="closeDrawer(false)">
      {{ cms.navCta.label }}
    </RouterLink>
  </nav>

  <main id="main-content" class="enterprise-main" tabindex="-1">
    <slot />
  </main>

  <footer v-if="cms.isSectionVisible(['ent_footer'], ['footer'])" class="site-footer" data-cms-id="ent_footer">
    <div class="container">
      <div class="footer-grid">
        <div style="display: grid; gap: 10px; align-content: start;">
          <RouterLink to="/" class="brand-link">
            <img
              v-if="cms.siteConfig.logoUrl"
              :src="cms.siteConfig.logoUrl"
              :alt="cms.footerInfo.brandName"
              class="brand-logo-img"
            />
            <span v-else class="brand-mark" data-config="brandMark">{{ cms.brandMark }}</span>
            <span data-config="siteName">{{ cms.footerInfo.brandName }}</span>
          </RouterLink>
          <p class="body-copy" data-config="officeAddress">{{ cms.contactInfo.address }}</p>
          <p class="meta-copy">{{ cms.contactInfo.operatingHours }}</p>
        </div>

        <div>
          <strong class="footer-heading">Praktik &amp; Solusi</strong>
          <ul class="footer-links">
            <li><RouterLink to="/services/" class="footer-link">Katalog Layanan</RouterLink></li>
            <li><RouterLink to="/industries/" class="footer-link">Industri &amp; Solusi</RouterLink></li>
            <li><RouterLink to="/portfolio/" class="footer-link">Arsip Studi Kasus</RouterLink></li>
            <li><RouterLink to="/insights/" class="footer-link">Wawasan Teknis</RouterLink></li>
          </ul>
        </div>

        <div>
          <strong class="footer-heading">Perusahaan &amp; Tata Kelola</strong>
          <ul class="footer-links">
            <li><RouterLink to="/about/" class="footer-link">Tentang Perusahaan</RouterLink></li>
            <li><RouterLink to="/team/" class="footer-link">Pimpinan &amp; Arsitek</RouterLink></li>
            <li><RouterLink to="/consultation/" class="footer-link">Ajukan Konsultasi</RouterLink></li>
            <li><RouterLink to="/privacy-policy/" class="footer-link">Kebijakan Privasi</RouterLink></li>
          </ul>
        </div>

        <div style="display: grid; gap: 10px; align-content: start;">
          <strong class="footer-heading">Kontak &amp; Akses Offline</strong>
          <p class="body-copy">
            Telepon: <span data-config="contactPhone">{{ cms.contactInfo.phone }}</span>
          </p>
          <p class="body-copy">
            Email:
            <a :href="`mailto:${cms.contactInfo.email}`" class="footer-link" data-config="contactEmail">
              {{ cms.contactInfo.email }}
            </a>
          </p>
          <div class="footer-pwa-row">
            <RouterLink to="/offline/" class="footer-offline-link">
              {{ offlineReady ? 'Cache Offline Aktif' : 'Status Offline PWA' }}
            </RouterLink>
            <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
              Pasang Aplikasi
            </button>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>
          &copy; <span id="footer-year">{{ currentYear }}</span>{{ ' ' }}
          <span data-config="footerCopyright">{{ cms.footerInfo.copyright }}</span>
        </span>
        <div class="footer-badges">
          <span class="footer-meta-chip">B2B Engineering Advisory</span>
          <span class="footer-meta-chip">NDA Tersedia</span>
          <RouterLink to="/privacy-policy/" class="footer-link" style="padding: 5px 4px;">Privasi Data</RouterLink>
        </div>
      </div>
    </div>
  </footer>

  <PwaPrompt />
</template>
