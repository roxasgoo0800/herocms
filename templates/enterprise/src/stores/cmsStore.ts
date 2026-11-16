import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EnterpriseSiteConfig } from '../env';
import type { CmsComponentData, CmsDocumentData } from '../../editor/adapter';
import {
  CASE_STUDIES,
  DEFAULT_ENTERPRISE_BUSINESS,
  ENTERPRISE_GOVERNANCE_PILLARS,
  ENTERPRISE_INDUSTRIES,
  ENTERPRISE_INSIGHTS,
  ENTERPRISE_SERVICES,
  LEADERSHIP_TEAM,
  type CaseStudyRecord,
  type IndustrySolution,
  type InsightArticle,
  type LeadershipProfile,
  type ServiceSpec
} from '../data/enterprise-data';

const DEFAULT_CONFIG: EnterpriseSiteConfig = {
  siteName: DEFAULT_ENTERPRISE_BUSINESS.siteName,
  brandMark: DEFAULT_ENTERPRISE_BUSINESS.brandMark,
  logoUrl: '',
  tagline: DEFAULT_ENTERPRISE_BUSINESS.tagline,
  roleOrHeadline: DEFAULT_ENTERPRISE_BUSINESS.roleOrHeadline,
  bioIntro: DEFAULT_ENTERPRISE_BUSINESS.bioIntro,
  accentColor: '#1d4ed8',
  themeMode: 'light',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'IBM Plex Sans',
  ctaLabel: DEFAULT_ENTERPRISE_BUSINESS.ctaLabel,
  contactEmail: DEFAULT_ENTERPRISE_BUSINESS.contactEmail,
  contactPhone: DEFAULT_ENTERPRISE_BUSINESS.contactPhone,
  whatsappNumber: DEFAULT_ENTERPRISE_BUSINESS.whatsappNumber,
  officeAddress: DEFAULT_ENTERPRISE_BUSINESS.officeAddress,
  operatingHours: DEFAULT_ENTERPRISE_BUSINESS.operatingHours,
  utilityBannerText: '',
  footerCopyright: '',
  pwa: {
    enabled: true,
    name: `${DEFAULT_ENTERPRISE_BUSINESS.siteName} Enterprise`,
    shortName: 'NusantaraCloud',
    description: 'Mitra rekayasa infrastruktur cloud, basis data multi-tenant, dan keamanan aplikasi enterprise.',
    themeColor: '#1d4ed8',
    backgroundColor: '#f4f6f9',
    display: 'standalone',
    startUrl: '/',
    iconUrl: 'icons/icon-512.png'
  }
};

export interface NavLinkItem {
  label: string;
  url: string;
}

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: 'Perusahaan', url: '/about/' },
  { label: 'Layanan', url: '/services/' },
  { label: 'Industri', url: '/industries/' },
  { label: 'Studi Kasus', url: '/portfolio/' },
  { label: 'Wawasan', url: '/insights/' },
  { label: 'Kontak', url: '/contact/' }
];

const STORAGE_THEME_KEY = 'enterprise_theme_mode';

function computeBrandMark(name?: string, explicitMark?: string): string {
  if (explicitMark && explicitMark.trim()) {
    return explicitMark.trim().slice(0, 3).toUpperCase();
  }
  const words = (name || 'NC').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (name || 'NC').slice(0, 2).toUpperCase();
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean.length === 6
        ? clean
        : null;
  if (!full || !/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const linear = rgb.map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(lum1: number, lum2: number): number {
  const [hi, lo] = lum1 >= lum2 ? [lum1, lum2] : [lum2, lum1];
  return (hi + 0.05) / (lo + 0.05);
}

function liftColorForDarkBg(rgb: [number, number, number]): string {
  const darkSurfaceLum = relativeLuminance([16, 24, 43]);
  if (contrastRatio(relativeLuminance(rgb), darkSurfaceLum) >= 4.6) {
    return `#${rgb.map(n => n.toString(16).padStart(2, '0')).join('')}`;
  }
  const lifted = rgb.map(c => Math.round(c + (255 - c) * 0.56)) as [number, number, number];
  return `#${lifted.map(n => Math.min(255, n).toString(16).padStart(2, '0')).join('')}`;
}

export const useCmsStore = defineStore('enterprise-cms', () => {
  const siteConfig = ref<EnterpriseSiteConfig>({ ...DEFAULT_CONFIG });
  const cmsDocument = ref<CmsDocumentData | null>(null);
  const activeEditorDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop');
  const initialized = ref(false);
  const currentPageTitle = ref<string>('Rekayasa Infrastruktur & Sistem Enterprise');
  const currentPageDescription = ref<string>('');

  const brandName = computed(() => siteConfig.value.siteName?.trim() || DEFAULT_ENTERPRISE_BUSINESS.siteName);
  const brandMark = computed(() => computeBrandMark(brandName.value, siteConfig.value.brandMark));
  const isDarkTheme = computed(() => siteConfig.value.themeMode === 'dark');

  function syncDocumentSeo(pageTitle?: string, pageDesc?: string) {
    if (pageTitle) currentPageTitle.value = pageTitle;
    if (pageDesc) currentPageDescription.value = pageDesc;
    if (typeof document === 'undefined') return;
    document.title = `${currentPageTitle.value} | ${brandName.value}`;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc && currentPageDescription.value) {
      metaDesc.content = currentPageDescription.value.replace(/\{brand\}/g, brandName.value);
    }
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = document.title;
    const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDesc && metaDesc) ogDesc.content = metaDesc.content;
  }

  function findComp(matchIds: string[], matchTypes: string[]): CmsComponentData | undefined {
    const pages = cmsDocument.value?.pages || [];
    for (const page of pages) {
      for (const comp of page.components || []) {
        if (matchIds.includes(comp.id)) return comp;
      }
    }
    for (const page of pages) {
      for (const comp of page.components || []) {
        if (matchTypes.includes(comp.type)) return comp;
      }
    }
    return undefined;
  }

  function isSectionVisible(matchIds: string[], matchTypes: string[]): boolean {
    const comp = findComp(matchIds, matchTypes);
    if (!comp) return true;
    if (comp.isVisible === false) return false;
    const r = comp.responsive;
    if (!r) return true;
    if (activeEditorDevice.value === 'desktop' && r.hideOnDesktop) return false;
    if (activeEditorDevice.value === 'tablet' && r.hideOnTablet) return false;
    if (activeEditorDevice.value === 'mobile' && r.hideOnMobile) return false;
    return true;
  }

  const navComp = computed(() => findComp(['ent_header', 'nav_main'], ['navbar', 'business-navbar']));
  const heroComp = computed(() => findComp(['section_hero', 'hero_main'], ['hero']));
  const statsComp = computed(() => findComp(['section_governance', 'section_stats'], ['stats']));
  const servicesComp = computed(() => findComp(['section_services', 'services_main'], ['services']));
  const industriesComp = computed(() => findComp(['section_industries', 'industries_main'], ['industries']));
  const casesComp = computed(() => findComp(['section_case_studies', 'portfolio_main'], ['case-studies']));
  const teamComp = computed(() => findComp(['section_team', 'team_main'], ['team', 'leadership']));
  const insightsComp = computed(() => findComp(['section_insights', 'insights_main'], ['insights']));
  const ctaComp = computed(() => findComp(['section_contact_cta', 'section_consultation_cta'], ['cta-banner']));
  const contactComp = computed(() => findComp(['section_contact', 'contact_main'], ['contact']));
  const footerComp = computed(() => findComp(['ent_footer', 'footer_main'], ['footer']));

  const navLinks = computed<NavLinkItem[]>(() => {
    const links = navComp.value?.content?.links;
    if (Array.isArray(links) && links.length > 0) {
      return links
        .filter((item: any) => item && (item.label || item.title))
        .map((item: any) => ({ label: String(item.label || item.title), url: String(item.url || '/') }));
    }
    return DEFAULT_NAV_LINKS;
  });

  const navCta = computed(() => ({
    label: String(navComp.value?.content?.ctaLabel || siteConfig.value.ctaLabel || DEFAULT_CONFIG.ctaLabel),
    url: String(navComp.value?.content?.ctaUrl || '/consultation/')
  }));

  const utilityBanner = computed(() => ({
    text: String(
      siteConfig.value.utilityBannerText ||
        `${DEFAULT_ENTERPRISE_BUSINESS.city} | ${siteConfig.value.operatingHours || DEFAULT_CONFIG.operatingHours} | ${DEFAULT_ENTERPRISE_BUSINESS.responseSlaNote}`
    ),
    linkLabel: 'Ajukan Tinjauan Arsitektur',
    linkUrl: '/consultation/'
  }));

  const heroContent = computed(() => {
    const c = heroComp.value?.content || {};
    const scopeItems = Array.isArray(c.scopeItems) && c.scopeItems.length > 0
      ? c.scopeItems
      : [
          { label: 'DOMISILI OPERASIONAL', value: contactInfo.value.city },
          { label: 'MODEL KETERLIBATAN', value: 'Fixed Scope & Squad' },
          { label: 'SERAH TERIMA', value: 'Repositori & Runbook Klien' }
        ];
    return {
      kicker: String(c.badge || c.kicker || 'PRAKTIK REKAYASA & KONSULTASI SISTEM KORPORAT'),
      headline: String(c.title || c.headline || siteConfig.value.roleOrHeadline || DEFAULT_CONFIG.roleOrHeadline),
      description: String(c.description || c.bio || siteConfig.value.bioIntro || DEFAULT_CONFIG.bioIntro),
      primaryCtaLabel: String(c.primaryCtaLabel || 'Ajukan Konsultasi'),
      primaryCtaUrl: String(c.primaryCtaUrl || '/consultation/'),
      secondaryCtaLabel: String(c.secondaryCtaLabel || 'Telusuri Katalog Layanan'),
      secondaryCtaUrl: String(c.secondaryCtaUrl || '/services/'),
      imageUrl: String(c.imageUrl || './images/hero-datacenter.jpg'),
      imageAlt: String(
        c.imageAlt || `Pusat kendali operasi sistem dan rekayasa infrastruktur ${brandName.value}`
      ),
      captionLabel: String(c.captionLabel || 'INFRASTRUCTURE & SYSTEMS ADVISORY'),
      captionMeta: String(c.captionMeta || 'JAKARTA SELATAN • BANDUNG'),
      scopeItems
    };
  });

  const governancePillars = computed(() => {
    const items = statsComp.value?.content?.items;
    if (Array.isArray(items) && items.length > 0) {
      return items.map((it: any, idx: number) => ({
        code: String(it.code || `0${idx + 1} / STANDAR`),
        title: String(it.title || it.label || `Pilar ${idx + 1}`),
        desc: String(it.desc || it.description || it.value || '')
      }));
    }
    return ENTERPRISE_GOVERNANCE_PILLARS;
  });

  const servicesHeader = computed(() => {
    const c = servicesComp.value?.content || {};
    return {
      kicker: String(c.badge || 'KAPABILITAS INTI'),
      title: String(c.title || 'Empat Pilar Praktik Rekayasa Perusahaan'),
      subtitle: String(
        c.subtitle ||
          'Setiap keterlibatan disusun berdasarkan ruang lingkup teknis terukur, daftar artefak serah terima eksplisit, dan jadwal alih pengetahuan ke tim internal Anda.'
      )
    };
  });

  const services = computed<ServiceSpec[]>(() => {
    const raw = servicesComp.value?.content?.items;
    if (!Array.isArray(raw) || raw.length === 0) return ENTERPRISE_SERVICES;

    const validCats = new Set(['cloud', 'platform', 'security', 'integration']);
    const merged: ServiceSpec[] = [];
    for (const base of ENTERPRISE_SERVICES) {
      const ov = raw.find(
        (it: any) => it && (it.slug === base.slug || it.code === base.code)
      );
      if (!ov) {
        merged.push(base);
        continue;
      }
      if (ov.isHidden === true) continue;
      merged.push({
        ...base,
        title: String(ov.title || base.title),
        summary: String(ov.summary || ov.description || base.summary),
        overview: String(ov.overview || base.overview),
        timeline: String(ov.timeline || base.timeline),
        engagementModel: String(ov.engagementModel || base.engagementModel),
        scopeFocus: String(ov.scopeFocus || base.scopeFocus),
        category: validCats.has(ov.category) ? ov.category : base.category,
        categoryLabel: String(ov.categoryLabel || base.categoryLabel),
        deliverables: Array.isArray(ov.deliverables) && ov.deliverables.length > 0 ? ov.deliverables : base.deliverables
      });
    }
    raw.forEach((ov: any, idx: number) => {
      if (!ov || ov.isHidden === true || (!ov.slug && !ov.title)) return;
      const slug = String(ov.slug || `srv-custom-${idx + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      if (ENTERPRISE_SERVICES.some(b => b.slug === slug || b.code === ov.code)) return;
      merged.push({
        slug,
        code: String(ov.code || `SRV-0${ENTERPRISE_SERVICES.length + idx + 1}`),
        category: validCats.has(ov.category) ? ov.category : 'cloud',
        categoryLabel: String(ov.categoryLabel || 'Layanan Kustom'),
        title: String(ov.title),
        summary: String(ov.summary || ov.description || 'Layanan rekayasa korporat.'),
        overview: String(ov.overview || ov.summary || 'Layanan konsultasi dan implementasi teknis.'),
        idealFor: String(ov.idealFor || 'Organisasi perusahaan dan tim pengembang internal.'),
        prerequisites: Array.isArray(ov.prerequisites) ? ov.prerequisites : ['Dokumen ruang lingkup awal sistem.'],
        deliverables: Array.isArray(ov.deliverables) && ov.deliverables.length > 0 ? ov.deliverables : ['Dokumen desain arsitektur dan serah terima'],
        timeline: String(ov.timeline || '4 hingga 6 minggu'),
        engagementModel: String(ov.engagementModel || 'Pendampingan Teknis'),
        scopeFocus: String(ov.scopeFocus || 'Reliabilitas Operasional'),
        faqs: []
      });
    });
    return merged;
  });

  const industries = computed<IndustrySolution[]>(() => {
    const raw = industriesComp.value?.content?.items;
    if (!Array.isArray(raw) || raw.length === 0) return ENTERPRISE_INDUSTRIES;
    return ENTERPRISE_INDUSTRIES.map(base => {
      const ov = raw.find((it: any) => it && (it.id === base.id || it.code === base.code));
      if (!ov) return base;
      return {
        ...base,
        name: String(ov.name || ov.title || base.name),
        tagline: String(ov.tagline || base.tagline),
        summary: String(ov.summary || ov.description || base.summary),
        architectureApproach: String(ov.architectureApproach || base.architectureApproach)
      };
    });
  });

  const caseStudiesHeader = computed(() => {
    const c = casesComp.value?.content || {};
    return {
      kicker: String(c.badge || 'REKAM IMPLEMENTASI'),
      title: String(c.title || 'Studi Kasus Lintas Sektor'),
      subtitle: String(
        c.subtitle ||
          'Dokumentasi konteks permasalahan, keputusan arsitektur, tahapan eksekusi, serta dampak operasional pada lingkungan produksi.'
      )
    };
  });

  const caseStudies = computed<CaseStudyRecord[]>(() => {
    const raw = casesComp.value?.content?.items;
    if (!Array.isArray(raw) || raw.length === 0) return CASE_STUDIES;

    const validSectors = new Set(['fintech', 'logistics', 'public', 'manufacturing']);
    const mapped: CaseStudyRecord[] = [];
    for (const base of CASE_STUDIES) {
      const ov = raw.find(
        (it: any) => it && (it.id === base.id || it.slug === base.slug)
      );
      if (!ov) {
        mapped.push(base);
        continue;
      }
      if (ov.isHidden === true) continue;
      mapped.push({
        ...base,
        title: String(ov.title || base.title),
        clientType: String(ov.clientType || base.clientType),
        sector: validSectors.has(ov.sector) ? ov.sector : base.sector,
        sectorLabel: String(ov.sectorLabel || base.sectorLabel),
        metricValue: String(ov.metricValue || base.metricValue),
        metricLabel: String(ov.metricLabel || base.metricLabel),
        challenge: String(ov.challenge || base.challenge),
        architecture: String(ov.architecture || ov.description || base.architecture),
        imageUrl: String(ov.imageUrl || ov.image || base.imageUrl)
      });
    }
    raw.forEach((ov: any, idx: number) => {
      if (!ov || ov.isHidden === true || (!ov.slug && !ov.title && !ov.id)) return;
      const slug = String(ov.slug || ov.id || `cs-custom-${idx + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      if (CASE_STUDIES.some(b => b.id === ov.id || b.slug === slug)) return;
      mapped.push({
        id: String(ov.id || slug),
        slug,
        sector: validSectors.has(ov.sector) ? ov.sector : 'fintech',
        sectorLabel: String(ov.sectorLabel || 'Korporasi'),
        clientType: String(ov.clientType || 'Perusahaan Klien'),
        year: String(ov.year || '2025'),
        duration: String(ov.duration || '6 Minggu'),
        title: String(ov.title || 'Studi Kasus Proyek'),
        imageUrl: String(ov.imageUrl || ov.image || './images/case-finance.jpg'),
        imageAlt: String(ov.imageAlt || ov.title || 'Dokumentasi proyek arsitektur sistem'),
        metricValue: String(ov.metricValue || 'Implementasi Terukur'),
        metricLabel: String(ov.metricLabel || 'Lingkungan Produksi'),
        challenge: String(ov.challenge || ov.description || 'Kebutuhan penataan arsitektur sistem perusahaan.'),
        objective: String(ov.objective || 'Meningkatkan keandalan operasional dan kemudahan audit.'),
        architecture: String(ov.architecture || ov.description || 'Pemisahan layanan modular dengan tata kelola akses jelas.'),
        phases: Array.isArray(ov.phases) ? ov.phases : ['Audit arsitektur awal dan rencana transisi bertahap.'],
        outcomes: Array.isArray(ov.outcomes) ? ov.outcomes : ['Peningkatan konsistensi data serta dokumentasi pemulihan.'],
        stack: Array.isArray(ov.stack) ? ov.stack : ['Cloud Infrastructure', 'PostgreSQL', 'OpenAPI']
      });
    });
    return mapped;
  });

  const leadership = computed<LeadershipProfile[]>(() => {
    const raw = teamComp.value?.content?.items;
    if (!Array.isArray(raw) || raw.length === 0) return LEADERSHIP_TEAM;
    return LEADERSHIP_TEAM.map(base => {
      const ov = raw.find((it: any) => it && it.id === base.id);
      if (!ov) return base;
      return {
        ...base,
        name: String(ov.name || base.name),
        role: String(ov.role || base.role),
        summary: String(ov.summary || ov.bio || base.summary),
        location: String(ov.location || base.location)
      };
    });
  });

  const insights = computed<InsightArticle[]>(() => {
    const raw = insightsComp.value?.content?.items;
    if (!Array.isArray(raw) || raw.length === 0) return ENTERPRISE_INSIGHTS;
    return ENTERPRISE_INSIGHTS.map(base => {
      const ov = raw.find((it: any) => it && it.slug === base.slug);
      if (!ov) return base;
      return {
        ...base,
        title: String(ov.title || base.title),
        subtitle: String(ov.subtitle || base.subtitle),
        summary: String(ov.summary || ov.excerpt || base.summary),
        publishedAt: String(ov.publishedAt || base.publishedAt)
      };
    });
  });

  const ctaContent = computed(() => {
    const c = ctaComp.value?.content || {};
    return {
      kicker: String(c.badge || 'TINJAUAN ARSITEKTUR EKSEKUTIF'),
      title: String(c.title || 'Diskusikan Kesiapan Sistem & Infrastruktur Tim Anda'),
      description: String(
        c.description ||
          'Sampaikan tantangan kapasitas, isolasi data, atau rencana modernisasi aplikasi warisan agar arsitek kami dapat menyiapkan agenda peninjauan awal yang terarah.'
      ),
      primaryLabel: String(c.ctaLabel || siteConfig.value.ctaLabel || 'Ajukan Konsultasi'),
      primaryUrl: String(c.ctaUrl || '/consultation/'),
      secondaryLabel: String(c.secondaryCtaLabel || 'Hubungi Kantor Kami'),
      secondaryUrl: String(c.secondaryCtaUrl || '/contact/')
    };
  });

  const contactInfo = computed(() => {
    const c = contactComp.value?.content || {};
    const f = footerComp.value?.content || {};
    const address = String(c.address || f.address || siteConfig.value.officeAddress || DEFAULT_CONFIG.officeAddress);
    const cityFromAddr = address.includes('Jakarta') ? 'Jakarta Selatan' : DEFAULT_ENTERPRISE_BUSINESS.city;
    return {
      title: String(c.title || 'Hubungi Tim Konsultasi & Rekayasa'),
      description: String(
        c.description ||
          'Tim kami melayani peninjauan arsitektur, penyusunan proposal ruang lingkup teknis, serta koordinasi NDA untuk proyek korporat.'
      ),
      email: String(c.email || f.email || siteConfig.value.contactEmail || DEFAULT_CONFIG.contactEmail),
      phone: String(c.phone || f.phone || siteConfig.value.contactPhone || DEFAULT_CONFIG.contactPhone),
      whatsappNumber: String(siteConfig.value.whatsappNumber || DEFAULT_CONFIG.whatsappNumber).replace(/[^0-9]/g, ''),
      address,
      city: cityFromAddr,
      operatingHours: String(siteConfig.value.operatingHours || DEFAULT_CONFIG.operatingHours)
    };
  });

  const footerInfo = computed(() => {
    const f = footerComp.value?.content || {};
    const name = String(f.brandName || brandName.value);
    const explicit = String(f.copyright || siteConfig.value.footerCopyright || '').trim();
    return {
      brandName: name,
      copyright: explicit || `${name}. Seluruh informasi profil dan layanan dapat disesuaikan pengelola situs.`
    };
  });

  function applyConfigToDom(cfg: EnterpriseSiteConfig) {
    const root = document.documentElement;
    if (cfg.accentColor && /^#[0-9a-fA-F]{3,8}$/.test(cfg.accentColor)) {
      root.style.setProperty('--accent', cfg.accentColor);
      const rgb = parseHexRgb(cfg.accentColor);
      if (rgb) {
        const lum = relativeLuminance(rgb);
        const btnContrast = contrastRatio(1, lum) >= 4.5 ? '#ffffff' : '#0f172a';
        root.style.setProperty('--accent-contrast', btnContrast);
        root.style.setProperty(
          '--accent-text-light',
          contrastRatio(lum, relativeLuminance([244, 246, 249])) >= 4.5 ? cfg.accentColor : '#1e40af'
        );
        root.style.setProperty('--accent-text-dark', liftColorForDarkBg(rgb));
      }
    }
    if (cfg.themeMode === 'dark' || cfg.themeMode === 'light') {
      root.setAttribute('data-theme', cfg.themeMode);
    }
    if (cfg.headingFont) {
      root.style.setProperty('--font-display', `'${cfg.headingFont}', -apple-system, BlinkMacSystemFont, sans-serif`);
    }
    if (cfg.bodyFont) {
      root.style.setProperty('--font-sans', `'${cfg.bodyFont}', -apple-system, BlinkMacSystemFont, sans-serif`);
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
    syncDocumentSeo();
  }

  function applyCmsDocumentState(doc: CmsDocumentData, device?: 'desktop' | 'tablet' | 'mobile') {
    cmsDocument.value = doc;
    if (device) activeEditorDevice.value = device;

    const patch: Partial<EnterpriseSiteConfig> = {};
    if (doc.siteName) patch.siteName = doc.siteName;
    if (doc.designTokens) {
      const dt = doc.designTokens;
      if (dt.accentColor) patch.accentColor = dt.accentColor;
      if (dt.themeMode === 'light' || dt.themeMode === 'dark') patch.themeMode = dt.themeMode;
      if (dt.headingFont) patch.headingFont = dt.headingFont;
      if (dt.bodyFont) patch.bodyFont = dt.bodyFont;
    }
    if (doc.globalSettings) {
      const gs = doc.globalSettings;
      if (gs.contactEmail) patch.contactEmail = String(gs.contactEmail);
      if (gs.contactPhone) patch.contactPhone = String(gs.contactPhone);
      if (gs.whatsappNumber) patch.whatsappNumber = String(gs.whatsappNumber);
      if (gs.officeAddress) patch.officeAddress = String(gs.officeAddress);
      if (gs.operatingHours) patch.operatingHours = String(gs.operatingHours);
      if (gs.utilityBannerText) patch.utilityBannerText = String(gs.utilityBannerText);
      if (gs.footerCopyright) patch.footerCopyright = String(gs.footerCopyright);
    }
    const nav = findComp(['ent_header', 'nav_main'], ['navbar', 'business-navbar']);
    if (nav?.content?.brandName) patch.siteName = String(nav.content.brandName);
    if (nav?.content?.brandMark) patch.brandMark = String(nav.content.brandMark);
    if (nav?.content?.logoUrl !== undefined) patch.logoUrl = String(nav.content.logoUrl || '');
    if (nav?.content?.ctaLabel) patch.ctaLabel = String(nav.content.ctaLabel);

    if (Object.keys(patch).length > 0) {
      applyConfig(patch);
    }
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
      // ignore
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
        // offline fallback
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
        const raw = data.payload as Partial<EnterpriseSiteConfig> & { brandName?: string };
        const norm: Partial<EnterpriseSiteConfig> = { ...raw };
        if (!norm.siteName && typeof raw.brandName === 'string' && raw.brandName.trim()) {
          norm.siteName = raw.brandName.trim();
        }
        applyConfig(norm);
      }
    });

    (window as any).__HEROCMS_ON_DOC_SYNC__ = (
      doc: CmsDocumentData,
      device?: 'desktop' | 'tablet' | 'mobile'
    ) => {
      applyCmsDocumentState(doc, device);
    };

    (window as any).__HEROCMS_SYNC_SEO__ = (pageTitle?: string, pageDesc?: string) => {
      syncDocumentSeo(pageTitle, pageDesc);
    };

    try {
      const mod = await import('../../editor/adapter');
      await mod.initUniversalCmsAdapter('enterprise', './');
    } catch {
      // standalone mode
    }
  }

  return {
    siteConfig,
    cmsDocument,
    activeEditorDevice,
    brandName,
    brandMark,
    isDarkTheme,
    navLinks,
    navCta,
    utilityBanner,
    heroContent,
    governancePillars,
    servicesHeader,
    services,
    industries,
    caseStudiesHeader,
    caseStudies,
    leadership,
    insights,
    ctaContent,
    contactInfo,
    footerInfo,
    isSectionVisible,
    applyConfig,
    applyCmsDocumentState,
    syncDocumentSeo,
    toggleTheme,
    initRuntimeBridge
  };
});
