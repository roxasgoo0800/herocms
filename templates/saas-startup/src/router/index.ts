import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import FeaturesPage from '../pages/FeaturesPage.vue';
import PricingPage from '../pages/PricingPage.vue';
import DocsPage from '../pages/DocsPage.vue';
import ContactPage from '../pages/ContactPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Katalis Cloud | Orkestrasi Kontainer & Edge Runtime' } },
  { path: '/features/', alias: '/features', name: 'features', component: FeaturesPage, meta: { title: 'Kapabilitas | Katalis Cloud' } },
  { path: '/pricing/', alias: '/pricing', name: 'pricing', component: PricingPage, meta: { title: 'Harga & Kuota | Katalis Cloud' } },
  { path: '/docs/', alias: '/docs', name: 'docs', component: DocsPage, meta: { title: 'Dokumentasi API | Katalis Cloud' } },
  { path: '/contact/', alias: '/contact', name: 'contact', component: ContactPage, meta: { title: 'Hubungi Kami | Katalis Cloud' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Mode Offline | Katalis Cloud' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '404 | Katalis Cloud' } }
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
