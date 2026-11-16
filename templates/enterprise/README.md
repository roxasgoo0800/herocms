# Nusantara Cloud Systems: Enterprise Vue 3 + PWA Template (`templates/enterprise`)

Template situs korporat B2B dan penasihat rekayasa sistem (**`tpl_corporate_multipage`**) dibangun dengan **Vue 3 (`<script setup lang="ts">`)**, **TypeScript**, **Vue Router 4**, **Pinia**, **Native CSS modular**, **Workbox PWA (`vite-plugin-pwa`)**, dan integrasi **Universal Visual CMS (`editor/`)**.

## Menjalankan & Membangun Template

```bash
cd templates/enterprise
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

Untuk menyinkronkan manifest & hasil build ke katalog Stack Studio:

```bash
node scripts/build-templates.mjs
```

## Rute & Arsitektur Halaman

- `/` — Beranda Korporat (Hero asimetris, 4 pilar tata kelola, ledger layanan, selektor sektor, studi kasus, jajaran pimpinan, wawasan teknis, CTA konsultasi)
- `/about/` — Profil Perusahaan, Prinsip Tata Kelola & Metodologi Pengiriman
- `/team/` (`/leadership/`) — Jajaran Pimpinan & Arsitek Utama dengan filter bidang praktik
- `/services/` — Katalog Layanan dengan pencarian, filter domain & tabel perbandingan model kerja sama
- `/services/:slug/` (`/service-detail/`) — Spesifikasi Detail Layanan, prasyarat, deliverables & unduhan ringkasan lingkup `.txt`
- `/industries/` (`/solutions/`) — Solusi & Kepatuhan Lintas Sektor Industri
- `/portfolio/` (`/case-studies/`) — Arsip Studi Kasus dengan pencarian & filter sektor
- `/case-studies/:slug/` — Studi Kasus Detail (konteks, tantangan, arsitektur, tahapan, dampak & stack)
- `/insights/` & `/insights/:slug/` — Wawasan & Catatan Arsitektur Teknis
- `/consultation/` — Formulir Pengajuan Tinjauan Arsitektur terstruktur beserta pratinjau brief & batas integrasi `src/services/inquirySubmission.ts`
- `/contact/` — Informasi Kantor Resmi, FAQ Klien & Formulir Pesan Cepat
- `/privacy-policy/` — Kebijakan Privasi & Tata Kelola Data
- `/offline/` & fallback `404`

## Kemampuan PWA & Universal Visual CMS

- **Tipografi Self-Hosted (CSP-Safe)**: `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/ibm-plex-sans`, dan `@fontsource-variable/jetbrains-mono` dibundel lokal tanpa bergantung CDN eksternal.
- **PWA Terisolasi**: `cacheId: 'herocms-enterprise-v3'`, ikon `192`, `512`, & `maskable-512`, `navigateFallbackDenylist` untuk `/api/`, `/auth/`, `/preview/`, `/admin/`, `/session/`, dan menonaktifkan Service Worker ketika berada pada preview/editor Stack Studio.
- **Visual CMS**: Sinkronisasi dua arah untuk konfigurasi global, gaya desain kontras aman, visibilitas seksi, serta data layanan, sektor, studi kasus, kepemimpinan, dan wawasan via `src/stores/cmsStore.ts` + `editor/adapter.ts`.
