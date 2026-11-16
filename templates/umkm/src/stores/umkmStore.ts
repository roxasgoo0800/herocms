import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { UmkmSiteConfig } from '../env';

const DEFAULT_CONFIG: UmkmSiteConfig = {
  siteName: 'Kedai Sinar Pagi',
  roleOrHeadline: 'Seduhan Kopi Nusantara & Roti Panggang Hangat Setiap Pagi',
  bioIntro:
    'Kami memanggang roti ragi alami dan menyeduh biji kopi sangrai lokal sejak pukul 06.30 WIB untuk mengawali hari warga sekitar dan pekerja kreatif.',
  accentColor: '#1b4332',
  themeMode: 'light',
  whatsappNumber: '6281234567890',
  businessAddress: 'Jl. Cendana No. 28, Cihapit, Kota Bandung',
  openingHours: 'Setiap Hari, 06.30 - 20.00 WIB',
  pwa: {
    enabled: true,
    name: 'Kedai Sinar Pagi | Kopi Nusantara & Roti Panggang',
    shortName: 'SinarPagi',
    description: 'Katalog menu kopi Nusantara, roti panggang harian, jadwal buka outlet, dan komposer pesanan WhatsApp.',
    themeColor: '#1b4332',
    backgroundColor: '#f5f0e8',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export const useUmkmStore = defineStore('umkm-cms', () => {
  const siteConfig = ref<UmkmSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);

  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');
  const brandMark = computed(() => (siteConfig.value.siteName || 'SP').trim().slice(0, 2).toUpperCase() || 'SP');
  const cleanWhatsapp = computed(() => (siteConfig.value.whatsappNumber || '6281234567890').replace(/[^0-9]/g, ''));

  function applyConfigToDom(cfg: UmkmSiteConfig) {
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

  function applyConfig(partial: Partial<UmkmSiteConfig>) {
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
      localStorage.setItem('umkm_theme_mode', next);
    } catch {
      // ignore storage errors
    }
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const savedTheme = localStorage.getItem('umkm_theme_mode');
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
        if (res.ok) applyConfig((await res.json()) as UmkmSiteConfig);
      } catch {
        // offline fallback to defaults
      }
    }

    const params = new URLSearchParams(window.location.search);
    const overrides: Partial<UmkmSiteConfig> = {};
    if (params.get('accent')) overrides.accentColor = params.get('accent')!;
    const t = params.get('theme');
    if (t === 'dark' || t === 'light') overrides.themeMode = t;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      if (event.data?.type === 'herocms:preview-config' && event.data.payload) {
        applyConfig(event.data.payload as Partial<UmkmSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('umkm', './');
    } catch {
      // editor adapter optional
    }
  }

  return { siteConfig, isDarkTheme, brandMark, cleanWhatsapp, applyConfig, toggleTheme, initRuntimeBridge };
});
