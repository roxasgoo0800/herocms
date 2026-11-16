import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: [],
      manifest: {
        id: '/',
        name: 'Akademi Sistem LMS & Kursus',
        short_name: 'AkademiSistem',
        description: 'Platform pelatihan rekayasa cloud, PostgreSQL RLS, dan keamanan aplikasi berbasis silabus modular.',
        theme_color: '#312e81',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        lang: 'id',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        cacheId: 'herocms-education-v2',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/healthz$/],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.endsWith('site-config.json') || url.pathname.endsWith('cms-document.json'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'herocms-education-runtime-config',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 10, maxAgeSeconds: 86400 }
            }
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'herocms-education-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 2592000 }
            }
          }
        ]
      }
    })
  ],
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 5185, host: '0.0.0.0' }
});
