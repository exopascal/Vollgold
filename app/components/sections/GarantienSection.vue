<!-- Die drei Vollgold-Garantien (Aufbau übernommen aus Train Hybrid „SuccessStoriesSection“, an Vollgold angepasst). Texte + Bilder: content/*.md → abschnitte.garantien.
     - Wortspiel oben: „Voll Herz. → Voll Handwerk. → Voll Vertrauen. → Vollgold.“ Das Wort nach „Voll“ wechselt einmal durch (GSAP, Maske von unten),
       beim letzten Wort schließt sich die Lücke zu „Vollgold“. Läuft einmal beim Erscheinen und bleibt stehen (kein Endlos-Loop, WCAG 2.2.2).
       „Bewegung reduzieren“: steht sofort als „Vollgold.“ da. Screenreader lesen den ganzen Satz (sr-only), die Einzelteile sind aria-hidden.
     - Karten: hohes Bild, Verlauf aus Schiefer von unten, Goldlinie + Garantie-Titel + Versprechen (Wortlaut laut Styleguide nicht kürzen).
       Optional ein Video, das bei Hover läuft (Zierde, kein Inhalt – darum kein eigener Tab-Stopp). Desktop 3 Spalten, mobil Wischspur mit Scroll-Snap.
       Die Spur wird fokussierbar, solange sie seitlich scrollt (useWischspur) – mobil per Tastatur mit den Pfeiltasten bedienbar.
     - Hintergrund: Mauve-Tönung (Styleguide: Garantien = helles Band in mauve-100). z-2: liegt über dem fixen 3D-Canvas der Ring-Reise. -->
<script setup lang="ts">
import { gsap } from 'gsap'

type Garantie = { titel: string, text: string, bild: { src: string, alt: string, position?: string }, video?: string }
const props = defineProps<{
  id?: string
  text?: { woerter?: string[], eyebrow?: string, headline: string, text?: string, items?: Garantie[] }
}>()

// Wortspiel: alle Wörter außer dem letzten stehen mit Leerzeichen hinter „Voll“, das letzte schließt an („Vollgold“)
const woerter = computed(() => props.text?.woerter?.length ? props.text.woerter : ['Herz', 'Handwerk', 'Vertrauen', 'gold'])
const satz = computed(() => woerter.value.map((w, i) => i < woerter.value.length - 1 ? `Voll ${w}.` : `Voll${w}.`).join(' '))
const slot = ref<HTMLElement | null>(null)
const luecke = ref<HTMLElement | null>(null)
const wortspiel = ref<HTMLElement | null>(null)
let tl: gsap.core.Timeline | null = null
let io: IntersectionObserver | null = null

// Startzustand: erstes Wort steht, alle anderen warten unter der Maske
function vorbereiten() {
  const s = slot.value; if (!s) return
  const els = [...s.children] as HTMLElement[]
  gsap.set(els, { yPercent: 110 }); gsap.set(els[0]!, { yPercent: 0 }); gsap.set(s, { width: els[0]!.offsetWidth })
}
function spielen() {
  const s = slot.value, l = luecke.value; if (!s || !l) return
  const els = [...s.children] as HTMLElement[], n = els.length
  tl = gsap.timeline({ delay: 0.3 })
  for (let i = 1; i < n; i++) {
    tl.to(els[i - 1]!, { yPercent: -110, duration: 0.55, ease: 'power3.in' }, '+=0.75')
      .to(s, { width: els[i]!.offsetWidth, duration: 0.7, ease: 'power3.inOut' }, '<0.2')
      .fromTo(els[i]!, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'power3.out' }, '<0.15')
    if (i === n - 1) tl.to(l, { width: 0, duration: 0.6, ease: 'power3.inOut' }, '<0.1')   // Lücke schließt sich: Voll·gold → Vollgold
  }
  // Fertig: zurück in den Endzustand per CSS (.ende) – sitzt so auch nach Größenänderungen des Fensters richtig
  tl.call(() => { wortspiel.value?.classList.add('ende'); gsap.set([s, l, ...els], { clearProps: 'all' }) })
}

onMounted(() => {
  const w = wortspiel.value; if (!w) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return   // Endzustand steht per CSS (.ende) schon da
  w.classList.remove('ende')
  vorbereiten()
  io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { spielen(); io?.disconnect(); io = null } }, { threshold: 0.6 })
  io.observe(w)
})
onBeforeUnmount(() => { tl?.kill(); io?.disconnect() })

// Hover-Video wie in Train Hybrid
const videos = ref<(HTMLVideoElement | null)[]>([])
const spur = ref<HTMLElement | null>(null)
useWischspur(spur)
function play(i: number) { const v = videos.value[i]; if (v) { v.muted = true; v.play().catch(() => {}) } }
function halt(i: number) { const v = videos.value[i]; if (v) { v.pause(); v.currentTime = 0 } }
</script>

<template>
  <section v-if="text?.items?.length" :id="id" class="relative z-2 overflow-x-clip bg-mauve-100 py-vg-xl md:px-rahmen md:py-[8rem]" :aria-labelledby="id ? `${id}-h` : undefined">
    <div class="grid justify-items-center gap-vg-s px-5 text-center md:px-0">
      <!-- Wortspiel: „Voll“ + wechselndes Wort. ende = Endzustand ohne JS / bei „Bewegung reduzieren“ -->
      <p ref="wortspiel" class="ende font-display text-[clamp(2.75rem,11vw,9rem)] leading-none text-ink">
        <span class="sr-only">{{ satz }}</span>
        <span aria-hidden="true" class="inline-flex items-baseline">
          <span>Voll</span><span ref="luecke" class="luecke inline-block w-[.25em]" /><span ref="slot" class="slot relative inline-grid overflow-clip pb-[.12em] italic text-mauve">
            <span v-for="(w, i) in woerter" :key="i" class="col-start-1 row-start-1 justify-self-start pr-[.08em] whitespace-nowrap" :class="{ zuletzt: i === woerter.length - 1 }">{{ w }}<span class="not-italic text-ink">.</span></span>
          </span>
        </span>
      </p>
      <p v-if="text.eyebrow" class="eyebrow mt-vg-m text-gold">{{ text.eyebrow }}</p>
      <h2 :id="id ? `${id}-h` : undefined" class="max-w-[48rem] text-[clamp(1.75rem,3.2vw,2.75rem)]!"><UiBetont :text="text.headline" /></h2>
      <p v-if="text.text" class="max-w-[38rem] text-body-l">{{ text.text }}</p>
    </div>

    <ul ref="spur" :aria-label="text.headline.replace(/\*/g, '')" class="spur mt-vg-l flex focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink snap-x snap-mandatory gap-vg-s overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-vg-m md:overflow-visible md:px-0">
      <li
        v-for="(g, i) in text.items" :key="i"
        class="karte werktisch group relative aspect-[3/4] w-[80vw] max-w-[24rem] shrink-0 snap-center overflow-clip rounded bg-(--sec) md:w-auto md:max-w-none md:aspect-[4/5] lg:aspect-[3/4]"
        @mouseenter="g.video && play(i)" @mouseleave="g.video && halt(i)"
      >
        <img class="bild absolute inset-0 size-full object-cover" :src="g.bild.src" :alt="g.bild.alt" :style="{ objectPosition: g.bild.position || '50% 50%' }" loading="lazy" decoding="async">
        <video
          v-if="g.video" :ref="el => { videos[i] = el as HTMLVideoElement | null }"
          class="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-400 group-hover:opacity-100"
          :src="g.video" muted loop playsinline preload="metadata" aria-hidden="true"
        />
        <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(36,28,23,.88)_0%,rgba(36,28,23,.5)_42%,rgba(36,28,23,.05)_75%)]" aria-hidden="true" />
        <div class="absolute inset-x-0 bottom-0 grid gap-vg-xs p-vg-m md:p-vg-l">
          <span class="mb-vg-xs block h-0.5 w-12 bg-gold-400" aria-hidden="true" />
          <h3 class="font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.1] text-ink">{{ g.titel }}</h3>
          <p class="text-[0.975rem] leading-[1.55] text-ink/85">{{ g.text }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.spur::-webkit-scrollbar { display: none }
/* Endzustand (ohne JS / „Bewegung reduzieren“): nur das letzte Wort, keine Lücke → „Vollgold.“ */
.ende .luecke { width: 0 }
.ende .slot > :not(.zuletzt) { display: none }
.ende .slot > * { transform: none }
@media (prefers-reduced-motion: no-preference) {
  .karte .bild { transition: transform .55s ease }
  .karte:hover .bild { transform: scale(1.04) }
}
</style>
