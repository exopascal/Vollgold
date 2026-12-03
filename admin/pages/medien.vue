<!-- Admin · Medien: alle Dateien aus public/ als Kacheln (Bilder und Videos mit Vorschau), Filter, Suche.
     Klick öffnet die Details rechts: Maße, erzeugte Größen, Medienbibliothek (content/medien/*.yml) und wo die Datei verwendet wird. -->
<script setup lang="ts">
import { kb, medienBefunde, schlimmster, varianten, type Datei } from '../utils'

useHead({ title: 'Medien – Backend' })
const route = useRoute()
const { data, refresh } = await useFetch('/api/_admin/medien')
const { data: eintraege, refresh: refreshE } = await useAsyncData('admin-medien-eintraege', () => queryCollection('medien').all())

const istVideo = (d: { format: string }) => ['MP4', 'WEBM'].includes(d.format)
const eintragZu = (pfad: string) => (eintraege.value || []).find((e: any) => e.datei === pfad) as any
const liste = computed(() => (data.value?.dateien || []).map((d: Datei) => {
  const e = eintragZu(d.pfad), befunde = medienBefunde(d, e)
  return { ...d, eintrag: e, befunde, status: schlimmster(befunde) }
}))

type Filter = 'alle' | 'probleme' | 'ungenutzt' | 'bilder' | 'videos'
const filter = ref<Filter>((route.query.filter as Filter) || 'bilder')
const filterName: Record<Filter, string> = { bilder: 'Bilder', videos: 'Videos', probleme: 'Mit Hinweisen', ungenutzt: 'Ungenutzt', alle: 'Alle' }
const suche = ref('')
const passt = (d: typeof liste.value[number], f: Filter) =>
  f === 'bilder' ? d.art === 'bild' : f === 'videos' ? istVideo(d) : f === 'probleme' ? d.status !== 'ok' : f === 'ungenutzt' ? !d.verwendungen.some(v => v.art === 'verwendet') : true
const gefiltert = computed(() => liste.value.filter((d) => {
  if (!passt(d, filter.value)) return false
  const q = suche.value.toLowerCase()
  return !q || d.pfad.toLowerCase().includes(q) || d.verwendungen.some(v => (v.seite + v.abschnitt + (v.alt || '')).toLowerCase().includes(q)) || (d.eintrag?.titel || '').toLowerCase().includes(q)
}))
const zaehler = computed(() => Object.fromEntries((Object.keys(filterName) as Filter[]).map(f => [f, liste.value.filter(d => passt(d, f)).length])) as Record<Filter, number>)

const offen = ref<string | null>(null)
const aktiv = computed(() => liste.value.find(d => d.pfad === offen.value))
onKeyStroke('Escape', () => { offen.value = null })

async function eintragAnlegen(d: any) {
  const alt = d.verwendungen.find((v: any) => v.alt)?.alt
  const r = await $fetch<{ abs: string }>('/api/_admin/medien-eintrag', { method: 'POST', body: { pfad: d.pfad, alt } })
  await refreshE()
  window.location.href = `vscode://file${r.abs}:1`
}
const neuLaden = () => Promise.all([refresh(), refreshE()])

function onKeyStroke(key: string, fn: () => void) {
  const h = (e: KeyboardEvent) => { if (e.key === key) fn() }
  onMounted(() => window.addEventListener('keydown', h)); onBeforeUnmount(() => window.removeEventListener('keydown', h))
}
</script>

<template>
  <AdminShell titel="Medien" unter="Alle Bilder und Videos aus public/ – mit Format, Größe und wo sie verwendet werden. Klick auf eine Kachel zeigt die Details.">
    <template #aktionen>
      <button type="button" class="cursor-pointer rounded border border-hairline bg-white px-3 py-1.5 font-semibold hover:border-ink" @click="neuLaden">↻ Neu einlesen</button>
    </template>

    <!-- Werkzeugleiste -->
    <div class="mb-5 flex flex-wrap items-center gap-3">
      <div class="inline-flex overflow-hidden rounded border border-hairline bg-white">
        <button
          v-for="f in (Object.keys(filterName) as Filter[])" :key="f" type="button"
          class="cursor-pointer border-r border-hairline px-3 py-1.5 last:border-r-0" :class="filter === f ? 'bg-ink text-paper-100' : 'hover:bg-[#f7f6f4]'"
          @click="filter = f"
        >{{ filterName[f] }} <span class="ml-1 opacity-60">{{ zaehler[f] }}</span></button>
      </div>
      <input v-model="suche" type="search" placeholder="Datei, Seite, Alt-Text …" class="ml-auto w-full rounded border border-hairline bg-white px-3 py-1.5 sm:w-[18rem]">
    </div>

    <div v-if="data?.fehlend?.length" class="karte mb-5 border-(--err)! p-4">
      <AdminAmpel status="err" :text="`${data.fehlend.length} Verweis(e) auf Dateien, die es nicht gibt:`" />
      <ul class="mt-2 grid gap-1 pl-6">
        <li v-for="f in data.fehlend" :key="f.datei + f.zeile" class="flex flex-wrap items-center gap-2"><code>{{ f.pfad }}</code> in {{ f.seite }} › {{ f.abschnitt }} <AdminVsc :abs="f.abs" :zeile="f.zeile" :label="`${f.datei}:${f.zeile}`" /></li>
      </ul>
    </div>

    <!-- Kacheln -->
    <ul class="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-4">
      <li v-for="d in gefiltert" :key="d.pfad">
        <button
          type="button" class="karte grid w-full cursor-pointer overflow-hidden text-left transition-shadow hover:shadow-[0_2px_10px_rgb(0_0_0/.08)]"
          :class="offen === d.pfad && 'outline-2 outline-ink'" @click="offen = d.pfad"
        >
          <span class="relative block aspect-[4/3] overflow-hidden bg-[#ebe8e4]">
            <img v-if="d.art === 'bild'" :src="d.pfad" alt="" loading="lazy" decoding="async" class="block size-full object-cover">
            <video v-else-if="istVideo(d)" :src="`${d.pfad}#t=0.5`" muted preload="metadata" class="block size-full object-cover" />
            <span v-else class="grid size-full place-items-center font-mono text-[1.25rem] text-muted">{{ d.format }}</span>
            <span class="absolute top-2 left-2 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[.65rem] font-semibold">{{ d.format }}</span>
            <span v-if="d.status !== 'ok'" class="absolute top-2 right-2"><AdminAmpel pill :status="d.status" :text="`${d.befunde.length}`" /></span>
          </span>
          <span class="grid gap-0.5 px-3 py-2.5">
            <span class="truncate font-semibold" :title="d.pfad">{{ d.name }}</span>
            <span class="flex justify-between gap-2 text-[.75rem] text-muted">
              <span>{{ d.breite ? `${d.breite}×${d.hoehe}` : d.ordner }} · {{ kb(d.bytes) }}</span>
              <span class="shrink-0">{{ d.verwendungen.filter(v => v.art === 'verwendet').length }}× genutzt</span>
            </span>
          </span>
        </button>
      </li>
    </ul>
    <p v-if="!gefiltert.length" class="text-muted">Keine Dateien für diesen Filter.</p>

    <!-- Details -->
    <div v-if="aktiv" class="fixed inset-0 z-10 bg-[rgb(0_0_0/.25)]" @click.self="offen = null">
      <aside class="absolute inset-y-0 right-0 grid w-[min(40rem,100%)] content-start gap-4 overflow-y-auto bg-[#f4f3f1] p-5 shadow-xl" aria-label="Details">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <p class="font-mono text-[.75rem] text-muted">{{ aktiv.ordner }}</p>
            <h2 class="text-[1.15rem] leading-tight break-all">{{ aktiv.name }}</h2>
          </div>
          <button type="button" class="cursor-pointer rounded border border-hairline bg-white px-3 py-1 font-semibold hover:border-ink" @click="offen = null">Schließen</button>
        </div>
        <div class="karte overflow-hidden">
          <img v-if="aktiv.art === 'bild'" :src="aktiv.pfad" alt="" class="max-h-80 w-full bg-[#ebe8e4] object-contain">
          <video v-else-if="istVideo(aktiv)" :src="aktiv.pfad" controls muted class="max-h-80 w-full bg-black" />
        </div>

        <section v-if="aktiv.befunde.length" class="karte grid gap-2 p-4">
          <h3 class="text-[.95rem]">To-dos</h3>
          <AdminAmpel v-for="b in aktiv.befunde" :key="b.text" :status="b.status" :text="b.text" />
        </section>

        <section class="karte p-4">
          <div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-[.95rem]">Datei</h3><AdminVsc :abs="aktiv.abs" label="Datei öffnen" /></div>
          <dl class="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1">
            <dt class="text-muted">Pfad</dt><dd class="font-mono text-[.8rem] break-all">{{ aktiv.pfad }}</dd>
            <dt class="text-muted">Format</dt><dd>{{ aktiv.format }}</dd>
            <dt class="text-muted">Maße</dt><dd>{{ aktiv.breite ? `${aktiv.breite} × ${aktiv.hoehe} px` : '–' }}</dd>
            <dt class="text-muted">Größe</dt><dd>{{ kb(aktiv.bytes) }}</dd>
            <dt class="text-muted">Geändert</dt><dd>{{ new Date(aktiv.geaendert).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) }}</dd>
          </dl>
        </section>

        <section v-if="aktiv.art === 'bild'" class="karte p-4">
          <h3 class="mb-1 text-[.95rem]">Ausgelieferte Größen</h3>
          <p class="mb-2 text-muted">Erzeugt @nuxt/image beim Build automatisch, als {{ (data?.formate || []).join(' + ').toUpperCase() }}:</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="v in varianten(aktiv.breite, data?.screens || {})" :key="v.name" class="rounded-full bg-[#f0eeeb] px-2 py-0.5 text-[.75rem]"><b>{{ v.geraet }}</b> {{ v.w }} px</span>
          </div>
        </section>

        <section class="karte p-4">
          <div class="mb-2 flex items-center justify-between gap-2">
            <h3 class="text-[.95rem]">Medienbibliothek</h3>
            <AdminVsc v-if="aktiv.eintrag" :abs="`${data?.root}/content/${aktiv.eintrag.stem}.${aktiv.eintrag.extension}`" label="Eintrag bearbeiten" />
            <button v-else type="button" class="cursor-pointer rounded bg-ink px-3 py-1 text-[.75rem] font-semibold text-paper-100" @click="eintragAnlegen(aktiv)">+ Eintrag anlegen</button>
          </div>
          <dl v-if="aktiv.eintrag" class="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1">
            <dt class="text-muted">Titel</dt><dd>{{ aktiv.eintrag.titel || '–' }}</dd>
            <dt class="text-muted">Beschreibung</dt><dd>{{ aktiv.eintrag.beschreibung || '–' }}</dd>
            <dt class="text-muted">Standard-Alt</dt><dd>{{ aktiv.eintrag.alt || '–' }}</dd>
            <dt class="text-muted">Credit</dt><dd>{{ aktiv.eintrag.credit || '–' }}</dd>
            <dt class="text-muted">Ausschnitt Mobil</dt><dd>{{ aktiv.eintrag.mobil || '– (Hauptbild, verkleinert)' }}</dd>
            <dt class="text-muted">Ausschnitt Tablet</dt><dd>{{ aktiv.eintrag.tablet || '– (Hauptbild, verkleinert)' }}</dd>
            <template v-if="aktiv.eintrag.notiz"><dt class="text-muted">Notiz</dt><dd>{{ aktiv.eintrag.notiz }}</dd></template>
          </dl>
          <p v-else class="text-muted">Noch kein Eintrag. Titel, Beschreibung, Credit und eigene Ausschnitte für Mobil/Tablet gehören nach <code>content/medien/</code>.</p>
        </section>

        <section class="karte p-4">
          <h3 class="mb-2 text-[.95rem]">Verwendet auf</h3>
          <p v-if="!aktiv.verwendungen.length" class="text-muted">Nirgends – kann gelöscht werden, wenn es nicht mehr gebraucht wird.</p>
          <ul class="grid gap-2">
            <li v-for="v in aktiv.verwendungen" :key="v.datei + v.zeile" class="grid gap-1 rounded bg-[#f7f6f4] p-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <b>{{ v.seite }} › {{ v.abschnitt }}</b>
                <span class="flex gap-2">
                  <NuxtLink v-if="v.url" :to="v.url" target="_blank" class="rounded border border-hairline bg-white px-2 py-1 text-[.75rem] font-semibold text-ink no-underline hover:border-ink">Seite ↗</NuxtLink>
                  <AdminVsc :abs="v.abs" :zeile="v.zeile" :label="`${v.datei}:${v.zeile}`" />
                </span>
              </div>
              <span v-if="v.art === 'vorladen'" class="text-muted">wird vorgeladen (kein sichtbares Bild)</span>
              <span v-else-if="v.alt === ''" class="text-muted">Alt: leer – dekorativ</span>
              <span v-else-if="v.alt" class="text-muted">Alt: „{{ v.alt }}“</span>
              <AdminAmpel v-else-if="v.datei.endsWith('.md')" status="err" text="Kein Alt-Text an dieser Stelle" />
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </AdminShell>
</template>
