import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm}'],
        // Increase limits for the ONNX models cached by transformers.js
        maximumFileSizeToCacheInBytes: 100000000
      },
      manifest: {
        name: 'UPLINE Offline Triage',
        short_name: 'UPLINE',
        description: 'Privacy-first offline emergency medical triage assistant',
        theme_color: '#0f172a',
        icons: [
          {
            src: '/vite.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: '/vite.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
  server: {
    port: 5173
  }
});
