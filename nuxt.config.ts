// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  future: {
    compatibilityVersion: 4
  },

  modules: ['@nuxt/content', '@nuxt/ui'],

  css: ['~/assets/css/main.css'],

  components: [
    { path: '~/components/sections', pathPrefix: false },
    { path: '~/components/ui', pathPrefix: false },
    { path: '~/components/content', pathPrefix: false }
  ],

  typescript: {
    strict: true
  },

  nitro: {
    preset: 'vercel'
  }
})
