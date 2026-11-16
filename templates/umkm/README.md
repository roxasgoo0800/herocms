# Kedai Sinar Pagi — Template Usaha Lokal & UMKM Vue 3 + PWA

Proyek website UMKM independen berbasis **Vue 3 + TypeScript (`<script setup lang="ts">`) + Vue Router + Pinia + Native CSS3 + `vite-plugin-pwa`** dengan katalog menu interaktif, cerita usaha, lokasi outlet, dan komposer pesanan WhatsApp.

## Pengembangan Lokal

```bash
cd templates/umkm
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Kemampuan PWA & Batasan Offline
- **Offline Ready**: Katalog menu, daftar paket acara, cerita usaha, alamat outlet, dan jam operasional dapat diakses offline melalui Workbox (`cacheId: herocms-umkm-v2`).
- **Online Required**: Pengiriman pesan order ke WhatsApp membutuhkan koneksi internet aktif.
