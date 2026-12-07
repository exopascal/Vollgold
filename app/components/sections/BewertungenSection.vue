<!-- Google-Bewertungen unter dem Hero (ersetzt das Laufband): Gesamtwertung beider Standorte + bis zu drei markante Auszüge,
     jeder mit Link zur vollständigen Bewertung auf Google. Daten: content/bewertungen/*.yml und content/google.yml.
     Echtheit: Ein Auszug ohne Google-Link erscheint nur lokal (npm run dev, mit „Dummy“-Marke) – auf der Live-Seite nie.
     Hinweis nach § 5b UWG (Auswahl, keine Prüfung) steht klein unter den Auszügen – Wortlaut vor dem Livegang rechtlich bestätigen.
     Farben: hell (Quarz, Schrift Schiefer) – Primärflächen bleiben hell. Gold nur als Material (Anführungszeichen, Sterne), Mauve als ein Wort in der Headline. -->
<script setup lang="ts">
type Bewertung = { id: string, auszug: string, name: string, standort: 'burgdorf' | 'burgwedel', sterne: number, datum: string | Date, link?: string, freigabe?: boolean }
type Standort = { id: string, name: string, anzahl: number, schnitt: number, url?: string }

const props = defineProps<{ bewertungen?: Bewertung[], standorte?: Standort[] }>()

const dev = import.meta.dev
const liste = computed(() => (props.bewertungen || []).filter(b => b.link || b.freigabe || dev).slice(0, 3))

// Gesamt über beide Profile: Summe und gewichteter Schnitt
const gesamt = computed(() => {
  const s = props.standorte || []
  const anzahl = s.reduce((n, x) => n + x.anzahl, 0)
  if (!anzahl) return null
  const schnitt = s.reduce((n, x) => n + x.schnitt * x.anzahl, 0) / anzahl
  return { anzahl, schnitt: schnitt.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }
})
const spur = ref<HTMLElement | null>(null)
useWischspur(spur)   // mobil: Spur per Tastatur scrollbar, auch wenn ein Auszug keinen Link hat
const ortName = (id: string) => props.standorte?.find(s => s.id === id)?.name || id
const monat = (d: string | Date) => new Date(d).toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' })
</script>

<template>
  <section v-if="liste.length" class="relative z-2 border-b border-hairline bg-paper-100 px-5 py-vg-l text-ink md:px-rahmen md:py-vg-xl" aria-labelledby="bew-h">
    <div class="mb-vg-l flex flex-wrap items-end justify-between gap-x-vg-l gap-y-vg-m">
      <div class="grid gap-3">
        <span class="eyebrow text-muted">Google-Bewertungen</span>
        <h2 id="bew-h">Euer Feedback. Unsere <em>Motivation.</em></h2>
      </div>

      <!-- Gesamtwertung: Zahl groß, Sterne als Material in Pyrit-Gold, Links zu beiden Profilen -->
      <div v-if="gesamt" class="grid gap-2 md:justify-items-end md:text-right">
        <p class="flex items-center gap-3 text-ink">
          <span class="font-display text-[3.25rem] leading-none">{{ gesamt.schnitt }}</span>
          <span class="grid gap-1">
            <span class="flex gap-0.5" role="img" :aria-label="`${gesamt.schnitt} von 5 Sternen`">
              <svg v-for="n in 5" :key="n" viewBox="0 0 20 20" class="size-4 fill-gold-400" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.1 5.9L10 14.8l-5.3 2.9 1.1-5.9L1.4 7.7l6-.7z" /></svg>
            </span>
            <span class="text-[.9rem] leading-tight">aus {{ gesamt.anzahl }} Google-Bewertungen</span>
          </span>
        </p>
        <p v-if="standorte?.some(s => s.url)" class="flex flex-wrap gap-x-4 gap-y-1 text-[.9rem] md:justify-end">
          <template v-for="s in standorte" :key="s.id">
            <UiTextLink v-if="s.url" :href="s.url" target="_blank" rel="noopener" extern>{{ s.name }} ({{ s.anzahl }})<span class="sr-only"> – alle Bewertungen auf Google, öffnet neues Fenster</span></UiTextLink>
          </template>
        </p>
      </div>
    </div>

    <!-- Auszüge: mobil seitlich wischen (Scroll-Snap), ab md drei Spalten -->
    <ul ref="spur" aria-label="Auszüge aus Google-Bewertungen" class="-mx-5 flex focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink snap-x snap-mandatory gap-vg-m overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
      <li v-for="b in liste" :key="b.id" class="w-[85%] shrink-0 snap-start md:w-auto">
        <figure class="relative flex h-full flex-col gap-vg-m border-t border-hairline pt-vg-m">
          <span v-if="dev && !b.link" class="absolute top-2 right-0 rounded bg-mauve-300 px-2 py-0.5 font-mono text-[.7rem] text-[#2a2420]">{{ b.freigabe ? 'Ohne Google-Link · live freigegeben' : 'Dummy · ohne Google-Link, live unsichtbar' }}</span>
          <blockquote class="flex gap-2">
            <span class="font-display text-[3rem] leading-[.7] text-gold-400" aria-hidden="true">„</span>
            <p class="font-display text-[clamp(1.35rem,2vw,1.6rem)] leading-[1.25] text-ink">{{ b.auszug }}</p>
          </blockquote>
          <figcaption class="mt-auto grid gap-2 text-[.9rem]">
            <span class="flex items-center gap-2 text-muted">
              <span class="flex gap-0.5" role="img" :aria-label="`${b.sterne} von 5 Sternen`">
                <svg v-for="n in b.sterne" :key="n" viewBox="0 0 20 20" class="size-3.5 fill-gold-400" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.1 5.9L10 14.8l-5.3 2.9 1.1-5.9L1.4 7.7l6-.7z" /></svg>
              </span>
              <!-- Name/Ort/Datum erst mit Google-Link – vorher sind es Platzhalter -->
              <span v-if="b.link">{{ b.name }} · {{ ortName(b.standort) }} · {{ monat(b.datum) }}</span>
            </span>
            <UiTextLink v-if="b.link" :href="b.link" target="_blank" rel="noopener" extern>Ganze Bewertung auf Google lesen<span class="sr-only"> (öffnet neues Fenster)</span></UiTextLink>
          </figcaption>
        </figure>
      </li>
    </ul>

    <p class="mt-vg-l max-w-[48rem] text-[.8rem] leading-normal text-muted">
      Ausgewählte Auszüge aus unseren Google-Bewertungen, ungekürzt auf Google nachzulesen. Wir prüfen nicht, ob die Bewertungen von Personen stammen, die bei uns gekauft haben.
    </p>
  </section>
</template>
