# Akademi Sistem — Template Edukasi & LMS Vue 3 + PWA

Proyek website LMS independen berbasis **Vue 3 + TypeScript (`<script setup lang="ts">`) + Vue Router + Pinia + Native CSS3 + `vite-plugin-pwa`** dengan katalog kursus terfilter, ruang belajar interaktif, catatan belajar lokal (`localStorage`), dan dasbor progres siswa.

## Pengembangan Lokal

```bash
cd templates/education
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Kemampuan PWA & Batasan Offline
- **Offline Ready**: Katalog kelas, daftar silabus, intisari modul teks, catatan pribadi lokal, dan dasbor progres tersedia saat offline melalui Workbox (`cacheId: herocms-education-v2`).
- **Online Required**: Sinkronisasi sertifikat antar perangkat dan pembaruan materi baru membutuhkan koneksi internet.
