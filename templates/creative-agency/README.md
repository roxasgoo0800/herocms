# Ruang Bentuk Atelier — Template Studio Desain Kreatif Vue 3 + PWA

Proyek website portofolio studio kreatif independen berbasis **Vue 3 + TypeScript (`<script setup lang="ts">`) + Vue Router + Pinia + Native CSS3 + `vite-plugin-pwa`** dengan galeri Swiss grid asimetris, filter disiplin karya, studi kasus proyek, dan validasi brief.

## Pengembangan Lokal

```bash
cd templates/creative-agency
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Kemampuan PWA & Batasan Offline
- **Offline Ready**: Arsip karya, studi detail proyek, dan halaman metodologi studio tersedia offline melalui Workbox (`cacheId: herocms-agency-v2`).
- **Online Required**: Pengiriman pesan email langsung atau integrasi endpoint server membutuhkan koneksi internet aktif.
