import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import MenuPage from '../pages/MenuPage.vue';
import AboutPage from '../pages/AboutPage.vue';
import LocationPage from '../pages/LocationPage.vue';
import OrderPage from '../pages/OrderPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Kedai Sinar Pagi | Kopi Nusantara & Roti Panggang Harian' } },
  { path: '/menu/', alias: '/menu', name: 'menu', component: MenuPage, meta: { title: 'Menu & Paket | Kedai Sinar Pagi' } },
  { path: '/about/', alias: '/about', name: 'about', component: AboutPage, meta: { title: 'Cerita Usaha | Kedai Sinar Pagi' } },
  { path: '/location/', alias: '/location', name: 'location', component: LocationPage, meta: { title: 'Lokasi & Jam Buka | Kedai Sinar Pagi' } },
  { path: '/order/', alias: '/order', name: 'order', component: OrderPage, meta: { title: 'Pesan & Reservasi | Kedai Sinar Pagi' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Akses Offline | Kedai Sinar Pagi' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '404 | Kedai Sinar Pagi' } }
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
