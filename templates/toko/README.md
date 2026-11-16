# KaryaLoka Goods: Stack Studio E-Commerce Template (`templates/toko`)

Template etalase toko online komersial untuk Stack Studio (`tpl_ecommerce_store`) dibangun dengan **Vue 3 (`<script setup lang="ts">`)**, **TypeScript**, **Pinia**, **Vue Router 4**, **Native CSS modular**, **Workbox PWA (`vite-plugin-pwa`)**, dan integrasi **Universal Visual CMS (`editor/`)**.

## Perintah Pengembangan & Build

```bash
cd templates/toko
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

Untuk menyinkronkan manifest template ke katalog Stack Studio:

```bash
node scripts/build-templates.mjs
```

## Arsitektur Utama

- **Rute Multi-Halaman**: `/` (Beranda), `/catalog/`, `/category/`, `/category/:slug/`, `/search/`, `/wishlist/`, `/product/:slug/`, `/cart/`, `/checkout/`, `/order-confirmation/`, `/about/`, `/contact/`, `/shipping-policy/`, `/return-policy/`, `/privacy-policy/`, `/terms/`, `/offline/`, dan fallback `404`.
- **Styling Native CSS**: `src/styles/` terpisah ke `reset.css`, `fonts.css`, `variables.css`, `typography.css`, `layout.css`, `components.css`, `pages.css`, `responsive.css`, dan `animations.css` dengan dukungan penuh tema Terang & Gelap yang terkalibrasi WCAG AA.
- **Asset Self-Hosted (CSP-Safe)**: Font `Lora` dan `Plus Jakarta Sans` dibundel lokal melalui `@fontsource-variable/*` serta seluruh aset visual berada di `public/images/` dan `public/icons/`.
- **Jembatan Visual CMS**: Kontrak `window.postMessage` (`herocms:preview-config`, `herocms:sync-document`, `herocms:select-component`, `herocms:set-device`, `herocms:set-interaction-mode`) dikelola oleh `src/stores/storeCmsStore.ts` dan `editor/adapter.ts` dengan ID komponen stabil (`data-cms-id`) dan skema pada `editor/components/*.schema.json`.
- **PWA & Perlindungan Preview**: `vite.config.ts` memakai `cacheId: 'herocms-toko-v3'`, membungkus bundle aplikasi dan aset lokal lewat Workbox precache, mengisolasi rute sensitif (`/api/`, `/auth/`, `/payment/`, `/webhooks/`, `/preview/`, `/admin/`, `/session/`) lewat `navigateFallbackDenylist`, serta menonaktifkan registrasi Service Worker ketika berjalan di jalur preview/editor Stack Studio.
- **Kejujuran Alur Order & Batas Backend**: Halaman Checkout memvalidasi formulir, menghitung ongkos kirim per zona & berat (dengan aturan gratis ongkir Jawa), memanggil batas integrasi `src/services/orderSubmission.ts` (`submitOrderDraft`), dan meneruskan ringkasan order ke WhatsApp serta instruksi pembayaran manual tanpa mengklaim pelunasan gateway otomatis.

## Dokumen Referensi Standar

Lihat standar acuan lintas template Stack Studio pada [`docs/STACK_STUDIO_TEMPLATE_BENCHMARK.md`](../../docs/STACK_STUDIO_TEMPLATE_BENCHMARK.md) dan arah kreatif spesifik merek pada [`DESIGN_DIRECTION.md`](./DESIGN_DIRECTION.md).
