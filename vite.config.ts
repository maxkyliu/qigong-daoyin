import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: '氣功導引 · 任督小周天',
        short_name: '氣功導引',
        description: '跟隨呼吸與動畫練習任督二脈小周天 · Follow the breath and animation to practise the Microcosmic Orbit',
        lang: 'zh-Hant-TW',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#14172c',
        theme_color: '#14172c',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg}'],
        // the 3D views (three.js) are cached the first time one is opened, not installed up front
        globIgnores: ['**/Body3D-*.js', '**/Arm3D-*.js', '**/Meridians3D-*.js', '**/Spine3D-*.js', '**/three3d-*.js'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/(Body3D|Arm3D|Meridians3D|Spine3D|three3d)-.*\.js$/,
            handler: 'CacheFirst',
            options: { cacheName: 'view-3d', expiration: { maxEntries: 8 } },
          },
        ],
      },
    }),
  ],
})
