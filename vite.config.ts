import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Turns the site into an installable PWA:
    //  - writes manifest.webmanifest (name, icons, "open full-screen")
    //  - generates a service worker (sw.js) that caches the app's files
    VitePWA({
      registerType: 'autoUpdate', // new deploys replace the old version automatically
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Expense Tracker',
        short_name: 'Expenses',
        description: 'Track monthly expenses, find your biggest costs and what you can cut.',
        start_url: '/',
        scope: '/',
        display: 'standalone', // no browser address bar
        orientation: 'portrait',
        background_color: '#f8fafc',
        theme_color: '#059669',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell so it opens without internet.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        // Any page URL (e.g. /transactions) falls back to index.html; React Router takes over.
        navigateFallback: '/index.html',
        // Supabase API calls are NOT cached: your data always comes fresh from the server.
      },
      devOptions: {
        enabled: false, // set true to test the service worker during `npm run dev`
      },
    }),
  ],
})
