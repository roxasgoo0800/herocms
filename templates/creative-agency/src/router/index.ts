import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import WorksPage from '../pages/WorksPage.vue';
import WorkDetailPage from '../pages/WorkDetailPage.vue';
import StudioPage from '../pages/StudioPage.vue';
import ContactPage from '../pages/ContactPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Ruang Bentuk Atelier | Studio Desain & Tipografi Digital' } },
  { path: '/works/', alias: '/works', name: 'works', component: WorksPage, meta: { title: 'Arsip Karya | Ruang Bentuk Atelier' } },
  { path: '/work-detail/', alias: '/work-detail', name: 'work-detail', component: WorkDetailPage, meta: { title: 'Detail Karya | Ruang Bentuk Atelier' } },
  { path: '/studio/', alias: '/studio', name: 'studio', component: StudioPage, meta: { title: 'Tentang Studio | Ruang Bentuk Atelier' } },
  { path: '/contact/', alias: '/contact', name: 'contact', component: ContactPage, meta: { title: 'Kontak Brief | Ruang Bentuk Atelier' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Mode Offline | Ruang Bentuk Atelier' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '404 | Ruang Bentuk Atelier' } }
];

const router = createRouter({
  history: createWebHistory(resolveHistoryBase()),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

router.afterEach(to => {
  if (to.meta?.title) document.title = String(to.meta.title);
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = `${window.location.origin}${to.fullPath}`;
});

export default router;
