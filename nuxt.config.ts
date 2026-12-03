import tailwindcss from '@tailwindcss/vite'

// Vollgold – Nuxt 4. Statisch generierbar für Cloudflare Pages (`npm run generate` → .output/public).
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  // ./modules/admin: lokales Backend unter /admin – nur bei npm run dev, nicht im Build
  modules: ['@nuxt/content', '@nuxt/image', 'nuxt-studio', './modules/admin'],
  // Bilder: beim `generate` als AVIF/WebP in mehreren Breiten vorgerechnet (IPX)
  image: { quality: 72, format: ['avif', 'webp'], screens: { xs: 480, sm: 640, md: 960, lg: 1440, xl: 1920, xxl: 2560 } },
  // Nuxt Studio: lokal (npm run dev) sofort nutzbar; Veröffentlichen aus der Live-Seite braucht SSR + OAuth (s. README)
  studio: {
    route: '/_studio',
    repository: { provider: 'github', owner: 'exopascal', repo: 'Vollgold', branch: 'main' }
  },
  // Schriften lokal (Fontsource) – keine Verbindung zu Google beim Seitenaufruf, daher ohne Einwilligung zulässig
  css: [
    '@fontsource/manrope/400.css', '@fontsource/manrope/600.css',
    '@fontsource/instrument-serif/400.css', '@fontsource/instrument-serif/400-italic.css',
    '@fontsource/caveat/500.css', '@fontsource/jetbrains-mono/500.css',
    '~/assets/css/main.css', '~/assets/css/klaro.css'
  ],
  // Seitenübergang „Ring-Dreh“ über die View Transitions API (components/RingUebergang.client.vue); ohne Browser-Unterstützung greift der Vue-Rückfall.
  // Nuxt 4.7 lädt das Router-Plugin nur über experimental.viewTransition – app.viewTransition allein reicht nicht.
  experimental: { viewTransition: true },
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
      title: 'Vollgold – Goldschmiede seit 1955 in Burgdorf & Burgwedel',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Eheringe, Verlobungsringe und Unikate – handgefertigt in Burgdorf & Burgwedel bei Hannover. Familienbetrieb seit 1955.' },
        { name: 'theme-color', content: '#f7f4f0' }
      ],
      link: [
        { rel: 'preload', href: '/hdri/studio.exr', as: 'fetch', crossorigin: '' }
      ]
    }
  },
  // Matomo (Statistik): selbst gehostet, lädt erst nach Einwilligung (plugins/matomo.client.ts)
  runtimeConfig: { public: { matomo: { url: 'https://statistik.trainhybrid.de/', siteId: '1' } } },
  // Immer statisch bauen: Cloudflare Workers Builds würde sonst automatisch das Worker-Preset wählen –
  // dann wird nichts vorgerendert und Nuxt Content sucht zur Laufzeit eine D1-Datenbank (Folge: alle Inhalte leer).
  // Ausgeliefert wird .output/public über wrangler.jsonc (nur statische Assets).
  nitro: { preset: 'static' },
  vite: { plugins: [tailwindcss()], optimizeDeps: { include: ['three', 'gsap'] } }
})
