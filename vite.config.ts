import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom', 'react-router-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: ['motion/react', 'framer-motion', 'leaflet', 'lucide-react', 'react', 'react-dom', 'react-router-dom'],
    },
    build: {
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            const normId = id.replace(/\\/g, '/');
            if (
              /\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(normId) ||
              normId.includes('commonjsHelpers')
            ) {
              return 'vendor-react';
            }
            if (/\/src\/context\//.test(normId)) {
              return 'app-context';
            }
            if (/\/node_modules\/(recharts|d3-|victory-vendor)/.test(normId)) {
              return 'vendor-charts';
            }
            if (/\/node_modules\/leaflet\//.test(normId)) {
              return 'vendor-maps';
            }
            if (/\/node_modules\/(lucide-react|framer-motion|motion)\//.test(normId)) {
              return 'vendor-ui';
            }
          },
        },
      },
    },
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          ws: true,
        },
        '/uploads': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
        '/media': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
