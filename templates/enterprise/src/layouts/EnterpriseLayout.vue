<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();
const route = useRoute();
const mobileMenuOpen = ref(false);
const isHeaderScrolled = ref(false);

const navItems = [
  { label: 'Beranda', to: '/', matchPrefix: '' },
  { label: 'Perusahaan', to: '/company', matchPrefix: '/company' },
  { label: 'Layanan', to: '/services', matchPrefix: '/services' },
  { label: 'Industri', to: '/industries', matchPrefix: '/industries' },
  { label: 'Studi Kasus', to: '/case-studies', matchPrefix: '/case-studies' },
  { label: 'Wawasan', to: '/insights', matchPrefix: '/insights' },
  { label: 'Kontak', to: '/contact', matchPrefix: '/contact' }
];

function isNavItemActive(item: (typeof navItems)[number]): boolean {
  const path = route.path;
  if (item.to === '/') return path === '/';
  if (item.to === '/company' && (path.startsWith('/company') || path.startsWith('/about') || path.startsWith('/team'))) {
    return true;
  }
  if (item.to === '/case-studies' && (path.startsWith('/case-studies') || path.startsWith('/portfolio'))) {
    return true;
  }
  return Boolean(item.matchPrefix && path.startsWith(item.matchPrefix));
}

function handleScroll() {
  if (typeof window === 'undefined') return;
  isHeaderScrolled.value = window.scrollY > 24;
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false;
  }
}

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  }
);

onMounted(() => {
  cms.initTheme();
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div class="enterprise-shell">
    <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

    <!-- SECTION 00 — Utility Bar -->
    <div class="utility-bar" data-cms-id="section_utility_bar">
      <div class="container utility-inner">
        <div class="utility-meta">
          <span class="utility-badge" data-cms-child="utility_badge" data-cms-field="content.badgeText">
            {{ cms.utilityBar.badgeText }}
          </span>
          <span data-cms-child="utility_announcement" data-cms-field="content.announcementText">
            {{ cms.utilityBar.announcementText }}
          </span>
        </div>
        <div class="utility-links">
          <span>{{ cms.utilityBar.locationLabel }}</span>
          <span class="utility-sep" aria-hidden="true">|</span>
          <RouterLink :to="cms.utilityBar.secondaryLinkUrl">{{ cms.utilityBar.secondaryLinkLabel }}</RouterLink>
          <span class="utility-sep" aria-hidden="true">|</span>
          <a :href="`mailto:${cms.contactInfo.email}`">{{ cms.contactInfo.email }}</a>
        </div>
      </div>
    </div>

    <!-- SECTION 01 — Main Navigation -->
    <header
      class="site-header"
      :class="{ 'is-scrolled': isHeaderScrolled }"
      data-cms-id="section_navbar"
    >
      <div class="container header-inner">
        <RouterLink to="/" class="brand-identity" aria-label="Beranda Nusantara Cloud Systems">
          <span class="brand-monogram" aria-hidden="true">NCS</span>
          <span class="brand-text-stack">
            <span class="brand-name" data-config="brandName">{{ cms.brandName }}</span>
            <span class="brand-sublabel">{{ cms.brandSublabel }}</span>
          </span>
        </RouterLink>

        <nav class="primary-nav" aria-label="Navigasi utama">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="nav-link"
            :class="{ 'is-active': isNavItemActive(item) }"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="theme-toggle-btn"
            :aria-label="cms.themeMode === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'"
            @click="cms.toggleTheme()"
          >
            <EnterpriseIcon :name="cms.themeMode === 'light' ? 'moon' : 'sun'" :size="15" />
            <span>{{ cms.themeMode === 'light' ? 'Gelap' : 'Terang' }}</span>
          </button>

          <RouterLink
            to="/consultation"
            class="btn-primary btn-sm header-cta-desktop"
            data-cms-child="section_navbar_cta"
            data-cms-field="content.ctaLabel"
          >
            <span>Ajukan Konsultasi</span>
            <EnterpriseIcon name="arrow-right" :size="14" />
          </RouterLink>

          <button
            type="button"
            class="mobile-menu-btn"
            :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
            aria-controls="enterprise-mobile-drawer"
            aria-label="Buka menu navigasi"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <EnterpriseIcon :name="mobileMenuOpen ? 'x' : 'menu'" :size="18" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </header>

    <div
      v-if="mobileMenuOpen"
      id="enterprise-mobile-drawer"
      class="mobile-drawer"
      role="dialog"
      aria-label="Menu navigasi seluler"
    >
      <div class="container">
        <nav class="mobile-nav-list" aria-label="Daftar halaman seluler">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="mobile-nav-item"
            :class="{ 'is-active': isNavItemActive(item) }"
          >
            <span>{{ item.label }}</span>
            <EnterpriseIcon name="arrow-right" :size="15" />
          </RouterLink>
          <RouterLink to="/company/leadership" class="mobile-nav-item">
            <span>Pimpinan &amp; Arsitek Utama</span>
            <EnterpriseIcon name="arrow-right" :size="15" />
          </RouterLink>
        </nav>
        <div style="margin-top: 18px; display: grid; gap: 10px;">
          <RouterLink to="/consultation" class="btn-primary" style="width: 100%;">
            <span>Ajukan Tinjauan Arsitektur</span>
            <EnterpriseIcon name="arrow-right" :size="16" />
          </RouterLink>
        </div>
      </div>
    </div>

    <main id="main-content" class="enterprise-main">
      <slot />
    </main>

    <!-- SECTION 12 — Corporate Footer -->
    <footer class="site-footer" data-cms-id="section_footer">
      <div class="container">
        <div class="footer-grid-5">
          <div>
            <div class="brand-identity" style="margin-bottom: 16px;">
              <span class="brand-monogram" style="background: #162640; border-color: #3b66d6;" aria-hidden="true">NCS</span>
              <span class="brand-text-stack">
                <span class="brand-name" style="color: #ffffff;" data-config="brandName">{{ cms.brandName }}</span>
                <span class="brand-sublabel" style="color: #8cb0ff;">ARCHITECTURAL ADVISORY</span>
              </span>
            </div>
            <p
              style="font-size: 0.9rem; color: #c2ccd9; max-width: 38ch; line-height: 1.65;"
              data-config="tagline"
            >
              {{ cms.brandTagline }}
            </p>
            <div style="margin-top: 18px; display: grid; gap: 6px; font-size: 0.82rem; color: #94a3b8;">
              <span data-config="officeAddress">{{ cms.contactInfo.address }}</span>
              <span>{{ cms.contactInfo.secondaryOffice }}</span>
            </div>
          </div>

          <div>
            <p class="footer-col-title">Perusahaan</p>
            <ul class="footer-links">
              <li><RouterLink to="/company">Profil &amp; Metodologi</RouterLink></li>
              <li><RouterLink to="/company/leadership">Jajaran Pimpinan</RouterLink></li>
              <li><RouterLink to="/case-studies">Indeks Studi Kasus</RouterLink></li>
              <li><RouterLink to="/insights">Wawasan &amp; Esai Teknis</RouterLink></li>
              <li><RouterLink to="/contact">Kontak &amp; Lokasi Kantor</RouterLink></li>
            </ul>
          </div>

          <div>
            <p class="footer-col-title">Layanan &amp; Praktik</p>
            <ul class="footer-links">
              <li v-for="srv in cms.services" :key="srv.slug">
                <RouterLink :to="`/services/${srv.slug}`">{{ srv.shortTitle }}</RouterLink>
              </li>
              <li><RouterLink to="/consultation">Pengajuan Tinjauan Arsitektur</RouterLink></li>
            </ul>
          </div>

          <div>
            <p class="footer-col-title">Sektor Industri</p>
            <ul class="footer-links">
              <li v-for="ind in cms.industries" :key="ind.slug">
                <RouterLink :to="`/industries/${ind.slug}`">{{ ind.name }}</RouterLink>
              </li>
            </ul>
          </div>

          <div>
            <p class="footer-col-title">Korespondensi Resmi</p>
            <ul class="footer-links">
              <li>
                <a :href="`mailto:${cms.contactInfo.email}`" data-config="contactEmail">{{ cms.contactInfo.email }}</a>
              </li>
              <li>
                <a :href="`tel:${cms.contactInfo.phone.replace(/\s+/g, '')}`" data-config="contactPhone">
                  {{ cms.contactInfo.phone }}
                </a>
              </li>
              <li style="color: #94a3b8; font-size: 0.82rem;">{{ cms.contactInfo.operatingHours }}</li>
              <li style="padding-top: 6px;">
                <RouterLink to="/consultation" class="text-arrow-link text-arrow-link--light">
                  <span>Buka Formulir Konsultasi</span>
                  <EnterpriseIcon name="arrow-right" :size="14" />
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span data-cms-child="section_footer_copyright" data-cms-field="content.copyright">
            {{ cms.copyrightText }}
          </span>
          <div class="footer-legal-links">
            <RouterLink to="/privacy">Kebijakan Privasi &amp; NDA</RouterLink>
            <RouterLink to="/terms">Ketentuan Layanan</RouterLink>
            <RouterLink to="/offline">Kesiapan Baca Offline</RouterLink>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
