import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import AboutPage from '../pages/AboutPage.vue';
import ServicesPage from '../pages/ServicesPage.vue';
import ServiceDetailPage from '../pages/ServiceDetailPage.vue';
import PortfolioPage from '../pages/PortfolioPage.vue';
import ContactPage from '../pages/ContactPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: {
      title: 'Nusantara Cloud Systems | Rekayasa Infrastruktur & Perangkat Lunak Enterprise',
      description: 'Mitra rekayasa infrastruktur cloud, basis data multi-tenant, dan keamanan aplikasi enterprise.'
    }
  },
  {
    path: '/about/',
    alias: '/about',
    name: 'about',
    component: AboutPage,
    meta: {
      title: 'Tentang Perusahaan | Nusantara Cloud Systems',
      description: 'Prinsip rekayasa, standar audit keamanan, dan tata kelola infrastruktur Nusantara Cloud Systems.'
    }
  },
  {
    path: '/services/',
    alias: '/services',
    name: 'services',
    component: ServicesPage,
    meta: {
      title: 'Katalog Layanan Rekayasa | Nusantara Cloud Systems',
      description: 'Layanan infrastruktur cloud, arsitektur data multi-tenant RLS, dan hardening keamanan aplikasi.'
    }
  },
  {
    path: '/service-detail/',
    alias: '/service-detail',
    name: 'service-detail',
    component: ServiceDetailPage,
    meta: {
      title: 'Spesifikasi Layanan | Nusantara Cloud Systems',
      description: 'Detail artefak serah terima, durasi estimasi, dan cakupan layanan teknik.'
    }
  },
  {
    path: '/portfolio/',
    alias: '/portfolio',
    name: 'portfolio',
    component: PortfolioPage,
    meta: {
      title: 'Arsip Studi Kasus | Nusantara Cloud Systems',
      description: 'Rekam jejak implementasi sistem terdistribusi lintas sektor industri.'
    }
  },
  {
    path: '/contact/',
    alias: '/contact',
    name: 'contact',
    component: ContactPage,
    meta: {
      title: 'Kontak & Tinjauan Arsitektur | Nusantara Cloud Systems',
      description: 'Jadwalkan diskusi arsitektur dan pengajuan konsultasi infrastruktur.'
    }
  },
  {
    path: '/offline/',
    alias: ['/offline', '/offline.html'],
    name: 'offline',
    component: OfflinePage,
    meta: {
      title: 'Mode Offline | Nusantara Cloud Systems',
      description: 'Informasi ketersediaan halaman saat koneksi internet terputus.'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundPage,
    meta: {
      title: 'Halaman Tidak Ditemukan | Nusantara Cloud Systems',
      description: 'Halaman tidak ditemukan.'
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
  const title = (to.meta?.title as string) || 'Nusantara Cloud Systems';
  const desc = (to.meta?.description as string) || '';
  document.title = title;

  const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (metaDesc && desc) metaDesc.content = desc;

  const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = title;

  const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
  if (ogDesc && desc) ogDesc.content = desc;

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = `${window.location.origin}${to.fullPath}`;
});

export default router;
