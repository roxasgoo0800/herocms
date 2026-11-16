import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import AboutPage from '../pages/AboutPage.vue';
import ExperiencePage from '../pages/ExperiencePage.vue';
import SkillsPage from '../pages/SkillsPage.vue';
import ProjectsPage from '../pages/ProjectsPage.vue';
import ProjectDetailPage from '../pages/ProjectDetailPage.vue';
import ContactPage from '../pages/ContactPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Rizal Pratama | Senior Cloud & Systems Engineer' } },
  { path: '/about/', alias: '/about', name: 'about', component: AboutPage, meta: { title: 'Tentang Insinyur | Rizal Pratama' } },
  { path: '/experience/', alias: '/experience', name: 'experience', component: ExperiencePage, meta: { title: 'Pengalaman Rekayasa | Rizal Pratama' } },
  { path: '/skills/', alias: '/skills', name: 'skills', component: SkillsPage, meta: { title: 'Keahlian Teknis | Rizal Pratama' } },
  { path: '/projects/', alias: '/projects', name: 'projects', component: ProjectsPage, meta: { title: 'Proyek & Studi Kasus | Rizal Pratama' } },
  { path: '/project-detail/', alias: '/project-detail', name: 'project-detail', component: ProjectDetailPage, meta: { title: 'Detail Studi Kasus | Rizal Pratama' } },
  { path: '/contact/', alias: '/contact', name: 'contact', component: ContactPage, meta: { title: 'Kontak | Rizal Pratama' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Mode Offline | Rizal Pratama' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: 'Halaman Tidak Ditemukan | Rizal Pratama' } }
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
