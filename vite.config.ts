/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // 'auto' (default) sees src/pwa.ts's virtual:pwa-register import and doesn't inject its own script.
      // Leave it: in this plugin version it's also what turns on skipWaiting + clientsClaim.
      includeAssets: ['favicon-64.png', 'apple-touch-icon.png', 'face-hud.png'],
      manifest: {
        name: 'cals — calorie tracker',
        short_name: 'cals',
        description: 'Log food by pasting nutrition JSON from Gemini.',
        theme_color: '#e0243a',
        background_color: '#07080b',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // face.png is only the icon source; don't precache it.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/face.png'],
        // Firestore/auth traffic must never be served from the SW cache.
        navigateFallbackDenylist: [/^\/__\//],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
})
