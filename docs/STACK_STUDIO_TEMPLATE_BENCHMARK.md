# Stack Studio Template Quality Benchmark (`templates/toko/` Reference)

Dokumen ini menetapkan standar kualitas produksi bagi template website independen di Stack Studio (`templates/*`), berdasarkan implementasi terverifikasi pada [`templates/toko/`](../templates/toko).

**Prinsip Kemandirian Desain**: Standar ini mengatur **arsitektur teknis, aksesibilitas, integritas konten, kesiapan CMS/PWA, dan disiplin eksekusi**, bukan menyeragamkan identitas visual. Setiap template (mis. kuliner, portofolio, klinik, travel, atau ritel) wajib memilih palet, pasangan tipografi, irama section, serta kosakata produk yang autentik terhadap domainnya sendiri.

---

## 1. Design System (Native CSS & Token Semantik)

1. **Zero Framework CSS Eksternal**: Gunakan Native CSS modular (`src/styles/`) dengan Custom Properties di `:root` dan `[data-theme="dark"]` tanpa menumpuk utility class generik.
2. **Pemisahan Token Peran Warna**:
   - Canvas primer & sekunder (`--bg-canvas`, `--bg-cream`, `--bg-paper`) harus dipisah dari warna permukaan kartu dan elemen interaktif (`--bg-paper-2`, `--border-subtle`, `--border-strong`).
   - Pisahkan `--accent` (latar tombol dengan kontras teks `--accent-contrast`) dari `--accent-text` (teks/tautan di atas latar terang atau gelap) agar rasio kontras tetap >= 4.5:1 di kedua mode.
3. **Verifikasi Kontras Terukur**: Uji pasangan latar dan teks (termasuk border input `>= 3.0:1` dan badge status) untuk mode terang dan gelap sebelum build final.
4. **Adaptasi Aksen CMS Aman**: Ketika warna aksen diganti pengguna dari Stack Studio (`herocms:preview-config` / `designTokens`), hitung ulang `--accent-contrast`, `--accent-text-light`, dan `--accent-text-dark` secara matematis agar teks tetap terbaca.

## 2. Creative & Art Direction

1. **Identitas & Domain Spesifik**: Tetapkan nama brand, lokasi bengkel/kantor yang realistis, jenis produk atau layanan nyata, serta target pasar sebelum menulis markup.
2. **Tipografi Terarah**:
   - Padukan maksimal dua keluarga font (misalnya Serif editorial untuk `h1`/`h2` dan Sans geometris/humanist bersih untuk UI dan angka tabular).
   - Angka harga, SKU, ongkos kirim, dan tabel dimensi wajib memakai `font-variant-numeric: tabular-nums`.
3. **Komposisi Non-Seragam**:
   - Hindari pola hero simetris diikuti tiga kartu identik berulang kali.
   - Variasikan ritme halaman (split showcase asimetris dengan kartu produk sorotan, strip koleksi 4 kartu dengan jumlah SKU asli, spotlight produk dengan detail teknis dan aksi langsung, grid katalog filterable, pita cerita bengkel, dan pilar standar layanan).
4. **Kejujuran & Anti-Slop**:
   - Dilarang menampilkan testimoni fiktif, angka metrik tidak berdasar, label demo, emoji dekoratif pada chrome UI, maupun em dash (`—`) berlebihan pada copywriting.
   - Setiap klaim fungsional (misalnya checkout via WhatsApp vs payment gateway otomatis) harus mencerminkan perilaku aktual kode.

## 3. Asset & Content Standards

1. **CSP Strict Compliance (`'self'`)**: Stack Studio Preview (`/preview/templates/:slug/*`) menerapkan CSP ketat terhadap font, script, style, dan media eksternal. Seluruh font `.woff2` (misalnya melalui `@fontsource-variable/*`), favicon SVG, ikon PWA PNG (192x192, 512x512, maskable 512x512), serta foto produk wajib dibundel lokal di `public/` dan `src/`.
2. **Keunikan & Konsistensi Media**:
   - Setiap kartu produk dalam satu etalase harus memiliki thumbnail utama berbeda serta galeri detail multi-sudut yang terhubung ke varian (`variant.imageUrl`).
   - Pastikan seluruh atribut gambar di template Vue menggunakan jalur relatif terikat (`:src="'./images/...'`) agar aman di bawah `<base href="/preview/templates/toko/">` maupun `<base href="/">` tanpa gagal resolusi Vite static import.
3. **Data Terstruktur & Coherent**: Pisahkan dataset katalog (`src/data/products.ts`) dan data operasional toko (`src/data/storefront.ts`) dengan spesifikasi nyata: berat gram, dimensi, bahan, instruksi perawatan, SKU unik per varian, stok per varian, serta selisih harga bila ada.

## 4. Page Architecture (Multi-Halaman Komersial)

Template e-commerce komersial minimal menyediakan rute lengkap tanpa halaman buntu:
- **Etalase Utama**: `/` (Beranda), `/catalog/` (Katalog filter & urut lengkap), `/category/` & `/category/:slug/` (Indeks & detail kategori), `/search/` (Pencarian + riwayat lokal), `/product/:slug/` (Galeri lightbox, pilih varian/stok/kuantitas, tab spesifikasi/perawatan/pengiriman).
- **Transaksi & Konfirmasi**: `/cart/` (Edit kuantitas, ganti varian langsung, estimator ongkir berat aktual per zona), `/checkout/` (Validasi input ketat, opsi zona & pembayaran manual transparan), `/order-confirmation/` (Nomor referensi lokal, pesan WhatsApp pre-filled, salin rincian order).
- **Kredibilitas & Utilitas**: `/about/`, `/contact/` (Form konsultasi bervalidasi + tautan WhatsApp/email), `/shipping-policy/`, `/return-policy/`, `/offline/`, serta rute fallback `404`.
- **Routing Aman**: Gunakan `createWebHistory(detectRouterBase())` agar bekerja mulus baik di sub-path preview `/preview/templates/<slug>/` maupun di root domain kontainer terdeploy `/`.

## 5. Component Standards

1. **Ikonografi SVG Konsisten**: Bangun komponen ikon tunggal berbasis stroke/vector seragam (`StoreIcon.vue`) daripada mengandalkan teks simbol atau emoji.
2. **Komponen Interaktif Aksesibel**:
   - Laci keranjang mini (`MiniCartDrawer.vue`), modal pencarian cepat (`SearchModal.vue`), lightbox galeri, dan drawer navigasi mobile wajib dapat ditutup lewat tombol eksplisit, klik backdrop, dan tombol `Escape`.
   - Sediakan `ToastHost.vue` / umpan balik visual yang jelas setiap kali item ditambah, diperbarui, atau mencapai batas stok.
   - Sertakan navigasi `BreadcrumbsNav.vue` pada halaman internal dan empty state dengan CTA pemulihan yang jelas.

## 6. Universal Visual CMS Schema Patterns (`editor/`)

1. **Deklarasi Terpusat**:
   - `template.json` mendefinisikan `id`, `slug`, `version`, `pages`, dan `editableFields` yang terbaca oleh `scripts/build-templates.mjs` dan backend Go (`services/02-dashboard-cms/internal/templates/registry.go`).
   - `editor/manifest.json` dan `editor/pages/pages.json` memetakan komponen per halaman.
   - Setiap tipe komponen memiliki file `editor/components/<type>.schema.json` dengan `fields` eksplisit (`announcement`, `navbar`, `hero`, `product-categories`, `product-card`, `product-grid`, `promo-banner`, `contact`, `footer`).
2. **ID Stabil & Sinkronisasi Reaktif**:
   - Gunakan atribut `data-cms-id` yang stabil (`store_announcement`, `store_header`, `section_hero`, `section_categories`, `section_featured_products`, `section_craft_story`, `section_contact`, `store_footer`) pada node root section.
   - Jalur ganda: `storeCmsStore.ts` mendaftarkan listener `herocms:preview-config` dan callback `window.__HEROCMS_ON_DOC_SYNC__`, serta memuat `editor/adapter.ts` untuk `herocms:sync-document`, `herocms:select-component`, `herocms:set-device`, `herocms:set-interaction-mode`, dan `herocms:replay-animation`.
   - Perubahan visibilitas section (`isVisible`, `responsive.hideOnDesktop/Tablet/Mobile`), logo & brand, navigasi, konten hero, gambar, produk, deskripsi, harga, kategori, tipografi, warna, kontak, dan footer wajib langsung memperbarui state reaktif tanpa reload penuh, sekaligus bertahan saat `cms-document` tersimpan dan dimuat ulang.

## 7. PWA & Cache Isolation Configuration

1. **Build Config & Precache (`vite.config.ts`)**:
   - Gunakan `base: './'`, `cacheId` unik per template (contoh `herocms-toko-v3`), `cleanupOutdatedCaches: true`, `clientsClaim: true`, dan `globPatterns` yang mencakup `.js,.css,.html,.ico,.png,.jpg,.jpeg,.webp,.svg,.json,.woff2`.
   - Gunakan `navigateFallback: 'index.html'` dengan `navigateFallbackDenylist` mengecualikan `/api/`, `/auth/`, `/payment/`, `/healthz`, `/oauth/`, dan `/webhooks?/`.
2. **Isolasi Cache & Larangan Cache Transaksi**:
   - Jangan pernah menaruh endpoint checkout/order/auth/pembayaran ke `runtimeCaching`. Gunakan `NetworkFirst` hanya untuk `site-config.json` / `cms-document.json` dan `StaleWhileRevalidate` untuk gambar non-API.
3. **Preview & Visual Editor Isolation (`src/pwa/usePwa.ts`)**:
   - Jangan mendaftarkan Service Worker ketika aplikasi dimuat pada `?herocms_editor=1` atau path `/preview/templates/` agar pratinjau katalog & iframe Visual Editor selalu memuat bundel terbaru dan tidak terintersep oleh cache SW studio. Jika ditemukan SW `/preview/` lama, unregister secara otomatis.
4. **Resolusi `<base>` Dinamis Saat Tanpa Backend Injector**:
   - Script sinkron ringan di `<head>` pada `index.html` (tanpa literal tag base statis agar injektor HTML Go pada `templates.go` dan `registry.go` tetap bekerja) memastikan rute dalam offline (misalnya `/catalog/`) tanpa injeksi server tetap menambatkan aset `./assets/*` ke root `/`.

## 8. Responsive Standards

1. **Breakpoint Terukur**: Uji minimal pada tiga lebar standar: Desktop (`1440x900`), Tablet (`768x1024`), dan Mobile (`375x812`) dengan syarat `document.documentElement.scrollWidth <= window.innerWidth` di seluruh rute.
2. **Target Ketuk Mobile**: Seluruh tombol aksi primer, utilitas header (Menu, Keranjang, Pencarian, Tema), kontrol kuantitas, dan tombol varian wajib memiliki area ketuk nyaman (`min-height: 44px`).
3. **Kontrol Form & Grid Rapi**: Beri `max-width: 100%; min-width: 0` pada `.select-field` dan container flex/grid di `responsive.css` serta `flex-wrap: nowrap` dengan `overflow-x: auto` pada tab panel detail produk agar tidak terpotong di layar sempit.

## 9. Release QA Checklist (Wajib Lulus Sebelum Finalisasi)

1. `npm run type-check` -> `0` error TypeScript (`vue-tsc --noEmit`).
2. `npm run build` -> bundel produksi sukses + verifikasi jumlah entri precache Workbox.
3. `node scripts/build-templates.mjs` -> `templates/registry.json` terbarui tanpa error.
4. `cd services/02-dashboard-cms && go test -count=1 ./cmd/server/... ./internal/templates/...` -> seluruh tes preview & deployment packaging Go lolos (`PASS`).
5. **Real Browser Audit** (Desktop 1440, Tablet 768, Mobile 375, Terang & Gelap, Online & Offline):
   - Zero console error, zero uncaught exception, zero gambar rusak (`naturalWidth > 0` pada semua rute), dan font self-hosted terverifikasi termuat di `document.fonts`.
   - Seluruh alur e-commerce teruji: filter/cari/urut katalog, ganti varian & galeri/lightbox, tambah/ubah/hapus keranjang + persistensi reload + hitung ongkir, validasi & submit checkout -> konfirmasi order -> format WhatsApp, dan validasi form kontak.
   - Uji Jembatan Visual CMS (`?herocms_editor=1`): `0` Service Worker aktif, sinkronisasi 13 kategori konten + token, simulasi simpan -> reload -> pulihkan dokumen asal.
   - Uji PWA: `manifest.webmanifest` HTTP 200, Service Worker aktif di luar jalur preview, banner offline muncul, rute dalam `/catalog/` dan `/offline/` tetap merender seluruh produk saat kondisi jaringan offline.
6. Inspeksi visual screenshot nyata pada layar desktop, tablet, dan mobile untuk memastikan tidak ada tumpang tindih atau elemen terpotong.
