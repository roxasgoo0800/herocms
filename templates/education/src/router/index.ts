import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import CoursesPage from '../pages/CoursesPage.vue';
import CoursePlayerPage from '../pages/CoursePlayerPage.vue';
import InstructorPage from '../pages/InstructorPage.vue';
import DashboardPage from '../pages/DashboardPage.vue';
import OfflinePage from '../pages/OfflinePage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Akademi Sistem | Platform Pembelajaran Infrastruktur & Backend' } },
  { path: '/courses/', alias: '/courses', name: 'courses', component: CoursesPage, meta: { title: 'Katalog Kursus | Akademi Sistem' } },
  { path: '/course/', alias: '/course', name: 'course', component: CoursePlayerPage, meta: { title: 'Ruang Belajar & Silabus | Akademi Sistem' } },
  { path: '/instructor/', alias: '/instructor', name: 'instructor', component: InstructorPage, meta: { title: 'Profil Pengajar | Akademi Sistem' } },
  { path: '/dashboard/', alias: '/dashboard', name: 'dashboard', component: DashboardPage, meta: { title: 'Dasbor Siswa | Akademi Sistem' } },
  { path: '/offline/', alias: ['/offline', '/offline.html'], name: 'offline', component: OfflinePage, meta: { title: 'Status Offline | Akademi Sistem' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '404 | Akademi Sistem' } }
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
