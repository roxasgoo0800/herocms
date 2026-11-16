import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

function resolveHistoryBase(): string {
  if (typeof window === 'undefined') return '/';
  const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
  return match ? match[0] : '/';
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomePage.vue'),
    meta: {
      title: 'Toko Online Resmi',
      description: 'Koleksi tas kanvas waxed, busana linen tropis, perlengkapan meja kulit nabati, dan kopi panen tunggal dari bengkel Bandung.'
    }
  },
  {
    path: '/catalog/',
    alias: '/catalog',
    name: 'catalog',
    component: () => import('../pages/CatalogPage.vue'),
    meta: {
      title: 'Katalog Produk',
      description: 'Telusuri seluruh produk kerajinan lokal dengan filter kategori, rentang harga, ketersediaan stok, dan pengurutan.'
    }
  },
  {
    path: '/category/:slug?/',
    alias: ['/category', '/category/:slug'],
    name: 'category',
    component: () => import('../pages/CategoryPage.vue'),
    meta: {
      title: 'Kategori Produk',
      description: 'Empat lini produk unggulan {brand}: Tas & Bawaan, Busana Linen Tropis, Meja Kerja & Jurnal, serta Seduhan & Pantry.'
    }
  },
  {
    path: '/search/',
    alias: '/search',
    name: 'search',
    component: () => import('../pages/SearchPage.vue'),
    meta: {
      title: 'Pencarian Produk',
      description: 'Cari produk berdasarkan nama, bahan, SKU, atau kata kunci di katalog {brand}.'
    }
  },
  {
    path: '/product/:slug?/',
    alias: ['/product', '/product/:slug'],
    name: 'product',
    component: () => import('../pages/ProductDetailPage.vue'),
    meta: {
      title: 'Detail Produk',
      description: 'Spesifikasi lengkap, galeri multi-foto, pilihan varian warna/ukuran, stok batch, dan panduan perawatan.'
    }
  },
  {
    path: '/cart/',
    alias: '/cart',
    name: 'cart',
    component: () => import('../pages/CartPage.vue'),
    meta: {
      title: 'Keranjang Belanja',
      description: 'Kelola produk, ubah varian atau kuantitas, estimasi berat kirim, dan ringkasan biaya sebelum checkout.'
    }
  },
  {
    path: '/checkout/',
    alias: '/checkout',
    name: 'checkout',
    component: () => import('../pages/CheckoutPage.vue'),
    meta: {
      title: 'Checkout & Pengiriman',
      description: 'Formulir pengiriman tervalidasi dengan tarif ongkos kirim berbasis berat dan konfirmasi pesanan via WhatsApp.'
    }
  },
  {
    path: '/order-confirmation/',
    alias: '/order-confirmation',
    name: 'order-confirmation',
    component: () => import('../pages/OrderConfirmationPage.vue'),
    meta: {
      title: 'Konfirmasi Pesanan',
      description: 'Nomor referensi order, rincian item, dan tautan pengiriman pesan konfirmasi ke admin toko.'
    }
  },
  {
    path: '/about/',
    alias: '/about',
    name: 'about',
    component: () => import('../pages/AboutPage.vue'),
    meta: {
      title: 'Tentang Bengkel',
      description: 'Kisah bengkel dan mitra pengrajin independen di balik koleksi {brand}.'
    }
  },
  {
    path: '/contact/',
    alias: '/contact',
    name: 'contact',
    component: () => import('../pages/ContactPage.vue'),
    meta: {
      title: 'Hubungi Kami',
      description: 'Alamat bengkel Bandung, jam operasional, kanal WhatsApp resmi, dan formulir konsultasi produk.'
    }
  },
  {
    path: '/shipping-policy/',
    alias: ['/shipping-policy', '/shipping', '/shipping/'],
    name: 'shipping-policy',
    component: () => import('../pages/ShippingPolicyPage.vue'),
    meta: {
      title: 'Kebijakan Pengiriman',
      description: 'Jadwal pengemasan hari sama, tarif zona Indonesia berbasis berat kilogram, dan syarat gratis ongkir Pulau Jawa.'
    }
  },
  {
    path: '/return-policy/',
    alias: ['/return-policy', '/returns', '/returns/'],
    name: 'return-policy',
    component: () => import('../pages/ReturnPolicyPage.vue'),
    meta: {
      title: 'Kebijakan Pengembalian',
      description: 'Garansi penukaran varian {returnDays} hari, syarat barang utuh, dan prosedur pengajuan klaim cacat produksi.'
    }
  },
  {
    path: '/wishlist/',
    alias: '/wishlist',
    name: 'wishlist',
    component: () => import('../pages/WishlistPage.vue'),
    meta: {
      title: 'Daftar Favorit',
      description: 'Daftar produk pilihan yang Anda simpan di perangkat untuk dibandingkan dan ditambahkan ke keranjang {brand}.'
    }
  },
  {
    path: '/privacy-policy/',
    alias: ['/privacy-policy', '/privacy', '/privacy/'],
    name: 'privacy-policy',
    component: () => import('../pages/PrivacyPolicyPage.vue'),
    meta: {
      title: 'Kebijakan Privasi',
      description: 'Penjelasan transparan mengenai penyimpanan lokal keranjang, wishlist, dan pemrosesan data konfirmasi pesanan {brand}.'
    }
  },
  {
    path: '/terms/',
    alias: ['/terms', '/terms-conditions', '/terms-conditions/', '/terms-and-conditions', '/terms-and-conditions/'],
    name: 'terms',
    component: () => import('../pages/TermsPage.vue'),
    meta: {
      title: 'Syarat & Ketentuan',
      description: 'Ketentuan pemesanan batch, verifikasi pembayaran manual, pengiriman berbasis berat, dan penukaran varian di {brand}.'
    }
  },
  {
    path: '/offline/',
    alias: ['/offline', '/offline.html'],
    name: 'offline',
    component: () => import('../pages/OfflinePage.vue'),
    meta: {
      title: 'Mode Offline PWA',
      description: 'Informasi ketersediaan katalog produk lokal saat perangkat tidak terhubung ke internet.'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../pages/NotFoundPage.vue'),
    meta: {
      title: 'Halaman Tidak Ditemukan',
      description: 'Rute toko tidak ditemukan.'
    }
  }
];

const router = createRouter({
  history: createWebHistory(resolveHistoryBase()),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  }
});

router.afterEach(to => {
  const brand = window.__HEROCMS_SITE_CONFIG__?.siteName || 'KaryaLoka Goods';
  const pageTitle = (to.meta?.title as string) || 'Toko Online';
  const descTemplate = (to.meta?.description as string) || '';
  const desc = descTemplate.replace(/\{brand\}/g, brand).replace(/\{returnDays\}/g, '7');
  document.title = `${pageTitle} | ${brand}`;

  const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (metaDesc && desc) metaDesc.content = desc;

  const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = `${pageTitle} | ${brand}`;
  const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
  if (ogDesc && desc) ogDesc.content = desc;

  const syncSeo = (window as any).__HEROCMS_SYNC_SEO__;
  if (typeof syncSeo === 'function') {
    syncSeo(pageTitle, descTemplate.replace(/\{returnDays\}/g, '7'));
  }

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    const base = resolveHistoryBase().replace(/\/$/, '');
    canonical.href = `${window.location.origin}${base}${to.fullPath}`;
  }

  const refreshHook = (window as any).__HEROCMS_REFRESH_ROUTE_TAGS__;
  if (typeof refreshHook === 'function') {
    window.setTimeout(() => refreshHook(), 40);
  }
});

export default router;
