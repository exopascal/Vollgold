// Vollgold – Nuxt 4. Statisch generierbar für Cloudflare Pages (`npm run generate` → .output/public).
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/tokens.css', '~/assets/css/ringreise.css'],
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
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&family=Manrope:wght@400;600&display=swap' },
        { rel: 'preload', href: '/hdri/studio.exr', as: 'fetch', crossorigin: '' }
      ]
    }
  },
  vite: { optimizeDeps: { include: ['three', 'gsap'] } }
})
