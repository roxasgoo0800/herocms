# Nusantara Cloud Systems — Enterprise Vue 3 + PWA Template

Proyek website korporat & layanan rekayasa independen dibangun dengan **Vue 3 (`<script setup lang="ts">`)**, **TypeScript**, **Vue Router 4**, **Pinia**, **Native CSS3**, dan **Progressive Web App (`vite-plugin-pwa` + Workbox)**.

## Menjalankan Secara Mandiri

```bash
cd templates/enterprise
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Rute Halaman
- `/` — Beranda
- `/about/` — Tentang Perusahaan
- `/services/` — Katalog Layanan dengan filter kategori
- `/service-detail/` — Spesifikasi Detail Layanan
- `/portfolio/` — Studi Kasus lintas sektor
- `/contact/` — Formulir Tinjauan Arsitektur
- `/offline/` — Halaman Informasi Mode Offline PWA

## Kemampuan PWA & Isolasi
- Web App Manifest independen (`manifest.webmanifest`) dengan ikon `192x192`, `512x512`, dan `maskable-512`.
- Service Worker Workbox terisolasi (`scope: '.'`, `cacheId: 'herocms-enterprise-v2'`) dengan `registerType: 'prompt'` sehingga tidak memaksa reload saat pengisian formulir dan tidak mengganggu aplikasi Stack Studio lain.
- Kompatibel dengan HeroCMS Universal Visual CMS (`editor/manifest.json`, `editor/adapter.ts`) serta kustomisasi Identitas PWA via Stack Studio.
