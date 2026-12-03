<!-- Admin · Seiten & SEO: links alle Seiten mit Status, rechts die gewählte Seite – was Google und KI-Suchen ausgeliefert bekommen.
     Auswahl steht in der URL (?seite=/pfad), damit die Übersicht direkt hierher verlinken kann. -->
<script setup lang="ts">
import { effektivSeo, seoBefunde, schlimmster } from '../utils'

useHead({ title: 'Seiten & SEO – Backend' })
const route = useRoute(), router = useRouter()
const { data: m } = await useFetch('/api/_admin/medien')
const { data: docs } = await useAsyncData('admin-seo', async () => {
  const [pages, journal] = await Promise.all([queryCollection('pages').all(), queryCollection('journal').order('date', 'DESC').all()])
  return [
    ...pages.map((d: any) => ({ d, typ: d.path === '/' ? 'Startseite' : 'Seite' })),
    ...journal.map((d: any) => ({ d, typ: 'Journal' }))
  ]
})
const DOMAIN = 'vollgold.de'

const zeilen = computed(() => {
  const rows = (docs.value || []).map(({ d, typ }) => ({
    url: d.path as string, typ, titel: d.title as string, s: effektivSeo(d),
    abs: `${m.value?.root}/content/${d.stem}.${d.extension}`
  }))
  // Seiten, deren SEO fest im Code steht
  rows.push({ url: '/styleguide', typ: 'Code', titel: 'Styleguide', s: effektivSeo({ title: 'Styleguide – Vollgold', seo: { noindex: true } }), abs: `${m.value?.root}/app/pages/styleguide.vue` })
  const zahl = (key: 'title' | 'keyword') => rows.reduce((acc, r) => { const v = r.s[key].toLowerCase(); if (v) acc[v] = (acc[v] || 0) + 1; return acc }, {} as Record<string, number>)
  const t = zahl('title'), k = zahl('keyword')
  return rows.map((r) => {
    const befunde = seoBefunde(r.s, { title: t[r.s.title.toLowerCase()] > 1, keyword: !!r.s.keyword && k[r.s.keyword.toLowerCase()] > 1 })
    return { ...r, befunde: [...befunde].sort((a, b) => (a.status === 'err' ? 0 : 1) - (b.status === 'err' ? 0 : 1)), status: schlimmster(befunde) }
  })
})

const suche = ref('')
const liste = computed(() => zeilen.value.filter(r => !suche.value || (r.titel + r.url + r.s.keyword).toLowerCase().includes(suche.value.toLowerCase())))
const gewaehlt = computed(() => zeilen.value.find(r => r.url === route.query.seite) || zeilen.value[0])
const waehlen = (url: string) => router.replace({ query: { ...route.query, seite: url } })

const kurz = (t: string, n: number) => t.length > n ? t.slice(0, n - 1).trimEnd() + ' …' : t
// Zeichenzähler als Balken: grün im Idealbereich, gelb zu kurz/lang, rot leer
function laenge(n: number, min: number, max: number) {
  const status = !n ? 'err' : n < min || n > max ? 'warn' : 'ok'
  return { n, status, pct: Math.min(100, n / (max * 1.2) * 100), min: min / (max * 1.2) * 100, max: max / (max * 1.2) * 100, text: `${n} Zeichen · ideal ${min}–${max}` }
}
const farbe = { ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)' } as const
</script>

<template>
  <AdminShell titel="Seiten & SEO" unter="Was Google und KI-Suchen von jeder Seite bekommen. Felder im seo-Block haben Vorrang, leere fallen auf Titel und Beschreibung der Seite zurück.">
    <div class="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
      <!-- Liste -->
      <div class="karte overflow-hidden lg:sticky lg:top-6">
        <div class="border-b border-hairline p-2">
          <input v-model="suche" type="search" placeholder="Seite oder Keyword suchen …" class="w-full rounded border border-hairline px-2.5 py-1.5">
        </div>
        <ul class="max-h-[calc(100dvh-12rem)] overflow-y-auto">
          <li v-for="r in liste" :key="r.url">
            <button
              type="button" class="grid w-full cursor-pointer gap-1 border-b border-hairline px-3 py-2.5 text-left last:border-b-0"
              :class="gewaehlt?.url === r.url ? 'bg-[#ebe8e4]' : 'hover:bg-[#f7f6f4]'" @click="waehlen(r.url)"
            >
              <span class="flex items-center justify-between gap-2">
                <b class="truncate">{{ r.titel }}</b>
                <AdminAmpel pill :status="r.status" :text="r.status === 'ok' ? 'OK' : `${r.befunde.length}`" />
              </span>
              <span class="flex gap-2 font-mono text-[.7rem] text-muted"><span class="truncate">{{ r.url }}</span><span class="ml-auto shrink-0">{{ r.typ }}</span></span>
            </button>
          </li>
        </ul>
      </div>

      <!-- Detail -->
      <section v-if="gewaehlt" class="grid gap-5">
        <div class="karte flex flex-wrap items-center justify-between gap-3 p-4">
          <div class="min-w-0">
            <h2 class="text-[1.15rem]">{{ gewaehlt.titel }}</h2>
            <p class="font-mono text-[.75rem] text-muted">{{ gewaehlt.url }} · {{ gewaehlt.typ }}<span v-if="gewaehlt.s.noindex"> · noindex</span></p>
          </div>
          <div class="flex gap-2">
            <NuxtLink :to="gewaehlt.url" target="_blank" class="rounded border border-hairline bg-white px-2 py-1 text-[.75rem] font-semibold text-ink no-underline hover:border-ink">Seite ansehen ↗</NuxtLink>
            <AdminVsc :abs="gewaehlt.abs" />
          </div>
        </div>

        <div class="grid gap-5 xl:grid-cols-[1fr_20rem]">
          <div class="grid content-start gap-5">
            <!-- To-dos -->
            <div class="karte p-4">
              <h3 class="mb-3 text-[.95rem]">To-dos <span class="font-normal text-muted">({{ gewaehlt.befunde.length }})</span></h3>
              <p v-if="!gewaehlt.befunde.length"><AdminAmpel status="ok" text="Alles erledigt." /></p>
              <ul v-else class="grid gap-2">
                <li v-for="b in gewaehlt.befunde" :key="b.text"><AdminAmpel :status="b.status" :text="b.text" /></li>
              </ul>
            </div>

            <!-- Google-Vorschau + Zähler -->
            <div class="karte grid gap-5 p-4">
              <div>
                <h3 class="mb-2 text-[.95rem]">So erscheint die Seite bei Google</h3>
                <div class="rounded border border-hairline p-4 font-[Arial,sans-serif]">
                  <p class="text-[.8rem] text-[#202124]">{{ DOMAIN }} <span class="text-[#4d5156]">› {{ gewaehlt.url.split('/').filter(Boolean).join(' › ') }}</span></p>
                  <p class="text-[1.25rem] leading-snug text-[#1a0dab]">{{ kurz(gewaehlt.s.title, 60) || '(kein Title)' }}</p>
                  <p class="text-[.875rem] leading-snug text-[#4d5156]">{{ kurz(gewaehlt.s.description, 158) || '(keine Description)' }}</p>
                </div>
              </div>
              <div v-for="feld in [
                { name: 'Title', wert: gewaehlt.s.title, quelle: gewaehlt.s.titleQuelle, l: laenge(gewaehlt.s.title.length, 30, 60) },
                { name: 'Description', wert: gewaehlt.s.description, quelle: gewaehlt.s.descriptionQuelle, l: laenge(gewaehlt.s.description.length, 120, 155) }
              ]" :key="feld.name" class="grid gap-1.5">
                <div class="flex items-baseline justify-between gap-2">
                  <b>{{ feld.name }}</b>
                  <span class="text-[.75rem] font-semibold" :style="{ color: farbe[feld.l.status as 'ok'] }">{{ feld.l.text }}</span>
                </div>
                <p class="rounded bg-[#f7f6f4] px-3 py-2">{{ feld.wert || '–' }}</p>
                <div class="relative h-1.5 rounded-full bg-[#ebe8e4]" aria-hidden="true">
                  <span class="absolute inset-y-0 rounded-full bg-[color-mix(in_srgb,var(--ok)_18%,transparent)]" :style="{ left: feld.l.min + '%', width: (feld.l.max - feld.l.min) + '%' }" />
                  <span class="absolute inset-y-0 left-0 rounded-full" :style="{ width: feld.l.pct + '%', background: farbe[feld.l.status as 'ok'] }" />
                </div>
                <span class="font-mono text-[.7rem] text-muted">aus {{ feld.quelle }}</span>
              </div>
            </div>

            <!-- GEO -->
            <div class="karte grid gap-3 p-4">
              <h3 class="text-[.95rem]">GEO · für KI-Antworten</h3>
              <div>
                <span class="text-[.75rem] font-semibold text-muted">Kernaussage</span>
                <p class="mt-1 rounded bg-[#f7f6f4] px-3 py-2">{{ gewaehlt.s.kernaussage || '–' }}</p>
              </div>
              <div>
                <span class="text-[.75rem] font-semibold text-muted">FAQ ({{ gewaehlt.s.faq.length }})</span>
                <dl v-if="gewaehlt.s.faq.length" class="mt-1 grid gap-2">
                  <div v-for="f in gewaehlt.s.faq" :key="f.frage" class="rounded bg-[#f7f6f4] px-3 py-2"><dt class="font-semibold">{{ f.frage }}</dt><dd class="text-muted">{{ f.antwort }}</dd></div>
                </dl>
                <p v-else class="mt-1 text-muted">–</p>
              </div>
            </div>
          </div>

          <!-- Seitenspalte: Keywords + Vorschaubild -->
          <div class="grid content-start gap-5">
            <div class="karte grid gap-3 p-4">
              <h3 class="text-[.95rem]">Keywords</h3>
              <div>
                <span class="text-[.75rem] font-semibold text-muted">Hauptkeyword</span>
                <p class="mt-1">{{ gewaehlt.s.keyword || '–' }}</p>
              </div>
              <div>
                <span class="text-[.75rem] font-semibold text-muted">Nebenkeywords</span>
                <p v-if="gewaehlt.s.nebenkeywords.length" class="mt-1 flex flex-wrap gap-1.5">
                  <span v-for="k in gewaehlt.s.nebenkeywords" :key="k" class="rounded-full bg-[#f0eeeb] px-2 py-0.5 text-[.75rem]">{{ k }}</span>
                </p>
                <p v-else class="mt-1 text-muted">–</p>
              </div>
            </div>
            <div class="karte grid gap-2 p-4">
              <h3 class="text-[.95rem]">Vorschaubild (Social)</h3>
              <img v-if="gewaehlt.s.bild" :src="gewaehlt.s.bild" alt="" class="aspect-[1.91/1] w-full rounded object-cover">
              <p v-else class="text-muted">–</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </AdminShell>
</template>
