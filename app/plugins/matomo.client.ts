// Matomo (Statistik, selbst gehostet auf statistik.trainhybrid.de) – lädt erst nach Einwilligung in Klaro (Dienst „matomo“).
// Zählt jeden Seitenwechsel einzeln, da Nuxt die Seite nicht neu lädt. In `npm run dev` aus, damit lokale Aufrufe die Zahlen nicht verfälschen.
// Läuft nach plugins/klaro.client.ts (alphabetisch), dessen Einwilligungsstand hier gelesen wird.
export default defineNuxtPlugin((nuxtApp) => {
  const { url, siteId } = useRuntimeConfig().public.matomo as { url: string, siteId: string }
  if (import.meta.dev || !url || !siteId) return

  const w = window as any
  const paq: unknown[][] = (w._paq = w._paq || [])
  const consent = useState<Record<string, boolean>>('consent', () => ({}))
  const erlaubt = () => !!consent.value.matomo
  let geladen = false
  let letzteUrl = ''

  function seiteZaehlen() {
    if (!erlaubt()) return
    const jetzt = location.href
    if (jetzt === letzteUrl) return
    if (letzteUrl) paq.push(['setReferrerUrl', letzteUrl])
    paq.push(['setCustomUrl', jetzt], ['setDocumentTitle', document.title], ['trackPageView'], ['enableLinkTracking'])
    letzteUrl = jetzt
  }

  function laden() {
    if (geladen) return
    geladen = true
    const u = url.endsWith('/') ? url : url + '/'
    paq.push(['setTrackerUrl', u + 'matomo.php'], ['setSiteId', siteId])
    const s = document.createElement('script')
    s.async = true
    s.src = u + 'matomo.js'
    document.head.appendChild(s)
  }

  // Einwilligung erteilt (beim Laden oder später im Banner) → laden und aktuelle Seite zählen.
  // Widerruf: es wird nichts mehr gezählt; die _pk_-Cookies löscht Klaro (siehe klaroConfig).
  watch(() => consent.value.matomo, (ja) => { if (ja) { laden(); seiteZaehlen() } }, { immediate: true })

  // Seitenwechsel: nach dem Rendern zählen, dann ist auch der neue <title> gesetzt
  nuxtApp.hook('page:finish', () => { setTimeout(seiteZaehlen, 0) })
})
