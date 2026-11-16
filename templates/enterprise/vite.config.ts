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
        name: 'Nusantara Cloud Systems Enterprise',
        short_name: 'NusantaraCloud',
        description: 'Mitra rekayasa infrastruktur cloud, tata kelola basis data, dan modernisasi sistem korporat.',
        theme_color: '#1d4ed8',
        background_color: '#f4f6f9',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        lang: 'id',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        cacheId: 'herocms-enterprise-v3',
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
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,webp,json,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.endsWith('site-config.json') || url.pathname.endsWith('cms-document.json'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'herocms-enterprise-runtime-config',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 86400
              }
            }
          },
          {
            urlPattern: ({ request, url }) =>
              request.destination === 'image' && !url.pathname.startsWith('/api/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'herocms-enterprise-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 2592000
              }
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
    port: 5181,
    host: '0.0.0.0'
  }
});
