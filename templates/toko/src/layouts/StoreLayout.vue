<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import { usePwaSupport } from '../pwa/usePwa';
import PwaPrompt from '../pwa/PwaPrompt.vue';
import MiniCartDrawer from '../components/MiniCartDrawer.vue';
import SearchModal from '../components/SearchModal.vue';
import ToastHost from '../components/ToastHost.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cart = useCartStore();
const cms = useStoreCmsStore();
const { canInstall, offlineReady, triggerInstall } = usePwaSupport();
const mobileMenuOpen = ref(false);
const mobileSearchBtnRef = ref<HTMLButtonElement | null>(null);
const mobileToggleBtnRef = ref<HTMLButtonElement | null>(null);
const currentYear = new Date().getFullYear();

function closeDrawer(restoreFocus = false) {
  if (!mobileMenuOpen.value) return;
  mobileMenuOpen.value = false;
  if (restoreFocus) {
    void nextTick().then(() => mobileToggleBtnRef.value?.focus());
  }
}

watch(mobileMenuOpen, async open => {
  if (open) {
    await nextTick();
    mobileSearchBtnRef.value?.focus();
  }
});

function isInternalLink(url: string): boolean {
  return url.startsWith('/');
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    closeDrawer(true);
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

  <div
    v-if="cms.isSectionVisible(['store_announcement'], ['announcement'])"
    class="announcement-bar"
    data-cms-id="store_announcement"
  >
    <div class="container announcement-inner">
      <span class="announcement-copy">
        <StoreIcon name="truck" :size="15" />
        <span data-config="announcementText">{{ cms.announcementInfo.text }}</span>
      </span>
      <RouterLink :to="cms.announcementInfo.linkUrl" class="announcement-link">
        {{ cms.announcementInfo.linkLabel }}
      </RouterLink>
    </div>
  </div>

  <header class="store-header" data-cms-id="store_header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand-link" @click="closeDrawer(false)">
        <img
          v-if="cms.siteConfig.logoUrl"
          :src="cms.siteConfig.logoUrl"
          :alt="cms.siteConfig.siteName || 'Logo Toko'"
          class="brand-logo-img"
        />
        <span v-else class="brand-seal" data-config="brandMark">{{ cms.brandMark }}</span>
        <span data-config="siteName">{{ cms.siteConfig.siteName }}</span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="Navigasi Toko">
        <template v-for="link in cms.navLinks" :key="`${link.url}-${link.label}`">
          <RouterLink v-if="isInternalLink(link.url)" :to="link.url" class="nav-link">
            {{ link.label }}
          </RouterLink>
          <a v-else :href="link.url" class="nav-link">{{ link.label }}</a>
        </template>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          id="header-search-btn"
          class="btn-icon header-utility-btn"
          aria-label="Buka pencarian produk"
          @click="cart.openSearch"
        >
          <StoreIcon name="search" :size="17" />
        </button>

        <RouterLink
          to="/wishlist/"
          id="header-wishlist-link"
          class="btn-icon header-utility-btn"
          aria-label="Buka daftar favorit"
        >
          <StoreIcon :name="cart.wishlistIds.length > 0 ? 'heart-filled' : 'heart'" :size="17" />
          <span v-if="cart.wishlistIds.length > 0" class="header-wishlist-badge">
            {{ cart.wishlistIds.length }}
          </span>
        </RouterLink>

        <button
          type="button"
          id="theme-toggle-btn"
          class="btn-icon header-utility-btn"
          :aria-pressed="cms.isDarkTheme ? 'true' : 'false'"
          :aria-label="cms.isDarkTheme ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
          @click="cms.toggleTheme"
        >
          <StoreIcon :name="cms.isDarkTheme ? 'sun' : 'moon'" :size="17" />
          <span class="btn-theme-text">{{ cms.isDarkTheme ? 'Terang' : 'Gelap' }}</span>
        </button>

        <button
          type="button"
          id="header-cart-trigger"
          class="cart-pill-link"
          aria-label="Buka keranjang belanja"
          @click="cart.openMiniCart"
        >
          <StoreIcon name="bag" :size="17" />
          <span class="cart-label-text">Keranjang</span>
          <span id="cart-badge-count" class="cart-count-badge" data-cart-count>{{ cart.totalQty }}</span>
        </button>

        <button
          ref="mobileToggleBtnRef"
          type="button"
          id="mobile-menu-toggle"
          class="btn-icon mobile-menu-toggle"
          :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
          aria-controls="mobile-drawer"
          @click="mobileMenuOpen ? closeDrawer(true) : (mobileMenuOpen = true)"
        >
          <StoreIcon :name="mobileMenuOpen ? 'close' : 'menu'" :size="18" />
          <span>{{ mobileMenuOpen ? 'Tutup' : 'Menu' }}</span>
        </button>
      </div>
    </div>
  </header>

  <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu Mobile" :hidden="!mobileMenuOpen">
    <div style="display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-bottom: 4px;">
      <button
        ref="mobileSearchBtnRef"
        type="button"
        class="btn-secondary"
        style="justify-content: flex-start;"
        @click="closeDrawer(false); cart.openSearch()"
      >
        <StoreIcon name="search" :size="16" />
        <span>Cari Produk / SKU...</span>
      </button>
      <button
        type="button"
        class="btn-secondary"
        :aria-pressed="cms.isDarkTheme ? 'true' : 'false'"
        @click="cms.toggleTheme"
      >
        <StoreIcon :name="cms.isDarkTheme ? 'sun' : 'moon'" :size="16" />
        <span>{{ cms.isDarkTheme ? 'Terang' : 'Gelap' }}</span>
      </button>
    </div>

    <template v-for="link in cms.navLinks" :key="`mob-${link.url}-${link.label}`">
      <RouterLink
        v-if="isInternalLink(link.url)"
        :to="link.url"
        class="mobile-drawer-link"
        @click="closeDrawer(false)"
      >
        <span>{{ link.label }}</span>
        <StoreIcon name="chevron-right" :size="16" />
      </RouterLink>
      <a v-else :href="link.url" class="mobile-drawer-link" @click="closeDrawer(false)">
        <span>{{ link.label }}</span>
      </a>
    </template>

    <RouterLink to="/wishlist/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Daftar Favorit ({{ cart.wishlistIds.length }})</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/cart/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Keranjang Belanja ({{ cart.totalQty }})</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/checkout/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Checkout &amp; Pengiriman</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/shipping-policy/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Kebijakan Pengiriman</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/return-policy/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Kebijakan Pengembalian</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/privacy-policy/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Kebijakan Privasi</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
    <RouterLink to="/terms/" class="mobile-drawer-link" @click="closeDrawer(false)">
      <span>Syarat &amp; Ketentuan</span>
      <StoreIcon name="chevron-right" :size="16" />
    </RouterLink>
  </nav>

  <main id="main-content" class="store-main" tabindex="-1">
    <slot />
  </main>

  <footer
    v-if="cms.isSectionVisible(['store_footer'], ['footer'])"
    class="store-footer"
    data-cms-id="store_footer"
  >
    <div class="container">
      <div class="footer-grid">
        <div style="display: grid; gap: 10px; align-content: start;">
          <RouterLink to="/" class="brand-link">
            <img
              v-if="cms.siteConfig.logoUrl"
              :src="cms.siteConfig.logoUrl"
              :alt="cms.footerInfo.brandName || 'Logo Toko'"
              class="brand-logo-img"
            />
            <span v-else class="brand-seal" data-config="brandMark">{{ cms.brandMark }}</span>
            <span data-config="siteName">{{ cms.footerInfo.brandName }}</span>
          </RouterLink>
          <p class="body-copy">
            {{ cms.contactInfo.address }}, <span data-config="storeCity">{{ cms.contactInfo.city }}</span>.
          </p>
          <p class="meta-copy">
            {{ cms.contactInfo.operatingHours }}
          </p>
        </div>

        <div>
          <strong class="footer-heading">Lini Produk</strong>
          <ul class="footer-links">
            <li v-for="cat in cms.categories" :key="cat.id">
              <RouterLink :to="`/category/${cat.id}/`" class="footer-link">{{ cat.title }}</RouterLink>
            </li>
            <li><RouterLink to="/catalog/" class="footer-link">Semua Produk</RouterLink></li>
            <li><RouterLink to="/wishlist/" class="footer-link">Daftar Favorit ({{ cart.wishlistIds.length }})</RouterLink></li>
          </ul>
        </div>

        <div>
          <strong class="footer-heading">Layanan &amp; Kebijakan</strong>
          <ul class="footer-links">
            <li><RouterLink to="/about/" class="footer-link">Tentang Bengkel</RouterLink></li>
            <li><RouterLink to="/contact/" class="footer-link">Hubungi Kami</RouterLink></li>
            <li><RouterLink to="/shipping-policy/" class="footer-link">Kebijakan Pengiriman</RouterLink></li>
            <li><RouterLink to="/return-policy/" class="footer-link">Kebijakan Pengembalian</RouterLink></li>
            <li><RouterLink to="/privacy-policy/" class="footer-link">Kebijakan Privasi</RouterLink></li>
            <li><RouterLink to="/terms/" class="footer-link">Syarat &amp; Ketentuan</RouterLink></li>
            <li><RouterLink to="/offline/" class="footer-link">Akses Katalog Offline</RouterLink></li>
          </ul>
        </div>

        <div style="display: grid; gap: 10px; align-content: start;">
          <strong class="footer-heading">Konfirmasi &amp; Aplikasi</strong>
          <p class="body-copy">
            WhatsApp: +<span data-config="whatsappNumber">{{ cms.contactInfo.whatsappNumber }}</span>
          </p>
          <p class="body-copy">
            Email: <a :href="`mailto:${cms.contactInfo.email}`" class="footer-link">{{ cms.contactInfo.email }}</a>
          </p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 4px;">
            <RouterLink to="/offline/" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
              {{ offlineReady ? 'Etalase Siap Offline' : 'Status Offline PWA' }}
            </RouterLink>
            <button v-if="canInstall" type="button" class="btn-secondary pwa-btn-sm" @click="triggerInstall">
              Pasang Toko
            </button>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>
          &copy; <span id="footer-year">{{ currentYear }}</span>{{ ' ' }}
          <span data-config="footerCopyright">{{ cms.footerInfo.copyright }}</span>
        </span>
        <div class="footer-payment-tags" aria-label="Metode konfirmasi pembayaran tersedia">
          <span class="payment-tag">QRIS Toko</span>
          <span class="payment-tag">Transfer BCA &amp; Mandiri</span>
          <span class="payment-tag">COD Bandung</span>
          <span class="payment-tag">Order WhatsApp</span>
        </div>
      </div>
    </div>
  </footer>

  <MiniCartDrawer />
  <SearchModal />
  <ToastHost />
  <PwaPrompt />
</template>
