import { nextTick } from 'vue';
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomePage.vue'),
    meta: {
      title: 'Rekayasa Infrastruktur & Sistem Enterprise',
      description: 'Mitra rekayasa infrastruktur cloud, tata kelola basis data multi-tenant, keamanan aplikasi, dan modernisasi sistem perusahaan.'
    }
  },
  {
    path: '/about/',
    alias: '/about',
    name: 'about',
    component: () => import('../pages/AboutPage.vue'),
    meta: {
      title: 'Profil Perusahaan & Tata Kelola',
      description: 'Latar belakang praktik rekayasa, prinsip tata kelola, model kolaborasi, dan operasional Nusantara Cloud Systems.'
    }
  },
  {
    path: '/team/',
    alias: ['/team', '/leadership/', '/leadership'],
    name: 'team',
    component: () => import('../pages/TeamPage.vue'),
    meta: {
      title: 'Pimpinan Praktik & Arsitek Utama',
      description: 'Profil jajaran arsitek cloud, platform data, keamanan sistem, dan pimpinan tata kelola proyek.'
    }
  },
  {
    path: '/services/',
    alias: '/services',
    name: 'services',
    component: () => import('../pages/ServicesPage.vue'),
    meta: {
      title: 'Katalog Layanan Rekayasa',
      description: 'Katalog layanan infrastruktur cloud, arsitektur data multi-tenant, hardening keamanan, dan dekomposisi sistem warisan.'
    }
  },
  {
    path: '/services/:slug/',
    alias: ['/services/:slug'],
    name: 'service-slug',
    component: () => import('../pages/ServiceDetailPage.vue'),
    meta: {
      title: 'Spesifikasi Layanan Rekayasa',
      description: 'Detail artefak serah terima, prasyarat teknis, durasi estimasi, dan FAQ layanan rekayasa korporat.'
    }
  },
  {
    path: '/service-detail/',
    alias: '/service-detail',
    name: 'service-detail',
    component: () => import('../pages/ServiceDetailPage.vue'),
    meta: {
      title: 'Spesifikasi Layanan Rekayasa',
      description: 'Detail artefak serah terima, durasi estimasi, dan cakupan layanan teknik.'
    }
  },
  {
    path: '/industries/',
    alias: ['/industries', '/solutions/', '/solutions'],
    name: 'industries',
    component: () => import('../pages/IndustriesPage.vue'),
    meta: {
      title: 'Industri & Solusi Sektoral',
      description: 'Pendekatan arsitektur terkalibrasi untuk sektor pembiayaan, logistik pelabuhan, layanan publik, dan manufaktur.'
    }
  },
  {
    path: '/portfolio/',
    alias: ['/portfolio', '/case-studies/', '/case-studies'],
    name: 'portfolio',
    component: () => import('../pages/PortfolioPage.vue'),
    meta: {
      title: 'Arsip Studi Kasus',
      description: 'Rekam implementasi sistem terdistribusi dan integrasi aplikasi lintas sektor industri.'
    }
  },
  {
    path: '/case-studies/:slug/',
    alias: ['/case-studies/:slug', '/portfolio/:slug/', '/portfolio/:slug'],
    name: 'case-study-detail',
    component: () => import('../pages/CaseStudyDetailPage.vue'),
    meta: {
      title: 'Detail Studi Kasus Implementasi',
      description: 'Analisis tantangan teknis, keputusan arsitektur, tahapan eksekusi, dan dampak operasional proyek.'
    }
  },
  {
    path: '/insights/',
    alias: '/insights',
    name: 'insights',
    component: () => import('../pages/InsightsPage.vue'),
    meta: {
      title: 'Wawasan Teknis & Catatan Arsitektur',
      description: 'Artikel kajian teknik mengenai isolasi data multi-tenant, dekomposisi sistem warisan, keamanan rilis, dan keandalan portal.'
    }
  },
  {
    path: '/insights/:slug/',
    alias: ['/insights/:slug'],
    name: 'insight-detail',
    component: () => import('../pages/InsightDetailPage.vue'),
    meta: {
      title: 'Bacaan Wawasan Teknis',
      description: 'Pembahasan teknis terstruktur seputar rekayasa infrastruktur dan tata kelola perangkat lunak korporat.'
    }
  },
  {
    path: '/consultation/',
    alias: '/consultation',
    name: 'consultation',
    component: () => import('../pages/ConsultationPage.vue'),
    meta: {
      title: 'Ajukan Tinjauan Arsitektur & Konsultasi',
      description: 'Formulir pengajuan tinjauan arsitektur, kebutuhan NDA, domain layanan, dan jadwal kolaborasi tim.'
    }
  },
  {
    path: '/contact/',
    alias: '/contact',
    name: 'contact',
    component: () => import('../pages/ContactPage.vue'),
    meta: {
      title: 'Kontak & Kantor Operasional',
      description: 'Hubungi tim konsultan, alamat kantor, jam operasional, dan saluran komunikasi resmi perusahaan.'
    }
  },
  {
    path: '/privacy-policy/',
    alias: '/privacy-policy',
    name: 'privacy-policy',
    component: () => import('../pages/PrivacyPolicyPage.vue'),
    meta: {
      title: 'Kebijakan Privasi & Pemrosesan Data',
      description: 'Kebijakan penanganan informasi formulir konsultasi, NDA, dan penyimpanan lokal aplikasi korporat.'
    }
  },
  {
    path: '/offline/',
    alias: ['/offline', '/offline.html'],
    name: 'offline',
    component: () => import('../pages/OfflinePage.vue'),
    meta: {
      title: 'Status Ketersediaan Offline',
      description: 'Informasi ketersediaan halaman saat koneksi internet terputus.'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../pages/NotFoundPage.vue'),
    meta: {
      title: 'Halaman Tidak Tersedia',
      description: 'Halaman yang diminta tidak ditemukan dalam struktur situs.'
    }
  }
];

const router = createRouter({
  history: createWebHistory(resolveHistoryBase()),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

router.afterEach(to => {
  const title = (to.meta?.title as string) || 'Rekayasa Infrastruktur Enterprise';
  const desc = (to.meta?.description as string) || '';

  const syncSeoFn = (window as any).__HEROCMS_SYNC_SEO__;
  if (typeof syncSeoFn === 'function') {
    syncSeoFn(title, desc);
  } else {
    document.title = `${title} | Nusantara Cloud Systems`;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc && desc) metaDesc.content = desc;
  }

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = `${window.location.origin}${to.fullPath}`;

  if (typeof window.__HEROCMS_REFRESH_ROUTE_TAGS__ === 'function') {
    void nextTick().then(() => window.__HEROCMS_REFRESH_ROUTE_TAGS__?.());
  }
});

export default router;
