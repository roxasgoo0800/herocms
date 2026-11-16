import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { TokoSiteConfig } from '../env';
import type { CmsComponentData, CmsDocumentData } from '../../editor/adapter';
import {
  STORE_CATEGORIES,
  STORE_PRODUCTS,
  type ProductItem,
  type StoreCategoryId,
  type StoreCategoryMeta
} from '../data/products';
import { DEFAULT_BUSINESS_INFO } from '../data/storefront';

const DEFAULT_CONFIG: TokoSiteConfig = {
  siteName: DEFAULT_BUSINESS_INFO.brandName,
  brandMark: DEFAULT_BUSINESS_INFO.brandMark,
  logoUrl: '',
  roleOrHeadline: DEFAULT_BUSINESS_INFO.tagline,
  bioIntro:
    'Koleksi tas kanvas waxed 16oz, busana linen tropis, perangkat meja kulit samak nabati, dan kopi panen tunggal dengan stok terukur per batch serta konfirmasi pesanan langsung via WhatsApp.',
  accentColor: '#b83b0a',
  themeMode: 'light',
  headingFont: 'Lora',
  bodyFont: 'Plus Jakarta Sans',
  whatsappNumber: DEFAULT_BUSINESS_INFO.whatsappNumber,
  storeCity: DEFAULT_BUSINESS_INFO.city,
  storeAddress: DEFAULT_BUSINESS_INFO.workshopAddress + ' ' + DEFAULT_BUSINESS_INFO.postalCode,
  storeEmail: DEFAULT_BUSINESS_INFO.email,
  operatingHours: DEFAULT_BUSINESS_INFO.operatingHours,
  announcementText: '',
  footerCopyright: '',
  pwa: {
    enabled: true,
    name: `${DEFAULT_BUSINESS_INFO.brandName} Toko Online`,
    shortName: 'Toko Online',
    description: 'Katalog produk kerajinan lokal, varian ukuran/warna, dan keranjang belanja.',
    themeColor: '#b83b0a',
    backgroundColor: '#faf7f2',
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
  { label: 'Beranda', url: '/' },
  { label: 'Katalog', url: '/catalog/' },
  { label: 'Kategori', url: '/category/' },
  { label: 'Tentang Kami', url: '/about/' },
  { label: 'Kontak', url: '/contact/' }
];

const STORAGE_THEME_KEY = 'toko_theme_mode';

function computeBrandMark(name?: string, explicitMark?: string): string {
  if (explicitMark && explicitMark.trim()) {
    return explicitMark.trim().slice(0, 3).toUpperCase();
  }
  const words = (name || 'KL').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (name || 'KL').slice(0, 2).toUpperCase();
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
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
  const darkSurfaceLum = relativeLuminance([30, 27, 24]);
  if (contrastRatio(relativeLuminance(rgb), darkSurfaceLum) >= 4.6) {
    return `#${rgb.map(n => n.toString(16).padStart(2, '0')).join('')}`;
  }
  const lifted = rgb.map(c => Math.round(c + (255 - c) * 0.42)) as [number, number, number];
  return `#${lifted.map(n => Math.min(255, n).toString(16).padStart(2, '0')).join('')}`;
}

function parseNumericPrice(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return Math.max(0, val);
  if (typeof val === 'string') {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits) {
      const parsed = Number(digits);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return fallback;
}

export const useStoreCmsStore = defineStore('toko-cms', () => {
  const siteConfig = ref<TokoSiteConfig>({ ...DEFAULT_CONFIG });
  const cmsDocument = ref<CmsDocumentData | null>(null);
  const activeEditorDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop');
  const initialized = ref(false);
  const currentPageTitle = ref<string>('Toko Online Resmi');
  const currentPageDescription = ref<string>('');

  const brandName = computed(() => siteConfig.value.siteName?.trim() || DEFAULT_BUSINESS_INFO.brandName);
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
  }

  function findComp(matchIds: string[], matchTypes: string[]): CmsComponentData | undefined {
    const pages = cmsDocument.value?.pages || [];
    for (const page of pages) {
      for (const comp of page.components || []) {
        if (matchIds.includes(comp.id)) {
          return comp;
        }
      }
    }
    for (const page of pages) {
      for (const comp of page.components || []) {
        if (matchTypes.includes(comp.type)) {
          return comp;
        }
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

  const announcementComponent = computed(() =>
    findComp(['store_announcement', 'announcement_main'], ['announcement'])
  );
  const navComponent = computed(() => findComp(['store_header', 'nav_main'], ['navbar', 'business-navbar']));
  const heroComponent = computed(() => findComp(['section_hero', 'hero_main'], ['hero']));
  const categoriesComponent = computed(() => findComp(['section_categories', 'categories_main'], ['product-categories']));
  const spotlightComponent = computed(() => findComp(['section_spotlight'], ['product-card']));
  const gridComponent = computed(() => findComp(['section_featured_products', 'catalog_grid', 'product_grid'], ['product-grid']));
  const promoComponent = computed(() => findComp(['section_promo_banner', 'section_craft_story', 'promo_main'], ['promo-banner']));
  const servicePillarsComponent = computed(() => findComp(['section_service_pillars'], ['service-pillars']));
  const contactComponent = computed(() => findComp(['section_contact', 'contact_main'], ['contact']));
  const footerComponent = computed(() => findComp(['store_footer', 'footer_main'], ['footer']));

  const businessSettings = computed(() => {
    const gs = cmsDocument.value?.globalSettings || {};
    const thresholdRaw = gs.freeShippingThreshold ?? siteConfig.value.freeShippingThreshold;
    const parsedThreshold = Number(thresholdRaw);
    const returnRaw = gs.returnWindowDays ?? siteConfig.value.returnWindowDays;
    const parsedReturn = Number(returnRaw);
    return {
      dispatchCutoff: String(
        gs.dispatchCutoff || siteConfig.value.dispatchCutoff || DEFAULT_BUSINESS_INFO.dispatchCutoff
      ),
      freeShippingThreshold:
        Number.isFinite(parsedThreshold) && parsedThreshold >= 0
          ? parsedThreshold
          : DEFAULT_BUSINESS_INFO.freeShippingThreshold,
      returnWindowDays:
        Number.isInteger(parsedReturn) && parsedReturn >= 1
          ? parsedReturn
          : DEFAULT_BUSINESS_INFO.returnWindowDays
    };
  });

  const announcementInfo = computed(() => {
    const a = announcementComponent.value?.content || {};
    const cityRaw = (siteConfig.value.storeCity || DEFAULT_CONFIG.storeCity || 'Bandung').split(',')[0].trim();
    const defaultAnnouncement = `Pengemasan hari yang sama untuk pesanan terkonfirmasi sebelum pukul ${businessSettings.value.dispatchCutoff} dari ${cityRaw}.`;
    return {
      text: String(
        a.announcementText ||
          a.text ||
          siteConfig.value.announcementText ||
          defaultAnnouncement
      ),
      linkLabel: String(a.linkLabel || 'Kebijakan Pengiriman'),
      linkUrl: String(a.linkUrl || '/shipping-policy/')
    };
  });

  const navLinks = computed<NavLinkItem[]>(() => {
    const links = navComponent.value?.content?.links;
    if (Array.isArray(links) && links.length > 0) {
      return links
        .filter((item: any) => item && (item.label || item.title))
        .map((item: any) => ({
          label: String(item.label || item.title),
          url: String(item.url || '/')
        }));
    }
    return DEFAULT_NAV_LINKS;
  });

  const navCta = computed(() => ({
    label: String(navComponent.value?.content?.ctaLabel || ''),
    url: String(navComponent.value?.content?.ctaUrl || '/catalog/')
  }));

  const heroContent = computed(() => {
    const c = heroComponent.value?.content || {};
    return {
      badge: String(c.badge || c.kicker || 'KATALOG KERAJINAN BANDUNG • BATCH TERUKUR'),
      title: String(c.title || c.headline || siteConfig.value.roleOrHeadline || DEFAULT_CONFIG.roleOrHeadline),
      description: String(c.description || c.bio || siteConfig.value.bioIntro || DEFAULT_CONFIG.bioIntro),
      primaryCtaLabel: String(c.primaryCtaLabel || c.ctaLabel || 'Jelajahi Katalog'),
      primaryCtaUrl: String(c.primaryCtaUrl || c.ctaUrl || '/catalog/'),
      secondaryCtaLabel: String(c.secondaryCtaLabel || 'Cerita Bengkel'),
      secondaryCtaUrl: String(c.secondaryCtaUrl || '/about/'),
      imageUrl: String(c.imageUrl || './images/hero-campaign.jpg'),
      imageAlt: String(
        c.imageAlt ||
          `Perlengkapan kerja harian tas kanvas waxed, alas meja kulit samak nabati, dan kemeja linen ${brandName.value}`
      ),
      captionLabel: String(c.captionLabel || 'SERI HARIAN CIHAPIT, BANDUNG'),
      captionLinkLabel: String(c.captionLinkLabel || 'Lihat Tas Kanvas 14 Inci'),
      captionLinkUrl: String(c.captionLinkUrl || '/product/tas-kanvas-harian/')
    };
  });

  const categoriesHeader = computed(() => {
    const c = categoriesComponent.value?.content || {};
    return {
      kicker: String(c.kicker || 'LINI PRODUK'),
      title: String(c.title || `Empat Kategori Utama ${brandName.value}`),
      subtitle: String(
        c.subtitle ||
          'Pilih lini produk untuk melihat spesifikasi material, varian tersedia, dan koleksi lengkap per kategori.'
      )
    };
  });

  const categories = computed<StoreCategoryMeta[]>(() => {
    const rawCats = categoriesComponent.value?.content?.categories;
    if (!Array.isArray(rawCats) || rawCats.length === 0) return STORE_CATEGORIES;

    return STORE_CATEGORIES.map((base, idx) => {
      const override = rawCats.find((c: any) => c?.id === base.id) || rawCats[idx];
      if (!override) return base;
      return {
        ...base,
        title: String(override.title || override.name || base.title),
        subtitle: String(override.subtitle || override.description || base.subtitle),
        imageUrl: String(override.imageUrl || base.imageUrl),
        imageAlt: String(override.imageAlt || base.imageAlt)
      };
    });
  });

  const validCategorySet = new Set<StoreCategoryId>(['tas', 'pakaian', 'kerja', 'kuliner']);

  const products = computed<ProductItem[]>(() => {
    const tenant = brandName.value;
    const rawProds = gridComponent.value?.content?.products || gridComponent.value?.content?.items;
    if (!Array.isArray(rawProds) || rawProds.length === 0) {
      return STORE_PRODUCTS.map(p => ({ ...p, brand: p.brand || tenant }));
    }

    const mapped: ProductItem[] = [];
    for (const base of STORE_PRODUCTS) {
      const ov = rawProds.find(
        (item: any) =>
          item &&
          (item.id === base.id ||
            (item.sku && item.sku === base.sku) ||
            (item.slug && item.slug === base.slug))
      );
      if (!ov) {
        mapped.push({ ...base, brand: base.brand || tenant });
        continue;
      }
      if (ov.isHidden === true) continue;

      const nextPrice = parseNumericPrice(ov.price, base.price);
      let nextOriginal = base.originalPrice;
      if (ov.originalPrice !== undefined) {
        const parsedOrig = parseNumericPrice(ov.originalPrice, 0);
        nextOriginal = parsedOrig > nextPrice ? parsedOrig : undefined;
      }
      const nextImgUrl = String(ov.imageUrl || ov.image || base.imageUrl);
      const nextGallery =
        Array.isArray(ov.gallery) && ov.gallery.length > 0
          ? ov.gallery
          : nextImgUrl !== base.imageUrl && base.gallery.length > 0
            ? [{ ...base.gallery[0], url: nextImgUrl }, ...base.gallery.slice(1)]
            : base.gallery;
      const nextCat = validCategorySet.has(ov.category) ? (ov.category as StoreCategoryId) : base.category;
      mapped.push({
        ...base,
        name: String(ov.name || ov.title || base.name),
        sku: String(ov.sku || base.sku),
        summary: String(ov.summary || ov.description || ov.desc || base.summary),
        details: String(ov.details || ov.summary || base.details),
        category: nextCat,
        categoryLabel: String(ov.categoryLabel || base.categoryLabel),
        badgeLabel: ov.badgeLabel !== undefined ? String(ov.badgeLabel) : base.badgeLabel,
        price: nextPrice,
        originalPrice: nextOriginal,
        imageUrl: nextImgUrl,
        imageAlt: String(ov.imageAlt || ov.name || base.imageAlt),
        gallery: nextGallery,
        craftStory: ov.craftStory ? String(ov.craftStory) : base.craftStory,
        readyToShip: typeof ov.readyToShip === 'boolean' ? ov.readyToShip : base.readyToShip,
        leadTimeNote: ov.leadTimeNote ? String(ov.leadTimeNote) : base.leadTimeNote,
        variants: Array.isArray(ov.variants) && ov.variants.length > 0 ? ov.variants : base.variants,
        brand: String(ov.brand || base.brand || tenant)
      });
    }

    // Support extra products added dynamically via CMS beyond the seeded catalog
    const existingKeys = new Set(STORE_PRODUCTS.flatMap(p => [p.id, p.sku, p.slug]));
    rawProds.forEach((ov: any, idx: number) => {
      if (
        !ov ||
        ov.isHidden === true ||
        (!ov.id && !ov.name && !ov.title) ||
        existingKeys.has(String(ov.id || '')) ||
        existingKeys.has(String(ov.sku || '')) ||
        existingKeys.has(String(ov.slug || ''))
      ) {
        return;
      }
      const price = parseNumericPrice(ov.price, 150000);
      const orig = parseNumericPrice(ov.originalPrice, 0);
      const img = String(ov.imageUrl || ov.image || './images/prod-tas-kanvas.jpg');
      const cat: StoreCategoryId = validCategorySet.has(ov.category) ? ov.category : 'kerja';
      const fallbackId = String(ov.id || `cms-prod-${idx + 1}`);
      mapped.push({
        id: fallbackId,
        slug: String(ov.slug || fallbackId).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        sku: String(ov.sku || `CMS-${idx + 1}`),
        name: String(ov.name || ov.title || 'Produk Baru'),
        category: cat,
        categoryLabel: String(ov.categoryLabel || 'Kurasi Toko'),
        badgeLabel: ov.badgeLabel ? String(ov.badgeLabel) : undefined,
        price,
        originalPrice: orig > price ? orig : undefined,
        readyToShip: typeof ov.readyToShip === 'boolean' ? ov.readyToShip : true,
        addedOrder: STORE_PRODUCTS.length + idx + 1,
        brand: String(ov.brand || tenant),
        variants:
          Array.isArray(ov.variants) && ov.variants.length > 0
            ? ov.variants
            : [
                {
                  id: 'standar',
                  label: 'Standar',
                  skuSuffix: 'STD',
                  stock: Math.max(0, Number(ov.stock ?? 5)),
                  imageUrl: img
                }
              ],
        summary: String(ov.summary || ov.description || 'Produk kurasi bengkel.'),
        details: String(ov.details || ov.summary || 'Produk kurasi bengkel.'),
        materialSpec: String(ov.materialSpec || 'Material kurasi studio'),
        dimensions: String(ov.dimensions || 'Sesuai spesifikasi seri'),
        careNote: String(ov.careNote || 'Simpan di tempat kering dan bersih.'),
        originWorkshop: String(ov.originWorkshop || `${tenant} Studio`),
        weightGrams: Number(ov.weightGrams) > 0 ? Number(ov.weightGrams) : 400,
        toneColor: '#9a3412',
        imageUrl: img,
        imageAlt: String(ov.imageAlt || ov.name || 'Produk kurasi'),
        gallery: [{ url: img, alt: String(ov.name || 'Produk kurasi'), caption: 'Tampak utama produk' }],
        searchKeywords: Array.isArray(ov.searchKeywords) ? ov.searchKeywords : []
      });
    });

    return mapped;
  });

  const spotlightContent = computed(() => {
    const c = spotlightComponent.value?.content || {};
    const urlSlugMatch =
      typeof c.productUrl === 'string'
        ? c.productUrl.match(/\/product\/([^/]+)/)?.[1]?.toLowerCase()
        : undefined;
    const baseProduct =
      products.value.find(
        p =>
          (c.productId && p.id === String(c.productId)) ||
          (urlSlugMatch && (p.slug.toLowerCase() === urlSlugMatch || p.id.toLowerCase() === urlSlugMatch))
      ) || products.value[0];
    if (!baseProduct) return null;

    const nextPrice = parseNumericPrice(c.price, baseProduct.price);
    let nextOriginal = baseProduct.originalPrice;
    if (c.originalPrice !== undefined) {
      const parsedOrig = parseNumericPrice(c.originalPrice, 0);
      nextOriginal = parsedOrig > nextPrice ? parsedOrig : undefined;
    }
    const nextImg = String(c.imageUrl || baseProduct.imageUrl);
    const nextGallery =
      nextImg !== baseProduct.imageUrl && baseProduct.gallery.length > 0
        ? [{ ...baseProduct.gallery[0], url: nextImg }, ...baseProduct.gallery.slice(1)]
        : baseProduct.gallery;

    return {
      product: {
        ...baseProduct,
        name: String(c.name || baseProduct.name),
        details: String(c.summary || baseProduct.details),
        price: nextPrice,
        originalPrice: nextOriginal,
        imageUrl: nextImg,
        gallery: nextGallery
      },
      kicker: String(c.kicker || `Sorotan Bengkel | ${baseProduct.sku}`),
      productUrl: String(c.productUrl || `/product/${baseProduct.slug}/`),
      ctaLabel: String(c.ctaLabel || 'Lihat Detail Lengkap')
    };
  });

  const featuredSectionHeader = computed(() => {
    const c = gridComponent.value?.content || {};
    return {
      kicker: String(c.kicker || 'PRODUK TERKURASI'),
      title: String(c.title || 'Pilihan Utama Minggu Ini'),
      subtitle: String(
        c.subtitle ||
          'Diproduksi dalam batch terukur menggunakan kanvas waxed 16oz, kulit samak nabati, linen pra-cuci, dan keramik batu.'
      )
    };
  });

  const catalogHeader = computed(() => {
    const c = gridComponent.value?.content || {};
    return {
      kicker: String(c.catalogKicker || 'Koleksi Lengkap'),
      title: String(c.catalogTitle || `Katalog Produk ${brandName.value}`),
      subtitle: String(
        c.catalogSubtitle ||
          `Telusuri seluruh perlengkapan harian ${brandName.value} berdasarkan kategori, batas harga, status pengiriman, serta ketersediaan varian.`
      )
    };
  });

  const catalogConfig = computed(() => {
    const c = gridComponent.value?.content || {};
    const parsedPageSize = Number(c.defaultPageSize);
    return {
      defaultPageSize: parsedPageSize === 9 || parsedPageSize === 12 ? parsedPageSize : 6,
      enableSearch: c.enableSearch !== false,
      enablePriceFilter: c.enablePriceFilter !== false,
      enableAvailabilityFilter: c.enableAvailabilityFilter !== false,
      enableVariantFilter: c.enableVariantFilter !== false,
      enableSort: c.enableSort !== false,
      enableWishlist: c.enableWishlist !== false
    };
  });

  const promoContent = computed(() => {
    const c = promoComponent.value?.content || {};
    const defaultHighlights = [
      {
        title: 'Kanvas Katun Waxed 16oz',
        detail: 'Menolak percikan hujan harian dan membentuk patina karakter pemakaian yang lebih lentur.'
      },
      {
        title: 'Kulit Samak Nabati 2,2mm',
        detail: 'Penyamakan nabati tanpa pelapis plastik sintetis, dengan tepian digosok lilin lebah.'
      },
      {
        title: 'Kemas & Tarif Ongkir Terukur',
        detail: 'Berat gram aktual per produk dihitung otomatis pada estimasi pengiriman ke seluruh Indonesia.'
      }
    ];
    const highlights = Array.isArray(c.highlights) && c.highlights.length > 0
      ? c.highlights
          .filter((h: any) => h && (h.title || h.label))
          .map((h: any) => ({
            title: String(h.title || h.label),
            detail: String(h.detail || h.description || '')
          }))
      : defaultHighlights;
    return {
      kicker: String(c.kicker || 'BENGKEL & STANDAR MATERIAL'),
      title: String(c.title || 'Dirancang untuk Pemakaian Harian Bertahun-Tahun'),
      description: String(
        c.description ||
          'Kami bekerja langsung dengan empat mitra pengrajin independen di Jawa Barat dan Aceh Tengah tanpa stok berlebih atau perantara.'
      ),
      ctaLabel: String(c.ctaLabel || 'Kenali Bengkel Kami'),
      ctaUrl: String(c.ctaUrl || '/about/'),
      imageUrl: String(c.imageUrl || './images/detail-alas-meja-roll.jpg'),
      captionLabel: String(c.captionLabel || 'PROSES PENGERJAAN MANUAL'),
      captionMeta: String(c.captionMeta || '4 Mitra Pengrajin Lokal'),
      highlights
    };
  });

  const servicePillarsVisible = computed(() => {
    const comp = servicePillarsComponent.value;
    if (!comp) return true;
    if (comp.isVisible === false) return false;
    const r = comp.responsive;
    if (!r) return true;
    if (activeEditorDevice.value === 'desktop' && r.hideOnDesktop) return false;
    if (activeEditorDevice.value === 'tablet' && r.hideOnTablet) return false;
    if (activeEditorDevice.value === 'mobile' && r.hideOnMobile) return false;
    return true;
  });

  const contactInfo = computed(() => {
    const c = contactComponent.value?.content || {};
    const f = footerComponent.value?.content || {};
    return {
      title: String(c.title || 'Konsultasi Produk & Pesanan Khusus'),
      description: String(
        c.description ||
          'Tim bengkel kami siap membantu konsultasi ukuran, ketersediaan batch warna, hingga pesanan suvenir korporasi dalam jumlah kecil.'
      ),
      address: String(c.address || f.address || siteConfig.value.storeAddress || DEFAULT_CONFIG.storeAddress),
      city: String(siteConfig.value.storeCity || DEFAULT_CONFIG.storeCity),
      email: String(c.email || f.email || siteConfig.value.storeEmail || DEFAULT_CONFIG.storeEmail),
      whatsappNumber: String(c.phone || f.phone || siteConfig.value.whatsappNumber || DEFAULT_CONFIG.whatsappNumber).replace(
        /[^0-9]/g,
        ''
      ),
      operatingHours: String(siteConfig.value.operatingHours || DEFAULT_CONFIG.operatingHours)
    };
  });

  const footerInfo = computed(() => {
    const f = footerComponent.value?.content || {};
    const tenant = brandName.value;
    const explicit = String(f.copyright || siteConfig.value.footerCopyright || '').trim();
    const defaultCopyright =
      tenant === DEFAULT_BUSINESS_INFO.brandName
        ? DEFAULT_BUSINESS_INFO.copyrightText
        : `${tenant}. Seluruh produk dikelola dan dikirim oleh toko resmi.`;
    return {
      brandName: String(f.brandName || tenant),
      copyright: explicit || defaultCopyright
    };
  });

  function applyConfigToDom(cfg: TokoSiteConfig) {
    const root = document.documentElement;
    if (cfg.accentColor && /^#[0-9a-fA-F]{3,8}$/.test(cfg.accentColor)) {
      root.style.setProperty('--accent', cfg.accentColor);
      const rgb = parseHexRgb(cfg.accentColor);
      if (rgb) {
        const lum = relativeLuminance(rgb);
        const btnContrast = contrastRatio(1, lum) >= 4.5 ? '#ffffff' : '#141210';
        root.style.setProperty('--accent-contrast', btnContrast);
        root.style.setProperty('--accent-text-light', contrastRatio(lum, relativeLuminance([250, 247, 242])) >= 4.5 ? cfg.accentColor : '#9a3412');
        root.style.setProperty('--accent-text-dark', liftColorForDarkBg(rgb));
      }
    }
    if (cfg.themeMode === 'dark' || cfg.themeMode === 'light') {
      root.setAttribute('data-theme', cfg.themeMode);
    }
    if (cfg.headingFont) {
      root.style.setProperty('--font-serif', `'${cfg.headingFont}', Georgia, 'Times New Roman', serif`);
    }
    if (cfg.bodyFont) {
      root.style.setProperty(
        '--font-sans',
        `'${cfg.bodyFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
      );
    }
    const themeColor = cfg.pwa?.themeColor || cfg.accentColor;
    if (themeColor) {
      const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (metaTheme) metaTheme.content = themeColor;
    }
  }

  function applyConfig(partial: Partial<TokoSiteConfig>) {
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

    const patch: Partial<TokoSiteConfig> = {};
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
      if (gs.whatsappNumber) patch.whatsappNumber = String(gs.whatsappNumber);
      if (gs.storeCity) patch.storeCity = String(gs.storeCity);
      if (gs.storeAddress) patch.storeAddress = String(gs.storeAddress);
      if (gs.storeEmail) patch.storeEmail = String(gs.storeEmail);
      if (gs.operatingHours) patch.operatingHours = String(gs.operatingHours);
      if (gs.announcementText) patch.announcementText = String(gs.announcementText);
      if (gs.dispatchCutoff) patch.dispatchCutoff = String(gs.dispatchCutoff);
      if (gs.freeShippingThreshold !== undefined) patch.freeShippingThreshold = Number(gs.freeShippingThreshold);
      if (gs.returnWindowDays !== undefined) patch.returnWindowDays = Number(gs.returnWindowDays);
      if (gs.footerCopyright) patch.footerCopyright = String(gs.footerCopyright);
    }
    const nav = findComp(['store_header', 'nav_main'], ['navbar', 'business-navbar']);
    if (nav?.content?.brandName) patch.siteName = String(nav.content.brandName);
    if (nav?.content?.brandMark) patch.brandMark = String(nav.content.brandMark);
    if (nav?.content?.logoUrl !== undefined) patch.logoUrl = String(nav.content.logoUrl || '');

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
      // ignore restricted storage frames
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
          const json = (await res.json()) as TokoSiteConfig;
          applyConfig(json);
        }
      } catch {
        // use baked default config offline
      }
    }

    const params = new URLSearchParams(window.location.search);
    const urlAccent = params.get('accent');
    const urlTheme = params.get('theme');
    const urlOverrides: Partial<TokoSiteConfig> = {};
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
        const raw = data.payload as Partial<TokoSiteConfig> & { brandName?: string };
        const normalized: Partial<TokoSiteConfig> = { ...raw };
        if (!normalized.siteName && typeof raw.brandName === 'string' && raw.brandName.trim()) {
          normalized.siteName = raw.brandName.trim();
        }
        applyConfig(normalized);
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
      await mod.initUniversalCmsAdapter('toko', './');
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
    businessSettings,
    announcementInfo,
    navLinks,
    navCta,
    heroContent,
    categoriesHeader,
    categories,
    spotlightContent,
    products,
    featuredSectionHeader,
    catalogHeader,
    catalogConfig,
    promoContent,
    servicePillarsVisible,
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
