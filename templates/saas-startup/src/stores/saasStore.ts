import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { SaasSiteConfig } from '../env';

const DEFAULT_CONFIG: SaasSiteConfig = {
  siteName: 'Katalis Cloud',
  roleOrHeadline: 'Orkestrasi Kontainer Produksi Tanpa Konfigurasi Server Manual',
  bioIntro:
    'Sediakan kontainer terisolasi dengan batas memori cgroups v2, sertifikat TLS otomatis, dan telemetri runtime yang dapat diaudit.',
  accentColor: '#0284c7',
  themeMode: 'light',
  contactEmail: 'tim@kataliscloud.id',
  pwa: {
    enabled: true,
    name: 'Katalis Cloud | Orkestrasi Kontainer & Edge Runtime',
    shortName: 'KatalisCloud',
    description: 'Platform SaaS orkestrasi kontainer produksi dengan batas cgroups v2, kalkulator kuota, dan referensi REST API.',
    themeColor: '#0284c7',
    backgroundColor: '#ffffff',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export const useSaasStore = defineStore('saas-cms', () => {
  const siteConfig = ref<SaasSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);

  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');
  const brandMark = computed(() => (siteConfig.value.siteName || 'KC').trim().slice(0, 2).toUpperCase() || 'KC');

  function applyConfigToDom(cfg: SaasSiteConfig) {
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

  function applyConfig(partial: Partial<SaasSiteConfig>) {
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
      localStorage.setItem('saas_theme_mode', next);
    } catch {
      // ignore storage errors
    }
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const savedTheme = localStorage.getItem('saas_theme_mode');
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
        if (res.ok) applyConfig((await res.json()) as SaasSiteConfig);
      } catch {
        // offline fallback to defaults
      }
    }

    const params = new URLSearchParams(window.location.search);
    const overrides: Partial<SaasSiteConfig> = {};
    if (params.get('accent')) overrides.accentColor = params.get('accent')!;
    const t = params.get('theme');
    if (t === 'dark' || t === 'light') overrides.themeMode = t;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      if (event.data?.type === 'herocms:preview-config' && event.data.payload) {
        applyConfig(event.data.payload as Partial<SaasSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('saas-startup', './');
    } catch {
      // editor adapter optional
    }
  }

  return { siteConfig, isDarkTheme, brandMark, applyConfig, toggleTheme, initRuntimeBridge };
});
