import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  css: {
    postcss: {}
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'lucide-icons': ['lucide-vue-next'],
          'echarts': ['echarts']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8085',
        changeOrigin: true
      },
      '/preview': {
        target: 'http://127.0.0.1:8085',
        changeOrigin: true
      }
    }
  }
});
