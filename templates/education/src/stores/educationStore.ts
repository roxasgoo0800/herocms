import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EducationSiteConfig } from '../env';
import {
  COURSES,
  getCompletedLessonIds,
  setLessonCompleted as persistLessonCompleted,
  getLessonNote,
  saveLessonNote as persistLessonNote
} from '../data/courses';

const DEFAULT_CONFIG: EducationSiteConfig = {
  siteName: 'Akademi Sistem',
  roleOrHeadline: 'Belajar Rekayasa Cloud, Basis Data, dan Keamanan Web Secara Praktis',
  bioIntro:
    'Kurikulum modular yang disusun oleh praktisi industri untuk membantu pengembang memahami fondasi infrastruktur produksi langkah demi langkah.',
  accentColor: '#312e81',
  themeMode: 'light',
  supportEmail: 'akademik@akademisistem.id',
  pwa: {
    enabled: true,
    name: 'Akademi Sistem LMS & Kursus',
    shortName: 'AkademiSistem',
    description: 'Katalog kursus, silabus modul, catatan belajar lokal, dan dasbor progres siswa.',
    themeColor: '#312e81',
    backgroundColor: '#f8fafc',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export const useEducationStore = defineStore('education-cms', () => {
  const siteConfig = ref<EducationSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);
  const completedLessonIds = ref<string[]>(getCompletedLessonIds());
  const notesMap = ref<Record<string, string>>({});

  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');
  const brandMark = computed(() => (siteConfig.value.siteName || 'AS').trim().slice(0, 2).toUpperCase() || 'AS');

  const totalLessons = computed(() => COURSES.reduce((acc, c) => acc + c.lessons.length, 0));
  const doneLessons = computed(() => {
    const doneSet = new Set(completedLessonIds.value);
    return COURSES.reduce((acc, c) => acc + c.lessons.filter(l => doneSet.has(l.id)).length, 0);
  });
  const overallProgressPct = computed(() =>
    totalLessons.value > 0 ? Math.round((doneLessons.value / totalLessons.value) * 100) : 0
  );

  function applyConfigToDom(cfg: EducationSiteConfig) {
    if (cfg.accentColor && /^#[0-9a-fA-F]{3,8}$/.test(cfg.accentColor)) {
      document.documentElement.style.setProperty('--accent', cfg.accentColor);
    }
    if (cfg.themeMode === 'dark' || cfg.themeMode === 'light') {
      document.documentElement.setAttribute('data-theme', cfg.themeMode);
    }
    const themeColor = cfg.pwa?.themeColor || cfg.accentColor;
    if (themeColor) {
      const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (metaTheme) metaTheme.content = themeColor;
    }
  }

  function applyConfig(partial: Partial<EducationSiteConfig>) {
    siteConfig.value = {
      ...siteConfig.value,
      ...partial,
      pwa: { ...(siteConfig.value.pwa || {}), ...(partial.pwa || {}) }
    };
    applyConfigToDom(siteConfig.value);
  }

  function toggleTheme() {
    const next: 'light' | 'dark' = siteConfig.value.themeMode === 'dark' ? 'light' : 'dark';
    applyConfig({ themeMode: next });
    try {
      localStorage.setItem('education_theme_mode', next);
    } catch {
      // ignore storage failure
    }
  }

  function isLessonCompleted(lessonId: string): boolean {
    return completedLessonIds.value.includes(lessonId);
  }

  function setLessonCompleted(lessonId: string, done: boolean) {
    persistLessonCompleted(lessonId, done);
    completedLessonIds.value = getCompletedLessonIds();
  }

  function toggleLessonCompleted(lessonId: string) {
    setLessonCompleted(lessonId, !isLessonCompleted(lessonId));
  }

  function getCourseProgress(slug: string): { done: number; total: number; pct: number } {
    const course = COURSES.find(c => c.slug === slug);
    if (!course || course.lessons.length === 0) return { done: 0, total: 0, pct: 0 };
    const doneSet = new Set(completedLessonIds.value);
    const done = course.lessons.filter(l => doneSet.has(l.id)).length;
    const total = course.lessons.length;
    return { done, total, pct: Math.round((done / total) * 100) };
  }

  function readNote(lessonId: string): string {
    if (notesMap.value[lessonId] !== undefined) return notesMap.value[lessonId];
    const stored = getLessonNote(lessonId);
    notesMap.value = { ...notesMap.value, [lessonId]: stored };
    return stored;
  }

  function writeNote(lessonId: string, text: string) {
    persistLessonNote(lessonId, text);
    notesMap.value = { ...notesMap.value, [lessonId]: text };
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const savedTheme = localStorage.getItem('education_theme_mode');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        siteConfig.value.themeMode = savedTheme;
      }
    } catch {
      // ignore storage failure
    }

    if (window.__HEROCMS_SITE_CONFIG__) {
      applyConfig(window.__HEROCMS_SITE_CONFIG__);
    } else {
      try {
        const res = await fetch('./site-config.json', { cache: 'no-store' });
        if (res.ok) applyConfig((await res.json()) as EducationSiteConfig);
      } catch {
        // offline fallback to defaults
      }
    }

    const params = new URLSearchParams(window.location.search);
    const overrides: Partial<EducationSiteConfig> = {};
    if (params.get('accent')) overrides.accentColor = params.get('accent')!;
    const t = params.get('theme');
    if (t === 'dark' || t === 'light') overrides.themeMode = t;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      if (event.data?.type === 'herocms:preview-config' && event.data.payload) {
        applyConfig(event.data.payload as Partial<EducationSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('education', './');
    } catch {
      // editor adapter optional
    }
  }

  return {
    siteConfig,
    isDarkTheme,
    brandMark,
    totalLessons,
    doneLessons,
    overallProgressPct,
    applyConfig,
    toggleTheme,
    isLessonCompleted,
    setLessonCompleted,
    toggleLessonCompleted,
    getCourseProgress,
    readNote,
    writeNote,
    initRuntimeBridge
  };
});
