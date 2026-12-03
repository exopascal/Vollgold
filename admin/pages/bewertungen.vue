<!-- Admin · Bewertungen: Kennzahlen der beiden Google-Profile (content/google.yml) und alle gepflegten Bewertungen (content/bewertungen/*.yml).
     Zeigt, was live geht (nur mit Google-Link) und prüft, ob der Auszug wörtlich im Text steht.
     Später: alle Bewertungen frisch aus der Google Business Profile API, Auswahl per Klick. -->
<script setup lang="ts">
import { bewertungBefunde, schlimmster } from '../utils'

useHead({ title: 'Bewertungen – Backend' })
const { data: m } = await useFetch('/api/_admin/medien')
const { data } = await useAsyncData('admin-bewertungen', async () => {
  const [liste, google] = await Promise.all([queryCollection('bewertungen').order('reihenfolge', 'ASC').all(), queryCollection('google').first()])
  return { liste: liste as any[], google: google as any }
})

const abs = (d: any) => `${m.value?.root}/content/${d.stem}.${d.extension}`
const zeilen = computed(() => (data.value?.liste || []).map((b) => { const befunde = bewertungBefunde(b); return { b, befunde, status: schlimmster(befunde), live: !!b.link } }))
const standorte = computed(() => data.value?.google?.standorte || [])
const gesamt = computed(() => {
  const a = standorte.value.reduce((n: number, s: any) => n + s.anzahl, 0)
  return { anzahl: a, schnitt: a ? (standorte.value.reduce((n: number, s: any) => n + s.schnitt * s.anzahl, 0) / a).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '–' }
})
const stand = computed(() => data.value?.google?.stand ? new Date(data.value.google.stand) : null)
const alt = computed(() => !!stand.value && Date.now() - stand.value.getTime() > 90 * 864e5)
const datum = (d: any) => new Date(d).toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })
const ortName = (id: string) => standorte.value.find((s: any) => s.id === id)?.name || id
const startseite = computed(() => zeilen.value.filter(z => z.b.startseite))
</script>

<template>
  <AdminShell titel="Bewertungen" unter="Google-Bewertungen auf der Website. Live erscheint nur, was einen Link zur echten Bewertung auf Google hat – alles andere sieht man nur hier lokal.">
    <template #aktionen>
      <AdminVsc v-if="data?.google" :abs="abs(data.google)" label="Kennzahlen bearbeiten" />
    </template>

    <!-- Kennzahlen -->
    <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="karte p-4">
        <span class="text-[.75rem] font-semibold text-muted">Gesamt bei Google</span>
        <p class="mt-1 text-[1.75rem] leading-none font-semibold">{{ gesamt.schnitt }} <span class="text-[1rem] text-gold-400">★</span></p>
        <p class="mt-1 text-muted">aus {{ gesamt.anzahl }} Bewertungen</p>
      </div>
      <div v-for="s in standorte" :key="s.id" class="karte p-4">
        <span class="text-[.75rem] font-semibold text-muted">{{ s.name }}</span>
        <p class="mt-1 text-[1.75rem] leading-none font-semibold">{{ s.schnitt.toLocaleString('de-DE', { minimumFractionDigits: 1 }) }} <span class="text-[1rem] font-normal text-muted">· {{ s.anzahl }}</span></p>
        <p class="mt-1"><a v-if="s.url" :href="s.url" target="_blank" class="text-ink">Google-Profil ↗</a><AdminAmpel v-else status="err" text="Profil-Link fehlt" /></p>
      </div>
      <div class="karte p-4">
        <span class="text-[.75rem] font-semibold text-muted">Stand der Zahlen</span>
        <p class="mt-1 text-[1.25rem] font-semibold">{{ stand ? stand.toLocaleDateString('de-DE') : '–' }}</p>
        <p class="mt-1"><AdminAmpel :status="alt ? 'warn' : 'ok'" :text="alt ? 'Älter als 3 Monate – aktualisieren' : 'Aktuell'" /></p>
      </div>
    </div>

    <!-- Startseite -->
    <div class="karte mb-6 p-4">
      <h2 class="mb-1 text-[1rem]">Auf der Startseite <span class="font-normal text-muted">({{ startseite.filter(z => z.live).length }} von max. 3 live)</span></h2>
      <p class="text-muted">Sortiert nach „reihenfolge“. Ohne Google-Link fehlt der Eintrag auf der Live-Seite – ist gar keiner live, fehlt die ganze Sektion.</p>
    </div>

    <!-- Alle Bewertungen -->
    <ul class="grid gap-3">
      <li v-for="z in zeilen" :key="z.b.id" class="karte grid gap-3 p-4 lg:grid-cols-[1fr_18rem]">
        <div class="grid content-start gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <AdminAmpel pill :status="z.live ? 'ok' : 'err'" :text="z.live ? 'Live' : 'Nur lokal'" />
            <span v-if="z.b.startseite" class="rounded-full bg-[#f0eeeb] px-2 py-0.5 text-[.72rem] font-semibold">Startseite · {{ z.b.reihenfolge }}</span>
            <span v-if="z.b.thema" class="rounded-full bg-[#f0eeeb] px-2 py-0.5 text-[.72rem]">{{ z.b.thema }}</span>
          </div>
          <p class="text-[1.05rem] leading-snug font-semibold">„{{ z.b.auszug }}“</p>
          <details class="text-muted">
            <summary class="cursor-pointer select-none">Ganze Bewertung</summary>
            <p class="mt-1 whitespace-pre-line">{{ z.b.text }}</p>
          </details>
          <p class="text-[.8rem] text-muted"><span class="text-gold-400">{{ '★'.repeat(z.b.sterne) }}</span> · {{ z.b.name }} · {{ ortName(z.b.standort) }} · {{ datum(z.b.datum) }}</p>
        </div>
        <div class="grid content-start gap-2 border-hairline lg:border-l lg:pl-4">
          <p v-if="!z.befunde.length"><AdminAmpel status="ok" text="Alles in Ordnung" /></p>
          <AdminAmpel v-for="b in z.befunde" :key="b.text" :status="b.status" :text="b.text" />
          <div class="mt-1 flex flex-wrap gap-2">
            <a v-if="z.b.link" :href="z.b.link" target="_blank" class="rounded border border-hairline bg-white px-2 py-1 text-[.75rem] font-semibold text-ink no-underline hover:border-ink">Auf Google ↗</a>
            <AdminVsc :abs="abs(z.b)" />
          </div>
          <p v-if="z.b.notiz" class="text-[.75rem] text-muted">Notiz: {{ z.b.notiz }}</p>
        </div>
      </li>
    </ul>
  </AdminShell>
</template>
