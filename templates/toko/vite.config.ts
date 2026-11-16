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
        name: 'KaryaLoka Goods Toko Online',
        short_name: 'KaryaLoka',
        description: 'Koleksi tas kanvas waxed, busana linen tropis, perlengkapan kerja, dan seduhan Nusantara.',
        theme_color: '#b83b0a',
        background_color: '#faf7f2',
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
        cacheId: 'herocms-toko-v3',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/auth\//,
          /^\/payment\//,
          /^\/healthz$/,
          /^\/oauth\//,
          /^\/webhooks?\//,
          /^\/preview\//,
          /^\/admin\//,
          /^\/session\//
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,json,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.endsWith('site-config.json') || url.pathname.endsWith('cms-document.json'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'herocms-toko-runtime-config',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 10, maxAgeSeconds: 86400 }
            }
          },
          {
            urlPattern: ({ request, url }) =>
              request.destination === 'image' &&
              !url.pathname.startsWith('/api/') &&
              !url.pathname.startsWith('/payment/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'herocms-toko-images',
              expiration: { maxEntries: 80, maxAgeSeconds: 2592000 }
            }
          }
        ]
      }
    })
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia']
        }
      }
    }
  },
  server: {
    port: 5182,
    host: '0.0.0.0'
  }
});
