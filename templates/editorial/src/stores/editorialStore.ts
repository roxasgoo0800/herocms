import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EditorialSiteConfig } from '../env';

const DEFAULT_CONFIG: EditorialSiteConfig = {
  siteName: 'WartaTek Jurnal',
  roleOrHeadline: 'Jurnal Riset Sistem, Keamanan & Rekayasa Web',
  bioIntro:
    'Publikasi berkala berisi esai arsitektur perangkat lunak, kajian isolasi kernel Linux, serta catatan implementasi infrastruktur produksi.',
  accentColor: '#991b1b',
  themeMode: 'light',
  editionLabel: 'Edisi 14 • November 2026',
  pwa: {
    enabled: true,
    name: 'WartaTek Jurnal Editorial Media',
    shortName: 'WartaTek',
    description: 'Jurnal Riset Sistem, Keamanan & Rekayasa Web siap baca offline.',
    themeColor: '#991b1b',
    backgroundColor: '#fafaf9',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export const useEditorialStore = defineStore('editorial-cms', () => {
  const siteConfig = ref<EditorialSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);
  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');

  function applyConfigToDom(cfg: EditorialSiteConfig) {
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

  function applyConfig(partial: Partial<EditorialSiteConfig>) {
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
    try { localStorage.setItem('editorial_theme_mode', next); } catch {}
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const saved = localStorage.getItem('editorial_theme_mode');
      if (saved === 'dark' || saved === 'light') siteConfig.value.themeMode = saved;
    } catch {}

    if (window.__HEROCMS_SITE_CONFIG__) {
      applyConfig(window.__HEROCMS_SITE_CONFIG__);
    } else {
      try {
        const res = await fetch('./site-config.json', { cache: 'no-store' });
        if (res.ok) applyConfig((await res.json()) as EditorialSiteConfig);
      } catch {}
    }

    const params = new URLSearchParams(window.location.search);
    const overrides: Partial<EditorialSiteConfig> = {};
    if (params.get('accent')) overrides.accentColor = params.get('accent')!;
    const t = params.get('theme');
    if (t === 'dark' || t === 'light') overrides.themeMode = t;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      if (event.data?.type === 'herocms:preview-config' && event.data.payload) {
        applyConfig(event.data.payload as Partial<EditorialSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('editorial', './');
    } catch {}
  }

  return { siteConfig, isDarkTheme, applyConfig, toggleTheme, initRuntimeBridge };
});
