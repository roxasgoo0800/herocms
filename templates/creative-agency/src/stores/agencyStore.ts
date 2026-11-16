import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { AgencySiteConfig } from '../env';

const DEFAULT_CONFIG: AgencySiteConfig = {
  siteName: 'Ruang Bentuk Atelier',
  roleOrHeadline: 'Identitas Visual, Sistem Tipografi & Pengalaman Web yang Tegas',
  bioIntro:
    'Studio desain independen yang memadukan presisi grid tipografi dengan rekayasa antarmuka web modern berkecepatan tinggi.',
  accentColor: '#e11d48',
  themeMode: 'light',
  contactEmail: 'halo@ruangbentuk.studio',
  pwa: {
    enabled: true,
    name: 'Ruang Bentuk Atelier | Studio Desain & Tipografi Digital',
    shortName: 'RuangBentuk',
    description: 'Arsip karya editorial Swiss grid, identitas visual, studi kasus, dan formulir brief studio desain.',
    themeColor: '#e11d48',
    backgroundColor: '#f4f4f0',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export const useAgencyStore = defineStore('agency-cms', () => {
  const siteConfig = ref<AgencySiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);

  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');
  const brandMark = computed(() => (siteConfig.value.siteName || 'RB').trim().slice(0, 2).toUpperCase() || 'RB');

  function applyConfigToDom(cfg: AgencySiteConfig) {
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

  function applyConfig(partial: Partial<AgencySiteConfig>) {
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
      localStorage.setItem('agency_theme_mode', next);
    } catch {
      // ignore storage errors
    }
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const savedTheme = localStorage.getItem('agency_theme_mode');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        siteConfig.value.themeMode = savedTheme;
      }
    } catch {
      // ignore storage errors
    }

    if (window.__HEROCMS_SITE_CONFIG__) {
      applyConfig(window.__HEROCMS_SITE_CONFIG__);
    } else {
      try {
        const res = await fetch('./site-config.json', { cache: 'no-store' });
        if (res.ok) applyConfig((await res.json()) as AgencySiteConfig);
      } catch {
        // offline fallback to defaults
      }
    }

    const params = new URLSearchParams(window.location.search);
    const overrides: Partial<AgencySiteConfig> = {};
    if (params.get('accent')) overrides.accentColor = params.get('accent')!;
    const t = params.get('theme');
    if (t === 'dark' || t === 'light') overrides.themeMode = t;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      if (event.data?.type === 'herocms:preview-config' && event.data.payload) {
        applyConfig(event.data.payload as Partial<AgencySiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('creative-agency', './');
    } catch {
      // editor adapter optional
    }
  }

  return { siteConfig, isDarkTheme, brandMark, applyConfig, toggleTheme, initRuntimeBridge };
});
