import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../pages/HomePage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const router = createRouter({
  history: createWebHistory(resolveHistoryBase()),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: 'smooth' };
    return { top: 0 };
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
      meta: {
        title: 'Nusantara Cloud Systems | Konsultasi Arsitektur Cloud & Rekayasa Sistem',
        description:
          'Praktik konsultasi arsitektur cloud, tata kelola data multi-tenant PostgreSQL RLS, keamanan sistem, dan modernisasi platform kritis di Indonesia.'
      }
    },
    {
      path: '/company',
      alias: ['/company/', '/about', '/about/'],
      name: 'company',
      component: () => import('../pages/AboutPage.vue'),
      meta: {
        title: 'Profil Perusahaan & Metodologi | Nusantara Cloud Systems',
        description:
          'Pendekatan arsitektur berbasis bukti, prinsip rekayasa sistem, dan komitmen serah terima operasional penuh.'
      }
    },
    {
      path: '/company/leadership',
      alias: ['/company/leadership/', '/team', '/team/', '/leadership', '/leadership/'],
      name: 'leadership',
      component: () => import('../pages/TeamPage.vue'),
      meta: {
        title: 'Pimpinan & Arsitek Prinsipal | Nusantara Cloud Systems',
        description:
          'Jajaran pimpinan praktik arsitektur cloud, tata kelola data multi-tenant, keamanan sistem, dan modernisasi platform.'
      }
    },
    {
      path: '/services',
      alias: ['/services/'],
      name: 'services',
      component: () => import('../pages/ServicesPage.vue'),
      meta: {
        title: 'Layanan & Arsitektur Kapabilitas | Nusantara Cloud Systems',
        description:
          'Spesifikasi layanan Cloud Landing Zone, PostgreSQL Row-Level Security (RLS), keamanan API & DevSecOps, serta modernisasi sistem inti.'
      }
    },
    {
      path: '/services/:slug',
      name: 'service-detail',
      component: () => import('../pages/ServiceDetailPage.vue'),
      meta: {
        title: 'Spesifikasi Layanan & Artefak | Nusantara Cloud Systems',
        description:
          'Rincian masalah bisnis, tahapan arsitektur, artefak serah terima, dan batas ruang lingkup layanan.'
      }
    },
    {
      path: '/service-detail',
      alias: ['/service-detail/'],
      name: 'service-detail-legacy',
      component: () => import('../pages/ServiceDetailPage.vue'),
      meta: {
        title: 'Spesifikasi Layanan | Nusantara Cloud Systems'
      }
    },
    {
      path: '/industries',
      alias: ['/industries/'],
      name: 'industries',
      component: () => import('../pages/IndustriesPage.vue'),
      meta: {
        title: 'Sektor Industri & Fokus Regulasi | Nusantara Cloud Systems',
        description:
          'Praktik arsitektur untuk sektor keuangan B2B, logistik maritim, layanan publik, dan manufaktur presisi.'
      }
    },
    {
      path: '/industries/:slug',
      name: 'industry-detail',
      component: () => import('../pages/IndustryDetailPage.vue'),
      meta: {
        title: 'Cetak Biru Sektor Industri | Nusantara Cloud Systems',
        description:
          'Tantangan lapangan, prioritas arsitektur, rekomendasi layanan, dan studi kasus referensi per sektor industri.'
      }
    },
    {
      path: '/case-studies',
      alias: ['/case-studies/', '/portfolio', '/portfolio/'],
      name: 'case-studies',
      component: () => import('../pages/PortfolioPage.vue'),
      meta: {
        title: 'Studi Kasus & Skenario Referensi Arsitektur | Nusantara Cloud Systems',
        description:
          'Bedah implementasi arsitektur cloud, isolasi data multi-tenant, dan modernisasi sistem inti lintas industri.'
      }
    },
    {
      path: '/case-studies/:slug',
      alias: ['/portfolio/:slug'],
      name: 'case-study-detail',
      component: () => import('../pages/CaseStudyDetailPage.vue'),
      meta: {
        title: 'Bedah Studi Kasus Arsitektur | Nusantara Cloud Systems',
        description:
          'Narasi lengkap tantangan teknis, keputusan arsitektur (ADR), tahapan implementasi, dan artefak serah terima.'
      }
    },
    {
      path: '/insights',
      alias: ['/insights/'],
      name: 'insights',
      component: () => import('../pages/InsightsPage.vue'),
      meta: {
        title: 'Wawasan Teknis & Catatan Rekayasa | Nusantara Cloud Systems',
        description:
          'Esai arsitektur sistem, isolasi PostgreSQL RLS, pola Strangler Fig, dan kesiapan operasional produksi.'
      }
    },
    {
      path: '/insights/:slug',
      name: 'insight-detail',
      component: () => import('../pages/InsightDetailPage.vue'),
      meta: {
        title: 'Esai Teknis | Nusantara Cloud Systems',
        description: 'Artikel mendalam dari tim arsitek prinsipal Nusantara Cloud Systems.'
      }
    },
    {
      path: '/contact',
      alias: ['/contact/'],
      name: 'contact',
      component: () => import('../pages/ContactPage.vue'),
      meta: {
        title: 'Kontak & Kantor Praktik | Nusantara Cloud Systems',
        description:
          'Informasi korespondensi resmi, alamat kantor praktik Jakarta & Surabaya, serta formulir pesan singkat.'
      }
    },
    {
      path: '/consultation',
      alias: ['/consultation/'],
      name: 'consultation',
      component: () => import('../pages/ConsultationPage.vue'),
      meta: {
        title: 'Pengajuan Tinjauan Arsitektur & Konsultasi | Nusantara Cloud Systems',
        description:
          'Formulir terstruktur untuk menjadwalkan diskusi tinjauan arsitektur, estimasi ruang lingkup, dan permintaan NDA.'
      }
    },
    {
      path: '/privacy',
      alias: ['/privacy/', '/privacy-policy', '/privacy-policy/'],
      name: 'privacy',
      component: () => import('../pages/PrivacyPolicyPage.vue'),
      meta: {
        title: 'Kebijakan Privasi & Kerahasiaan Data | Nusantara Cloud Systems',
        description: 'Kebijakan pengelolaan data formulir konsultasi, NDA, dan penyimpanan preferensi lokal.'
      }
    },
    {
      path: '/terms',
      alias: ['/terms/'],
      name: 'terms',
      component: () => import('../pages/TermsPage.vue'),
      meta: {
        title: 'Ketentuan Layanan & Kerangka Konsultasi | Nusantara Cloud Systems',
        description: 'Ketentuan penggunaan informasi teknis, skenario referensi, dan batas kontrak konsultasi.'
      }
    },
    {
      path: '/offline',
      alias: ['/offline/'],
      name: 'offline',
      component: () => import('../pages/OfflinePage.vue'),
      meta: {
        title: 'Mode Baca Offline | Nusantara Cloud Systems',
        description: 'Halaman informasi ketersediaan arsip profil perusahaan dan layanan saat perangkat tanpa koneksi.'
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../pages/NotFoundPage.vue'),
      meta: {
        title: 'Halaman Tidak Ditemukan | Nusantara Cloud Systems'
      }
    }
  ]
});

router.afterEach(to => {
  if (typeof document === 'undefined') return;
  const title = (to.meta?.title as string) || 'Nusantara Cloud Systems';
  document.title = title;
  const desc = to.meta?.description as string | undefined;
  if (desc) {
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', desc);
  }
  if (typeof window !== 'undefined' && typeof (window as any).__HEROCMS_REFRESH_ROUTE_TAGS__ === 'function') {
    setTimeout(() => (window as any).__HEROCMS_REFRESH_ROUTE_TAGS__?.(), 60);
  }
});

if (typeof window !== 'undefined') {
  (window as any).__vueRouter = router;
}

export default router;
