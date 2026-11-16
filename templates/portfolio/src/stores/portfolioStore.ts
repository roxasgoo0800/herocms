import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { PortfolioSiteConfig } from '../env';
import { EXPERIENCE_ITEMS, SKILL_GROUPS } from '../data/portfolio-data';

const DEFAULT_CONFIG: PortfolioSiteConfig = {
  siteName: 'Rizal Pratama',
  roleOrHeadline: 'Senior Cloud & Systems Engineer',
  bioIntro:
    'Merancang platform kontainer terisolasi, layanan backend Go berkecepatan tinggi, serta arsitektur multi-tenant berbasis PostgreSQL RLS.',
  accentColor: '#0284c7',
  themeMode: 'dark',
  contactEmail: 'contact@rizalpratama.cloud',
  githubUrl: 'https://github.com/rizalfahmi',
  pwa: {
    enabled: true,
    name: 'Rizal Pratama Portfolio & Case Studies',
    shortName: 'RizalCloud',
    description: 'Portofolio teknis, pengalaman, keahlian, dan studi kasus arsitektur sistem.',
    themeColor: '#0284c7',
    backgroundColor: '#09090b',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

function computeBrandMark(name?: string): string {
  const words = (name || 'RP').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (name || 'RP').slice(0, 2).toUpperCase();
}

export const usePortfolioStore = defineStore('portfolio-cms', () => {
  const siteConfig = ref<PortfolioSiteConfig>({ ...DEFAULT_CONFIG });
  const initialized = ref(false);

  const brandMark = computed(() => computeBrandMark(siteConfig.value.siteName));
  const isDarkTheme = computed(() => (siteConfig.value.themeMode || 'dark') === 'dark');

  function applyConfigToDom(cfg: PortfolioSiteConfig) {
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

  function applyConfig(partial: Partial<PortfolioSiteConfig>) {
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
      localStorage.setItem('portfolio_theme_mode', next);
    } catch {
      // ignore
    }
  }

  function downloadCv() {
    const cfg = siteConfig.value;
    const lines = [
      `CURRICULUM VITAE - ${cfg.siteName || 'Rizal Pratama'}`,
      `Role: ${cfg.roleOrHeadline || 'Senior Cloud & Systems Engineer'}`,
      `Email: ${cfg.contactEmail || 'contact@rizalpratama.cloud'}`,
      `GitHub: ${cfg.githubUrl || 'https://github.com/rizalfahmi'}`,
      '',
      'RINGKASAN',
      cfg.bioIntro || '',
      '',
      'PENGALAMAN',
      ...EXPERIENCE_ITEMS.map(e => `- [${e.period}] ${e.role} @ ${e.org}: ${e.notes}`),
      '',
      'KEAHLIAN TEKNIS',
      ...SKILL_GROUPS.map(s => `- ${s.label}: ${s.items.join(', ')}`)
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CV-${(cfg.siteName || 'engineer').toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function initRuntimeBridge() {
    if (initialized.value) return;
    initialized.value = true;

    try {
      const saved = localStorage.getItem('portfolio_theme_mode');
      if (saved === 'dark' || saved === 'light') {
        siteConfig.value.themeMode = saved;
      }
    } catch {
      // ignore
    }

    if (window.__HEROCMS_SITE_CONFIG__) {
      applyConfig(window.__HEROCMS_SITE_CONFIG__);
    } else {
      try {
        const res = await fetch('./site-config.json', { cache: 'no-store' });
        if (res.ok) {
          applyConfig((await res.json()) as PortfolioSiteConfig);
        }
      } catch {
        // use baked default offline
      }
    }

    const params = new URLSearchParams(window.location.search);
    const urlAccent = params.get('accent');
    const urlTheme = params.get('theme');
    const overrides: Partial<PortfolioSiteConfig> = {};
    if (urlAccent) overrides.accentColor = urlAccent;
    if (urlTheme === 'dark' || urlTheme === 'light') overrides.themeMode = urlTheme;
    if (Object.keys(overrides).length > 0) applyConfig(overrides);
    else applyConfigToDom(siteConfig.value);

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
      const data = event.data;
      if (data?.type === 'herocms:preview-config' && data.payload) {
        applyConfig(data.payload as Partial<PortfolioSiteConfig>);
      }
    });

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('portfolio', './');
    } catch {
      // standalone mode
    }
  }

  return {
    siteConfig,
    brandMark,
    isDarkTheme,
    applyConfig,
    toggleTheme,
    downloadCv,
    initRuntimeBridge
  };
});
