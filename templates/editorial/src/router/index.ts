import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import ArticlesPage from '../pages/ArticlesPage.vue';
import ArticleDetailPage from '../pages/ArticleDetailPage.vue';
import CategoryPage from '../pages/CategoryPage.vue';
import AuthorPage from '../pages/AuthorPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'WartaTek Jurnal | Publikasi Riset Sistem & Teknologi' } },
  { path: '/articles/', alias: '/articles', name: 'articles', component: ArticlesPage, meta: { title: 'Daftar Artikel | WartaTek Jurnal' } },
  { path: '/article/', alias: '/article', name: 'article', component: ArticleDetailPage, meta: { title: 'Baca Artikel | WartaTek Jurnal' } },
  { path: '/category/', alias: '/category', name: 'category', component: CategoryPage, meta: { title: 'Kategori Topik | WartaTek Jurnal' } },
  { path: '/author/', alias: '/author', name: 'author', component: AuthorPage, meta: { title: 'Profil Redaksi | WartaTek Jurnal' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Mode Offline | WartaTek Jurnal' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '404 | WartaTek Jurnal' } }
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
