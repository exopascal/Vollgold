// Lokales Admin-Backend (/admin): Übersicht über Medien, SEO & GEO und Google-Bewertungen. Nur bei `npm run dev` –
// in `nuxt generate`/`build` wird nichts davon eingehängt, die Live-Seite kennt /admin nicht.
// Liest live aus dem Projekt (content/, public/, app/) – keine zweite Datenhaltung. Bearbeitet wird in VS Code (Links „In VS Code öffnen“).
import { defineNuxtModule, createResolver, extendPages, addServerHandler, addComponentsDir } from '@nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'vollgold-admin' },
  setup(_, nuxt) {
    if (!nuxt.options.dev) return
    const { resolve } = createResolver(import.meta.url)
    const dir = resolve('../admin')

    // Projektpfad + Bildbreiten (für „welche Größen werden automatisch erzeugt“) an die Server-Routen geben
    nuxt.options.runtimeConfig.admin = {
      root: nuxt.options.rootDir,
      screens: (nuxt.options as any).image?.screens || {},
      formate: (nuxt.options as any).image?.format || []
    }

    addComponentsDir({ path: resolve(dir, 'components'), prefix: 'Admin' })
    extendPages((pages) => {
      pages.push(
        { name: 'admin', path: '/admin', file: resolve(dir, 'pages/index.vue') },
        { name: 'admin-medien', path: '/admin/medien', file: resolve(dir, 'pages/medien.vue') },
        { name: 'admin-seo', path: '/admin/seo', file: resolve(dir, 'pages/seo.vue') },
        { name: 'admin-bewertungen', path: '/admin/bewertungen', file: resolve(dir, 'pages/bewertungen.vue') }
      )
    })
    addServerHandler({ route: '/api/_admin/medien', method: 'get', handler: resolve(dir, 'server/medien.get.ts') })
    addServerHandler({ route: '/api/_admin/medien-eintrag', method: 'post', handler: resolve(dir, 'server/medien-eintrag.post.ts') })
    addServerHandler({ route: '/api/_admin/git', method: 'get', handler: resolve(dir, 'server/git.get.ts') })
  }
})
