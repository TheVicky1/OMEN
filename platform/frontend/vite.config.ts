import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Accommodates atomic WebRTC LiveKit client (637 kB raw / 170 kB gzip)
    // per Caution C to prevent circular dependency runtime regressions.
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            // React runtime (strictly co-located)
            if (
              normalized.includes('/node_modules/react/') ||
              normalized.includes('/node_modules/react-dom/') ||
              normalized.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            // LiveKit WebRTC engine & React components (kept co-located per Caution C)
            if (
              normalized.includes('/node_modules/@livekit/') ||
              normalized.includes('/node_modules/livekit-client/')
            ) {
              return 'vendor-livekit';
            }
            // Lucide UI Icons
            if (normalized.includes('/node_modules/lucide-react/')) {
              return 'vendor-ui';
            }
            // Schema validation & utilities
            if (normalized.includes('/node_modules/zod/')) {
              return 'vendor-validation';
            }
          }
        },
      },
    },
  },
});
