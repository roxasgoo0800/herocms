# Katalis Cloud — Template SaaS & Cloud Platform Vue 3 + PWA

Proyek website SaaS independen berbasis **Vue 3 + TypeScript (`<script setup lang="ts">`) + Vue Router + Pinia + Native CSS3 + `vite-plugin-pwa`** dengan kalkulator kuota interaktif, tab dokumentasi REST API, FAQ accordion, dan form sandbox.

## Pengembangan Lokal

```bash
cd templates/saas-startup
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Kemampuan PWA & Batasan Offline
- **Offline Ready**: Halaman produk, kapabilitas runtime, kalkulator kuota, serta dokumentasi API tersedia offline melalui Workbox (`cacheId: herocms-saas-v2`).
- **Online Required**: Eksekusi provisioning API langsung dan webhook onboarding memerlukan internet aktif.
