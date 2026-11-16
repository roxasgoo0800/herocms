import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  ENTERPRISE_CASE_STUDIES,
  ENTERPRISE_CREDIBILITY_PILLARS,
  ENTERPRISE_ENGAGEMENT_STAGES,
  ENTERPRISE_INDUSTRIES,
  ENTERPRISE_INSIGHTS,
  ENTERPRISE_LEADERSHIP,
  ENTERPRISE_SERVICES,
  resolveEnterpriseAssetUrl,
  type CaseStudyItem,
  type CredibilityPillar,
  type EngagementStage,
  type EnterpriseIndustry,
  type EnterpriseService,
  type InsightArticle,
  type LeadershipProfile
} from '../data/enterprise-data';

export interface UtilityBarState {
  badgeText: string;
  announcementText: string;
  locationLabel: string;
  secondaryLinkLabel: string;
  secondaryLinkUrl: string;
}

export interface HeroContentState {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  heroImage: string;
  heroImageAlt: string;
  heroFocalPoint: string;
  captionTitle: string;
  captionMeta: string;
  scopeSummary: {
    label: string;
    value: string;
  }[];
}

export interface PositioningPreviewState {
  eyebrow: string;
  title: string;
  narrativeLead: string;
  narrativeBody: string;
  workshopImage: string;
  workshopImageAlt: string;
  workshopCaption: string;
  principles: {
    code: string;
    title: string;
    description: string;
  }[];
}

export interface AboutCompanyState {
  eyebrow: string;
  title: string;
  lead: string;
  narrativeParagraphs: string[];
  studioImage: string;
  studioImageAlt: string;
  operatingPrinciples: {
    code: string;
    title: string;
    description: string;
  }[];
  governanceCommitments: string[];
}

export interface ContactInfoState {
  title: string;
  description: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  secondaryOffice: string;
  operatingHours: string;
}

export interface CtaBandState {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
}

const THEME_STORAGE_KEY = 'herocms_enterprise_theme_v2';

export const useCmsStore = defineStore('enterprise-cms', () => {
  const brandName = ref('Nusantara Cloud Systems');
  const brandSublabel = ref('PRAKTIK ARSITEKTUR CLOUD & REKAYASA SISTEM');
  const brandTagline = ref(
    'Konsultasi arsitektur cloud, tata kelola data multi-tenant, keamanan sistem, dan modernisasi platform kritis untuk organisasi enterprise di Indonesia.'
  );
  const copyrightText = ref(
    '© 2026 PT Nusantara Cloud Systems. Hak cipta dilindungi undang-undang.'
  );

  const themeMode = ref<'light' | 'dark'>('light');

  const utilityBar = ref<UtilityBarState>({
    badgeText: 'TINJAUAN ARSITEKTUR 2026',
    announcementText: 'Praktik Konsultasi Rekayasa Sistem, Tata Kelola Data B2B & Keamanan Cloud',
    locationLabel: 'Jakarta • Surabaya',
    secondaryLinkLabel: 'Jajaran Pimpinan',
    secondaryLinkUrl: '/company/leadership'
  });

  const hero = ref<HeroContentState>({
    eyebrow: 'ARSITEKTUR SISTEM & TRANSFORMASI INFRASTRUKTUR',
    title: 'Fondasi Sistem yang Terukur untuk Operasi Bisnis Kritis.',
    subtitle:
      'Kami mendampingi pemimpin teknologi merancang arsitektur cloud multi-zona, menegakkan isolasi data tingkat baris (PostgreSQL RLS), dan memodernisasi sistem inti secara bertahap dengan serah terima operasional penuh.',
    primaryCtaLabel: 'Ajukan Tinjauan Arsitektur',
    primaryCtaUrl: '/consultation',
    secondaryCtaLabel: 'Eksplorasi Kapabilitas',
    secondaryCtaUrl: '/services',
    heroImage: resolveEnterpriseAssetUrl('images/hero-datacenter.jpg'),
    heroImageAlt: 'Atrium pusat kendali infrastruktur dan ruang kolaborasi rekayasa sistem Nusantara Cloud Systems',
    heroFocalPoint: 'center center',
    captionTitle: 'Cetak Biru Infrastruktur & Tata Kelola Sistem B2B',
    captionMeta: 'Pendampingan dari tahap audit topologi hingga serah terima runbook operasional.',
    scopeSummary: [
      { label: 'Disiplin Inti', value: 'Cloud, Data RLS, AppSec & Modernisasi ERP' },
      { label: 'Model Keterlibatan', value: 'Dipimpin Langsung oleh Arsitek Prinsipal' },
      { label: 'Serah Terima', value: '100% Repositori IaC, ADR & Runbook Klien' }
    ]
  });

  const credibilityPillars = ref<CredibilityPillar[]>([...ENTERPRISE_CREDIBILITY_PILLARS]);

  const positioningPreview = ref<PositioningPreviewState>({
    eyebrow: 'POSISI & PENDEKATAN KAMI',
    title: 'Mitra Rekayasa Arsitektur bagi Organisasi yang Tidak Bisa Mentoleransi Kegagalan Sistem.',
    narrativeLead:
      'Kami bukan agen alih daya pengembangan massal yang menyerahkan ribuan baris kode tanpa kejelasan pemeliharaan. Nusantara Cloud Systems bekerja sebagai mitra penasihat arsitektur dan rekayasa tingkat prinsipal.',
    narrativeBody:
      'Setiap penugasan berfokus pada kejelasan batas domain, ketahanan terhadap lonjakan beban, kepatuhan isolasi data, serta pembekalan tim internal Anda agar memegang kendali penuh atas infrastruktur pasca-implementasi.',
    workshopImage: resolveEnterpriseAssetUrl('images/about-studio.jpg'),
    workshopImageAlt: 'Dua arsitek prinsipal meninjau cetak biru topologi jaringan di ruang kerja',
    workshopCaption: 'Sesi pemetaan Architecture Decision Record (ADR) bersama pimpinan teknis klien.',
    principles: [
      {
        code: 'PRINSIP 01',
        title: 'Keputusan Berbasis Bukti',
        description: 'Setiap rekomendasi arsitektur dituangkan dalam dokumen ADR lengkap dengan analisis kompromi teknis.'
      },
      {
        code: 'PRINSIP 02',
        title: 'Keamanan Sejak Desain Awal',
        description: 'Isolasi multi-tenant, validasi gerbang API, dan kontainer non-root menjadi bagian bawaan skema sistem.'
      },
      {
        code: 'PRINSIP 03',
        title: 'Kemandirian Tim Internal',
        description: 'Keberhasilan kami diukur dari kemandirian insinyur Anda mengoperasikan sistem setelah serah terima.'
      }
    ]
  });

  const aboutCompany = ref<AboutCompanyState>({
    eyebrow: 'PROFIL PERUSAHAAN & METODOLOGI',
    title: 'Kejelasan Arsitektur untuk Sistem Berskala Korporasi',
    lead:
      'Nusantara Cloud Systems adalah praktik konsultasi arsitektur teknologi dan rekayasa sistem yang berfokus pada ketahanan infrastruktur, isolasi data B2B, keamanan aplikasi, serta modernisasi sistem warisan.',
    narrativeParagraphs: [
      'Banyak organisasi menghadapi titik kritis ketika pertumbuhan transaksi bisnis melampaui kapasitas arsitektur awal mereka. Perubahan fitur menjadi lambat, biaya infrastruktur membengkak tanpa visibilitas jelas, dan audit kepatuhan menuntut pembuktian isolasi data yang tegas.',
      'Kami tidak menjual klaim instan atau mengganti seluruh sistem Anda secara membabi buta. Tim arsitek prinsipal kami bekerja bersama insinyur internal Anda untuk memetakan risiko nyata, menyusun Architecture Decision Records (ADR), serta mengeksekusi perbaikan bertahap yang terukur.',
      'Pada akhir setiap program, seluruh repositori Infrastructure-as-Code, rangkaian pengujian keamanan otomatis, dan buku pedoman operasional (runbook) diserahkan sepenuhnya agar tim Anda mandiri tanpa penguncian vendor.'
    ],
    studioImage: resolveEnterpriseAssetUrl('images/about-studio.jpg'),
    studioImageAlt: 'Sesi tinjauan cetak biru arsitektur sistem di studio rekayasa Nusantara Cloud Systems',
    operatingPrinciples: [
      {
        code: 'PRINSIP 01',
        title: 'Arsitektur Berdasarkan Bukti, Bukan Tren Semata',
        description:
          'Kami memilih teknologi yang teruji, mudah dioperasikan oleh tim internal Anda, dan memiliki jejak pemeliharaan jangka panjang yang jelas.'
      },
      {
        code: 'PRINSIP 02',
        title: 'Keamanan & Isolasi Data Sejak Hari Pertama',
        description:
          'Kontrol akses tingkat baris (RLS), manajemen kredensial, dan pengujian keamanan otomatis dirancang menyatu dengan skema aplikasi.'
      },
      {
        code: 'PRINSIP 03',
        title: 'Transparansi Risiko & Serah Terima Penuh',
        description:
          'Setiap kompromi teknis (trade-off) didokumentasikan secara tertulis, dan kesuksesan kami diukur dari kemandirian tim Anda pasca-proyek.'
      }
    ],
    governanceCommitments: [
      'Dukungan penandatanganan Perjanjian Kerahasiaan (NDA) sebelum pertukaran dokumen topologi internal.',
      'Pemisahan lingkungan pengembangan dan pengujian yang tidak pernah menyentuh data pribadi nasabah produksi tanpa anonimisasi.',
      'Dokumentasi serah terima berbahasa Indonesia dan Inggris yang terstruktur untuk kebutuhan pemeriksaan tata kelola TI.'
    ]
  });

  const services = ref<EnterpriseService[]>([...ENTERPRISE_SERVICES]);
  const industries = ref<EnterpriseIndustry[]>([...ENTERPRISE_INDUSTRIES]);
  const caseStudies = ref<CaseStudyItem[]>([...ENTERPRISE_CASE_STUDIES]);
  const leadership = ref<LeadershipProfile[]>([...ENTERPRISE_LEADERSHIP]);
  const insights = ref<InsightArticle[]>([...ENTERPRISE_INSIGHTS]);
  const engagementStages = ref<EngagementStage[]>([...ENTERPRISE_ENGAGEMENT_STAGES]);

  const contactInfo = ref<ContactInfoState>({
    title: 'Diskusikan Tantangan Arsitektur & Infrastruktur Organisasi Anda',
    description:
      'Hubungi kantor praktik kami di Jakarta untuk menjadwalkan sesi penelusuran kebutuhan teknis, permintaan NDA, atau diskusi ruang lingkup modernisasi sistem.',
    email: 'advisory@nusantaracloud.co.id',
    phone: '+62 21 5098 7400',
    whatsappNumber: '628119007400',
    address: 'Menara Sudirman Lantai 18, Jl. Jend. Sudirman Kav. 60, Jakarta Selatan 12190',
    secondaryOffice: 'Pakuwon Center Lantai 11, Jl. Embong Malang No. 1-5, Surabaya 60261',
    operatingHours: 'Senin - Jumat, 08:30 - 17:30 WIB'
  });

  const ctaBand = ref<CtaBandState>({
    eyebrow: 'MULAI DISKUSI TEKNIS TERSTRUKTUR',
    title: 'Siap Menata Ulang Fondasi Cloud, Data, atau Sistem Inti Anda?',
    subtitle:
      'Ajukan sesi tinjauan arsitektur awal bersama Principal Architect kami untuk memetakan risiko sistem, opsi modernisasi bertahap, dan estimasi ruang lingkup program.',
    primaryLabel: 'Buka Formulir Pengajuan Konsultasi',
    primaryUrl: '/consultation',
    secondaryLabel: 'Hubungi Kantor Praktik',
    secondaryUrl: '/contact'
  });

  function applyThemeToDom(mode: 'light' | 'dark') {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', mode);
  }

  function initTheme() {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        themeMode.value = saved;
      }
    } catch {
      themeMode.value = 'light';
    }
    applyThemeToDom(themeMode.value);
  }

  function toggleTheme() {
    themeMode.value = themeMode.value === 'light' ? 'dark' : 'light';
    applyThemeToDom(themeMode.value);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode.value);
    } catch {
      // ignore storage quota errors
    }
  }

  function applyCmsDocument(doc: any) {
    if (!doc || typeof doc !== 'object') return;
    if (typeof doc.siteName === 'string' && doc.siteName.trim()) {
      brandName.value = doc.siteName.trim();
    }
    const gs = doc.globalSettings || {};
    if (typeof gs.brandName === 'string' && gs.brandName.trim()) {
      brandName.value = gs.brandName.trim();
    }
    if (typeof gs.tagline === 'string' && gs.tagline.trim()) {
      brandTagline.value = gs.tagline.trim();
    }
    if (typeof gs.contactEmail === 'string' && gs.contactEmail.trim()) {
      contactInfo.value.email = gs.contactEmail.trim();
    }
    if (typeof gs.contactPhone === 'string' && gs.contactPhone.trim()) {
      contactInfo.value.phone = gs.contactPhone.trim();
    }
    if (typeof gs.officeAddress === 'string' && gs.officeAddress.trim()) {
      contactInfo.value.address = gs.officeAddress.trim();
    }

    const pages = Array.isArray(doc.pages) ? doc.pages : [];
    for (const p of pages) {
      const comps = Array.isArray(p.components) ? p.components : [];
      for (const comp of comps) {
        const c = comp?.content || {};
        if (comp.id === 'section_utility_bar') {
          if (c.badgeText) utilityBar.value.badgeText = c.badgeText;
          if (c.announcementText) utilityBar.value.announcementText = c.announcementText;
          if (c.locationLabel) utilityBar.value.locationLabel = c.locationLabel;
        }
        if (comp.id === 'section_hero') {
          if (c.eyebrow) hero.value.eyebrow = c.eyebrow;
          if (c.title) hero.value.title = c.title;
          if (c.subtitle) hero.value.subtitle = c.subtitle;
          if (c.primaryButtonLabel) hero.value.primaryCtaLabel = c.primaryButtonLabel;
          if (c.primaryButtonUrl) hero.value.primaryCtaUrl = c.primaryButtonUrl;
          if (c.secondaryButtonLabel) hero.value.secondaryCtaLabel = c.secondaryButtonLabel;
          if (c.secondaryButtonUrl) hero.value.secondaryCtaUrl = c.secondaryButtonUrl;
          if (c.heroImage) hero.value.heroImage = resolveEnterpriseAssetUrl(c.heroImage);
          if (c.heroFocalPoint) hero.value.heroFocalPoint = c.heroFocalPoint;
        }
        if (comp.id === 'section_positioning') {
          if (c.eyebrow) positioningPreview.value.eyebrow = c.eyebrow;
          if (c.title) positioningPreview.value.title = c.title;
          if (c.narrativeLead) positioningPreview.value.narrativeLead = c.narrativeLead;
          if (c.narrativeBody) positioningPreview.value.narrativeBody = c.narrativeBody;
          if (c.workshopImage) {
            positioningPreview.value.workshopImage = resolveEnterpriseAssetUrl(c.workshopImage);
          }
        }
        if (comp.id === 'section_about') {
          if (c.eyebrow) aboutCompany.value.eyebrow = c.eyebrow;
          if (c.title) aboutCompany.value.title = c.title;
          if (c.lead) aboutCompany.value.lead = c.lead;
          if (c.studioImage) aboutCompany.value.studioImage = resolveEnterpriseAssetUrl(c.studioImage);
        }
        if (comp.id === 'section_contact') {
          if (c.title) contactInfo.value.title = c.title;
          if (c.description) contactInfo.value.description = c.description;
          if (c.email) contactInfo.value.email = c.email;
          if (c.phone) contactInfo.value.phone = c.phone;
          if (c.address) contactInfo.value.address = c.address;
        }
        if (comp.id === 'section_cta') {
          if (c.eyebrow) ctaBand.value.eyebrow = c.eyebrow;
          if (c.title) ctaBand.value.title = c.title;
          if (c.subtitle) ctaBand.value.subtitle = c.subtitle;
          if (c.primaryButtonLabel) ctaBand.value.primaryLabel = c.primaryButtonLabel;
          if (c.primaryButtonUrl) ctaBand.value.primaryUrl = c.primaryButtonUrl;
        }
        if (comp.id === 'section_footer') {
          if (c.copyright) copyrightText.value = c.copyright;
          if (c.tagline) brandTagline.value = c.tagline;
        }
      }
    }
  }

  async function initRuntimeBridge() {
    initTheme();
    if (typeof window === 'undefined') return;
    const win = window as any;
    if (win.__HEROCMS_CMS_DOCUMENT__) {
      applyCmsDocument(win.__HEROCMS_CMS_DOCUMENT__);
    }
    win.__HEROCMS_ON_DOC_SYNC__ = (doc: any) => {
      applyCmsDocument(doc);
    };
    window.addEventListener('message', event => {
      const data = event.data;
      if (data && typeof data === 'object') {
        if (data.type === 'HEROCMS_INIT_DOCUMENT' || data.type === 'HEROCMS_UPDATE_DOCUMENT') {
          applyCmsDocument(data.document || data.payload);
        }
      }
    });
    try {
      const cfgUrl = resolveEnterpriseAssetUrl('site-config.json');
      const res = await fetch(cfgUrl, { cache: 'no-store' });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const cfg = await res.json();
          if (cfg && typeof cfg === 'object') {
            if (cfg.cmsDocument) {
              applyCmsDocument(cfg.cmsDocument);
            } else {
              applyCmsDocument({ globalSettings: cfg, pages: cfg.pages || [] });
            }
          }
        }
      }
    } catch {
      // Offline or no site-config.json present; fallback to built-in seed data
    }
  }

  return {
    brandName,
    brandSublabel,
    brandTagline,
    copyrightText,
    themeMode,
    utilityBar,
    hero,
    credibilityPillars,
    positioningPreview,
    aboutCompany,
    services,
    industries,
    caseStudies,
    leadership,
    insights,
    engagementStages,
    contactInfo,
    ctaBand,
    initTheme,
    toggleTheme,
    applyCmsDocument,
    initRuntimeBridge
  };
});
