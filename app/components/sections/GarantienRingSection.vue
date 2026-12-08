<!-- Die drei Vollgold-Garantien am 3D-Ring (Startseite, Idee nach Apples Produkt-Hotspots). Texte: content/index.md → abschnitte.garantien.
     - Pin: Die Section ist 170svh hoch, ihr Inhalt (sichtbarer Bildschirm minus Kopfzeile) bleibt sticky stehen – der Ring kommt an,
       dann erscheint die Headline, zuletzt die drei Garantien (.ring-da von ringReise.js). Höhe des Inhalts: 100svh – --kopf. Headline oben, die drei Garantien unten,
       dazwischen füllt die Bühne (data-rr="ziel") die ganze Höhe – mobil ist so unter dem Ring Platz für die Karte mit dem Versprechen.
     - Bühne: Hier endet der zweite Auftritt der Ring-Reise (lib/ringReise.js). Der Ring hat die Form des Lieblingsrings. Die Section hat keine
       eigene Ebene und keinen Hintergrund (Seitengrund = Quarz), damit der Ring (fixes Canvas, z-1) sichtbar ist. Text und Knöpfe liegen darüber (z-2).
     - Garantie wählen: Der Ring fährt in die passende Nahansicht (Ringgröße: frontal mit Maß · Fassung: schräg von oben auf die Fassung ·
       Oberfläche: nah an die Schiene, Licht läuft über das Gold), darüber erscheint die Karte mit dem Versprechen. ✕ oder Esc → zurück zur Übersicht.
       Ansicht → useGarantieAnsicht → RingReise.client.vue → ringReise.garantie(). Position/Maß des Rings kommen als CSS-Variablen von dort (--ring-x/-y/-innen).
     - Drehen: Wie oben in der Ring-Reise lässt sich der angekommene Ring ziehen (federt in die Pose zurück) oder per Klick einmal herumdrehen
       (ringReise.js, hitBox → Bühne um die Ringmitte, Karte ausgenommen). Das Maß der Ringgröße blendet beim Drehen aus.
     - Alle drei Garantien stehen immer nebeneinander (auch mobil), als Umschalter (aria-expanded). Wortlaut der Versprechen nicht kürzen (Styleguide).
     - Ohne WebGL: statt des Rings das Foto der Garantie (html.no-webgl). „Bewegung reduzieren“: Ansicht wechselt ohne Fahrt (ringReise.js). -->
<script setup lang="ts">
type Garantie = { titel: string, kurz?: string, text: string, bild?: { src: string, alt: string, position?: string } }
const props = defineProps<{
  id?: string
  text?: { eyebrow?: string, headline: string, items?: Garantie[] }
}>()

const ansicht = useGarantieAnsicht()
const items = computed(() => (props.text?.items || []).map(g => ({ ...g, ansicht: garantieAnsicht(g.titel) })))
const aktiv = computed(() => items.value.find(g => g.ansicht && g.ansicht === ansicht.value) || null)
const kurz = (g: Garantie) => g.kurz || g.titel.replace(/-?Garantie$/i, '').replace(/größen$/i, 'größe')
const kid = computed(() => `${props.id || 'garantien'}-karte`)

const umschalten = (a: ReturnType<typeof garantieAnsicht>) => { ansicht.value = ansicht.value === a ? null : a }
const schliessen = () => { ansicht.value = null }
const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && ansicht.value) schliessen() }

// Höhe der fixen Kopfzeile als --kopf (Section = sichtbarer Bildschirm minus Kopfzeile)
let ro: ResizeObserver | null = null
// Scrollt die Section aus dem Bild (weniger als ein Drittel sichtbar), schließt die Ansicht: Der Ring fährt nie in einer Nahansicht weiter
const sec = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null
onMounted(() => {
  if (sec.value) {
    io = new IntersectionObserver(([e]) => { if (e && e.intersectionRatio < 0.35) schliessen() }, { threshold: [0, 0.35] })
    io.observe(sec.value)
  }
  const kopf = document.querySelector<HTMLElement>('header.top')
  if (kopf) {
    ro = new ResizeObserver(() => document.documentElement.style.setProperty('--kopf', kopf.offsetHeight + 'px'))
    ro.observe(kopf)
  }
  addEventListener('keydown', esc)
})
onBeforeUnmount(() => { ro?.disconnect(); io?.disconnect(); removeEventListener('keydown', esc); ansicht.value = null })
</script>

<template>
  <!-- Pin: Die Section ist höher als der Bildschirm, ihr Inhalt bleibt stehen (sticky), solange man durch das Mehr scrollt -->
  <section
    v-if="items.length" :id="id"
    class="garantie-ring relative h-[calc(170svh-var(--kopf,4.75rem))] scroll-mt-(--kopf)"
    :aria-labelledby="id ? `${id}-h` : undefined"
  >
    <!-- z-2: sticky bildet eine eigene Ebene – ohne z-index läge sie samt Karte und Knöpfen unter dem Ring (Canvas z-1). Die Bühne selbst ist durchsichtig, der Ring bleibt sichtbar. -->
    <div ref="sec" class="sticky top-[var(--kopf,4.75rem)] z-2 flex h-[calc(100svh-var(--kopf,4.75rem))] min-h-[32rem] flex-col justify-center gap-vg-s px-5 py-vg-m md:px-rahmen md:pt-vg-l md:pb-vg-l">
      <div class="gr-kopf relative z-2 mx-auto grid max-w-[38rem] shrink-0 justify-items-center gap-vg-xs text-center">
        <p v-if="text?.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
        <h2 :id="id ? `${id}-h` : undefined"><UiBetont :text="text?.headline" /></h2>
      </div>

      <!-- Bühne: Ring (Canvas darunter), Maß der Ringgröße, Karte mit dem Versprechen -->
      <div data-rr="ziel" class="relative min-h-0 flex-1">
        <!-- ohne WebGL: Foto der Garantie statt Ring -->
        <img
          v-for="g in items" v-show="g.bild?.src && (aktiv ? aktiv === g : g === items[0])" :key="g.titel"
          class="absolute inset-0 hidden size-full object-cover [.no-webgl_&]:block"
          :src="g.bild?.src" :alt="g.bild?.alt" :style="{ objectPosition: g.bild?.position }" loading="lazy" decoding="async"
        >

        <!-- Ringgröße: Innenmaß zeichnet sich in den Ring (Werkstattnotiz). Der Ring wird dabei langsam größer und kleiner (--ring-atm),
             Kreis und Linie gehen mit, die Linie zusätzlich etwas kürzer und länger – darum bewusst keine Zahl, nur „Ø“. Sichtbar nur, solange der Ring angekommen ist und in der
             Ringgrößen-Pose steht (.mass-an setzt ringReise.js) – fährt er weg oder wird die Ansicht gewechselt, blendet es sofort aus. -->
        <div
          v-if="ansicht === 'groesse'"
          class="mass pointer-events-none absolute z-2 grid -translate-1/2 place-items-center [.no-webgl_&]:hidden"
          :style="{ left: 'var(--ring-x, 50%)', top: 'var(--ring-y, 50%)', width: 'calc(var(--ring-innen, 10rem) * var(--ring-atm, 1))', height: 'calc(var(--ring-innen, 10rem) * var(--ring-atm, 1))' }"
          aria-hidden="true"
        >
          <svg class="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <circle class="mass__kreis" cx="50" cy="50" r="49" vector-effect="non-scaling-stroke" />
            <g class="mass__lineal">
              <path class="mass__linie" d="M3 50H97" vector-effect="non-scaling-stroke" />
              <path class="mass__linie" d="M3 46V54M97 46V54" vector-effect="non-scaling-stroke" />
            </g>
          </svg>
          <span class="mass__text mb-[3.25em] font-mono text-spec tracking-[.08em] text-muted">Ø</span>
        </div>

        <Transition name="karte">
          <div
            v-if="aktiv" :id="kid" :key="aktiv.titel" data-rr="karte"
            class="absolute inset-x-0 bottom-0 z-2 mx-auto max-w-[34rem] rounded border border-hairline bg-paper-100/90 py-vg-m pr-[3.75rem] pl-vg-m shadow-lift backdrop-blur-md md:py-vg-m md:pl-vg-l"
            role="region" :aria-label="aktiv.titel"
          >
            <p class="text-body-l leading-[1.55]"><strong class="font-semibold text-ink">{{ aktiv.titel }}.</strong> {{ aktiv.text }}</p>
            <button
              type="button" class="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded text-ink transition-colors duration-300 hover:bg-mauve-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              aria-label="Garantie schließen" @click="schliessen"
            >
              <svg class="size-4" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
            </button>
          </div>
        </Transition>
      </div>

      <!-- Die drei Garantien: immer alle sichtbar, mobil Symbol über dem Wort -->
      <div class="gr-wahl relative z-2 mx-auto grid w-full max-w-[42rem] shrink-0 grid-cols-3 gap-2 md:gap-vg-s" role="group" :aria-label="text?.headline?.replace(/\*/g, '')">
        <button
          v-for="g in items" :key="g.titel" type="button"
          class="group flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1.5 rounded border border-hairline bg-paper-100 px-2 py-3 text-spec leading-tight font-semibold tracking-[.06em] text-ink uppercase transition-[background-color,color,border-color] duration-300 hover:border-ink aria-expanded:border-ink aria-expanded:bg-ink aria-expanded:text-paper-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:flex-row md:gap-vg-xs md:px-vg-s md:tracking-[.12em]"
          :aria-expanded="ansicht === g.ansicht" :aria-controls="ansicht === g.ansicht ? kid : undefined"
          :style="{ '--i': items.indexOf(g) }"
          @click="umschalten(g.ansicht)"
        >
          <!-- Plus in Gold (Icon = Material); offen wird es zum ✕ -->
          <svg class="size-5 shrink-0 text-gold-400 transition-transform duration-300 group-aria-expanded:rotate-45 motion-reduce:transition-none" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M10 6v8M6 10h8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
          </svg>
          <span class="[overflow-wrap:anywhere] hyphens-auto">{{ kurz(g) }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Auftritt: Erst wenn der Ring auf der Bühne angekommen ist (.ring-da setzt ringReise.js), erscheint die Headline, danach die drei Garantien
   nacheinander. Scrollt man zurück, verschwinden beide sofort. Ohne WebGL steht alles gleich da. */
.gr-kopf { opacity: 0; translate: 0 1rem; transition: opacity .25s, translate .25s }
.gr-wahl > * { opacity: 0; translate: 0 .75rem; visibility: hidden; transition: opacity .2s, translate .2s, visibility 0s .2s }
:global(.ring-da .gr-kopf), :global(.no-webgl .gr-kopf) { opacity: 1; translate: 0; transition: opacity .9s .15s cubic-bezier(.22,1,.36,1), translate .9s .15s cubic-bezier(.22,1,.36,1) }
:global(.ring-da .gr-wahl > *), :global(.no-webgl .gr-wahl > *) { opacity: 1; translate: 0; visibility: visible;
  transition: opacity .7s calc(.85s + var(--i) * .12s) cubic-bezier(.22,1,.36,1), translate .7s calc(.85s + var(--i) * .12s) cubic-bezier(.22,1,.36,1), visibility 0s calc(.85s + var(--i) * .12s) }

/* Maß: Kreis und Linie in Gold (Material). Erst sichtbar, wenn der Ring in der Pose steht (.mass-an), dann zeichnen sie sich; ohne .mass-an sofort weg */
.mass { opacity: 0 }
:global(.mass-an .mass) { opacity: 1 }
.mass__kreis, .mass__linie { fill: none; stroke: var(--vg-gold-400); stroke-width: 1.5; stroke-linecap: round }
.mass__kreis { stroke-dasharray: 1.2 1.6; opacity: .7 }
.mass__linie { transform-box: fill-box; transform-origin: center }
/* Lineal (Linie + Endstriche) wird beim „Atmen“ zusätzlich etwas kürzer und länger (--ring-linie aus ringReise.js) */
.mass__lineal { transform-box: fill-box; transform-origin: center; scale: var(--ring-linie, 1) 1 }
:global(.mass-an .mass__kreis) { animation: einblenden .6s ease-out both }
:global(.mass-an .mass__linie) { animation: zeichnen .8s .2s cubic-bezier(.65,0,.35,1) both }   /* wächst von der Mitte zu beiden Seiten */
:global(.mass-an .mass__text) { animation: auftauchen .6s .6s ease-out both }
@keyframes zeichnen { from { scale: 0 1 } }
@keyframes einblenden { from { opacity: 0 } }
@keyframes auftauchen { from { opacity: 0; translate: 0 .4rem } }

.karte-enter-active { transition: opacity .5s .25s, translate .6s .25s cubic-bezier(.22,1,.36,1) }
.karte-leave-active { transition: opacity .25s, translate .25s }
.karte-enter-from, .karte-leave-to { opacity: 0; translate: 0 1rem }

@media (prefers-reduced-motion: reduce) {
  :global(.mass-an .mass *), .karte-enter-active, .karte-leave-active { animation: none; transition: none }
  .gr-kopf, .gr-wahl > *, :global(.ring-da .gr-kopf), :global(.ring-da .gr-wahl > *) { transition: none }
}
</style>
