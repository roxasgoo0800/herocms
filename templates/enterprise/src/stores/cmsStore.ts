import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EnterpriseSiteConfig } from '../env';

const DEFAULT_CONFIG: EnterpriseSiteConfig = {
  siteName: 'Nusantara Cloud Systems',
  tagline: 'Rekayasa Infrastruktur & Perangkat Lunak Enterprise',
  roleOrHeadline: 'Arsitektur Cloud Andal untuk Sistem Bisnis Kritis',
  bioIntro:
    'Kami merancang, membangun, dan memelihara infrastruktur perangkat lunak terdistribusi dengan standar isolasi tinggi dan tata kelola yang dapat diaudit.',
  accentColor: '#1d4ed8',
  themeMode: 'light',
  ctaLabel: 'Jadwalkan Tinjauan Arsitektur',
  contactEmail: 'arsitektur@nusantaracloud.id',
  contactPhone: '+62 21 5098 4410',
  officeAddress: 'Menara Karya Lantai 14, Jl. H.R. Rasuna Said, Jakarta Selatan',
  pwa: {
    enabled: true,
    name: 'Nusantara Cloud Systems Enterprise',
    shortName: 'NusantaraCloud',
    description: 'Mitra rekayasa infrastruktur cloud, basis data multi-tenant, dan keamanan aplikasi enterprise.',
    themeColor: '#1d4ed8',
    backgroundColor: '#f6f7f9',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

const STORAGE_THEME_KEY = 'enterprise_theme_mode';

function computeBrandMark(name?: string): string {
  const words = (name || 'NC').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (name || 'NC').slice(0, 2).toUpperCase();
}

export const useCmsStore = defineStore('enterprise-cms', () => {
  const siteConfig = ref<EnterpriseSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);

  const brandMark = computed(() => computeBrandMark(siteConfig.value.siteName));
  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');

  function applyConfigToDom(cfg: EnterpriseSiteConfig) {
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

  function applyConfig(partial: Partial<EnterpriseSiteConfig>) {
    siteConfig.value = {
      ...siteConfig.value,
      ...partial,
      pwa: {
        ...(siteConfig.value.pwa || {}),
        ...(partial.pwa || {})
      }
    };
    applyConfigToDom(siteConfig.value);
  }

  function toggleTheme() {
    const next: 'light' | 'dark' = siteConfig.value.themeMode === 'dark' ? 'light' : 'dark';
    applyConfig({ themeMode: next });
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch {
      // ignore storage errors in restricted frames
    }
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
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
        if (res.ok) {
          const json = (await res.json()) as EnterpriseSiteConfig;
          applyConfig(json);
        }
      } catch {
        // use baked default config cleanly offline
      }
    }

    const params = new URLSearchParams(window.location.search);
    const urlAccent = params.get('accent');
    const urlTheme = params.get('theme');
    const urlOverrides: Partial<EnterpriseSiteConfig> = {};
    if (urlAccent) urlOverrides.accentColor = urlAccent;
    if (urlTheme === 'dark' || urlTheme === 'light') urlOverrides.themeMode = urlTheme;
    if (Object.keys(urlOverrides).length > 0) {
      applyConfig(urlOverrides);
    } else {
      applyConfigToDom(siteConfig.value);
    }

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'herocms:preview-config' && data.payload) {
        applyConfig(data.payload as Partial<EnterpriseSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('enterprise', './');
    } catch {
      // Standalone mode without external adapter
    }
  }

  return {
    siteConfig,
    brandMark,
    isDarkTheme,
    applyConfig,
    toggleTheme,
    initRuntimeBridge
  };
});
