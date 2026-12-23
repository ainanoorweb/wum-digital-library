/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

// GitHub Pages serves the project at /<repository>/. Override for a custom domain:
// BASE_PATH=/ npm run build
const base = process.env.BASE_PATH ?? '/wum-digital-library/';

export default defineConfig({
  base,
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'brand/*'],
      manifest: {
        name: 'WUM Digital Library',
        short_name: 'WUM Library',
        description: 'The digital library of The Women University Multan (preview)',
        theme_color: '#14162B',
        background_color: '#14162B',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'brand/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'brand/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell, pages and sample data are precached; heavy extras are cached on first use.
        globPatterns: ['index.html', '**/*.{js,css,svg}', '**/*latin-*.woff2'],
        globIgnores: ['**/Sky3D-*', '**/ZoomViewer-*', '**/PdfReader-*', '**/pdf*', '**/*latin-ext*'],
        navigateFallback: 'index.html',
        maximumFileSizeToCacheInBytes: 3_000_000,
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/assets/'),
            handler: 'CacheFirst',
            options: { cacheName: 'wum-assets', expiration: { maxEntries: 60 } },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
  },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
