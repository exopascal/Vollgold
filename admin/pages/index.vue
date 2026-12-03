<!-- Admin · Übersicht: Kennzahlen, dann pro Bereich das Wichtigste – Seiten mit ihren To-dos, Medien nach Art des Problems, Bewertungen. -->
<script setup lang="ts">
import { effektivSeo, seoBefunde, medienBefunde, bewertungBefunde, schlimmster, kb, type Datei, type Status } from '../utils'

useHead({ title: 'Backend – Vollgold' })
const NuxtLink = resolveComponent('NuxtLink')
const { data: m } = await useFetch('/api/_admin/medien')
const { data: inhalt } = await useAsyncData('admin-dashboard', async () => {
  const [pages, journal, medien, bewertungen] = await Promise.all([queryCollection('pages').all(), queryCollection('journal').all(), queryCollection('medien').all(), queryCollection('bewertungen').all()])
  return { seiten: [...pages, ...journal] as any[], medien: medien as any[], bewertungen: bewertungen as any[] }
})

const seoRows = computed(() => {
  const s = (inhalt.value?.seiten || []).map(d => ({ d, s: effektivSeo(d) }))
  const t: Record<string, number> = {}, k: Record<string, number> = {}
  s.forEach(({ s }) => { if (s.title) t[s.title.toLowerCase()] = (t[s.title.toLowerCase()] || 0) + 1; if (s.keyword) k[s.keyword.toLowerCase()] = (k[s.keyword.toLowerCase()] || 0) + 1 })
  return s.map(({ d, s }) => {
    const b = seoBefunde(s, { title: t[s.title.toLowerCase()] > 1, keyword: !!s.keyword && k[s.keyword.toLowerCase()] > 1 }).sort((x, y) => (x.status === 'err' ? 0 : 1) - (y.status === 'err' ? 0 : 1))
    return { d, b, status: schlimmster(b) }
  }).sort((x, y) => rang(x.status) - rang(y.status) || y.b.length - x.b.length)
})
const medienRows = computed(() => (m.value?.dateien || []).filter((d: Datei) => d.art === 'bild').map((d: Datei) => {
  const b = medienBefunde(d, (inhalt.value?.medien || []).find(e => e.datei === d.pfad))
  return { d, b, status: schlimmster(b) }
}))
// Medien-Probleme nach Art gruppieren („Alt-Text fehlt: 3 Bilder“ statt 3 einzelner Zeilen)
const medienGruppen = computed(() => {
  const g = new Map<string, { status: Status, text: string, n: number }>()
  medienRows.value.forEach(r => r.b.forEach((x) => {
    const key = x.text.replace(/\s*\(.*?\)/g, '').replace(/ – .*/, '')
    const e = g.get(key) || { status: x.status, text: key, n: 0 }; e.n++; if (x.status === 'err') e.status = 'err'; g.set(key, e)
  }))
  return [...g.values()].sort((a, b) => rang(a.status) - rang(b.status) || b.n - a.n)
})
const bewRows = computed(() => (inhalt.value?.bewertungen || []).map(b => ({ b, live: !!b.link, status: schlimmster(bewertungBefunde(b)) })))
function rang(s: Status) { return s === 'err' ? 0 : s === 'warn' ? 1 : 2 }

const zahl = (rows: { b: { status: Status }[] }[], s: Status) => rows.reduce((a, r) => a + r.b.filter(x => x.status === s).length, 0)
const kacheln = computed(() => [
  { label: 'Seiten', wert: seoRows.value.length, sub: `${seoRows.value.filter(r => r.status === 'ok').length} ohne To-dos`, to: '/admin/seo' },
  { label: 'Bilder', wert: medienRows.value.length, sub: kb(medienRows.value.reduce((a, r) => a + r.d.bytes, 0)) + ' gesamt', to: '/admin/medien' },
  { label: 'Fehler', wert: zahl(seoRows.value, 'err') + zahl(medienRows.value, 'err') + (m.value?.fehlend?.length || 0), sub: 'fehlt oder kaputt', status: 'err' as Status },
  { label: 'Hinweise', wert: zahl(seoRows.value, 'warn') + zahl(medienRows.value, 'warn'), sub: 'verbessern', status: 'warn' as Status }
])
const farbe = { ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)' }
</script>

<template>
  <AdminShell titel="Übersicht" unter="Was auf der Website fehlt oder besser geht – nach Bereichen. Klick führt zur Stelle.">
    <!-- Kennzahlen -->
    <ul class="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
      <li v-for="k in kacheln" :key="k.label">
        <component :is="k.to ? NuxtLink : 'div'" :to="k.to" class="karte block p-4 text-ink no-underline" :class="k.to && 'hover:border-ink'">
          <span class="text-[.75rem] font-semibold text-muted">{{ k.label }}</span>
          <span class="mt-1 block text-[1.75rem] leading-none font-semibold" :style="k.status && k.wert ? { color: farbe[k.status] } : {}">{{ k.wert }}</span>
          <span class="mt-1 block text-muted">{{ k.sub }}</span>
        </component>
      </li>
    </ul>

    <div v-if="m?.fehlend?.length" class="karte mb-6 border-(--err)! p-4">
      <AdminAmpel status="err" :text="`${m.fehlend.length} Verweis(e) auf Dateien, die es nicht gibt`" />
      <NuxtLink to="/admin/medien" class="ml-6 text-ink">Zu den Medien →</NuxtLink>
    </div>

    <div class="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
      <!-- Seiten -->
      <section class="karte overflow-hidden">
        <header class="flex items-center justify-between border-b border-hairline px-4 py-3">
          <h2 class="text-[1rem]">Seiten & SEO</h2>
          <NuxtLink to="/admin/seo" class="text-[.8rem] text-muted">Alle →</NuxtLink>
        </header>
        <ul>
          <li v-for="r in seoRows" :key="r.d.path" class="border-b border-hairline last:border-b-0">
            <NuxtLink :to="{ path: '/admin/seo', query: { seite: r.d.path } }" class="grid gap-2 px-4 py-3 text-ink no-underline hover:bg-[#f7f6f4]">
              <span class="flex items-center justify-between gap-3">
                <span class="min-w-0"><b class="block truncate">{{ r.d.title }}</b><span class="font-mono text-[.7rem] text-muted">{{ r.d.path }}</span></span>
                <AdminAmpel pill :status="r.status" :text="r.status === 'ok' ? 'OK' : `${r.b.length} To-dos`" />
              </span>
              <span v-if="r.b.length" class="grid gap-1 text-[.8rem]">
                <AdminAmpel v-for="x in r.b.slice(0, 3)" :key="x.text" :status="x.status" :text="x.text" />
                <span v-if="r.b.length > 3" class="pl-6 text-muted">+ {{ r.b.length - 3 }} weitere</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <div class="grid gap-5">
        <!-- Version -->
        <AdminVersion />

        <!-- Medien -->
        <section class="karte overflow-hidden">
          <header class="flex items-center justify-between border-b border-hairline px-4 py-3">
            <h2 class="text-[1rem]">Medien</h2>
            <NuxtLink :to="{ path: '/admin/medien', query: { filter: 'probleme' } }" class="text-[.8rem] text-muted">Mit Hinweisen →</NuxtLink>
          </header>
          <p v-if="!medienGruppen.length" class="p-4"><AdminAmpel status="ok" text="Alle Bilder in Ordnung." /></p>
          <ul v-else class="grid gap-2 p-4">
            <li v-for="g in medienGruppen" :key="g.text" class="flex items-start justify-between gap-3">
              <AdminAmpel :status="g.status" :text="g.text" />
              <span class="shrink-0 font-semibold">{{ g.n }}×</span>
            </li>
          </ul>
        </section>

        <!-- Bewertungen -->
        <section class="karte overflow-hidden">
          <header class="flex items-center justify-between border-b border-hairline px-4 py-3">
            <h2 class="text-[1rem]">Bewertungen</h2>
            <NuxtLink to="/admin/bewertungen" class="text-[.8rem] text-muted">Alle →</NuxtLink>
          </header>
          <div class="grid gap-2 p-4">
            <AdminAmpel :status="bewRows.some(r => r.live) ? 'ok' : 'err'" :text="`${bewRows.filter(r => r.live).length} live · ${bewRows.filter(r => !r.live).length} nur lokal`" />
            <AdminAmpel v-if="bewRows.some(r => r.status === 'err')" status="err" :text="`${bewRows.filter(r => r.status === 'err').length} mit Fehlern (Link, Platzhalter, Auszug)`" />
          </div>
        </section>
      </div>
    </div>
  </AdminShell>
</template>
