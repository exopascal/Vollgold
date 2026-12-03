<!-- Highlights-Slider (übernommen aus Vitesse „ProductHighlights“, an Vollgold angepasst). Texte + Bilder: content/eheringe.md → abschnitte.highlights (nicht mehr auf der Startseite).
     - Karten in einer horizontalen Spur mit Scroll-Snap; die nächste Karte schaut rechts herein. Wischen/Scrollen geht jederzeit nativ.
     - Autoplay: startet einmal, wenn die Section ins Bild kommt, läuft genau eine Runde (4 s pro Karte) und hält dann an (WCAG 2.2.2).
       Pause/Weiter/Neustart per Button, jede eigene Bedienung (Wischen, Punkt, Tastaturfokus in der Spur) beendet das Autoplay. Bei „Bewegung reduzieren“ kein Autoplay.
     - Sprung zwischen Karten per GSAP-Tween auf scrollLeft (1.1 s, power3.inOut wie in Vitesse). Während des Tweens ist Scroll-Snap aus,
       sonst zieht der Browser dazwischen. Fasst man die Spur währenddessen an, wird der Tween abgebrochen. Kein ScrollTrigger: Start per IntersectionObserver.
       Aktive Karte wird nach jedem Scrollen (auch Wischen) aus der Position bestimmt.
     - Karten: Bild vollflächig, Text in werktisch-Farben (hell) auf Verlauf aus Schiefer – Desktop von links, mobil von unten.
     z-2 + Hintergrund: liegt über dem fixen 3D-Canvas der Ring-Reise. -->
<script setup lang="ts">
import { gsap } from 'gsap'

type Karte = { text: string, bild: { src: string, alt: string, position?: string }, link?: { text: string, href: string } }
const props = defineProps<{ id?: string, text?: { eyebrow?: string, headline: string, items?: Karte[] } }>()

const TAKT = 4000
const karten = computed(() => props.text?.items || [])
const rail = ref<HTMLElement | null>(null)
const section = ref<HTMLElement | null>(null)
useWischspur(rail)   // Spur per Tastatur (Pfeiltasten) scrollbar
const aktiv = ref(0)
const laeuft = ref(false)
const fertig = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
let io: IntersectionObserver | null = null
let autoScroll = false, scrollEndT: ReturnType<typeof setTimeout> | null = null
let tween: gsap.core.Tween | null = null
let ruheBis = 0   // Scroll-Ereignisse kurz nach dem Tween (letzter Frame, Snap rastet ein) zählen noch nicht als Wischen
const reduce = () => import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches

// Linke Kante der ersten Karte = Ruhelage der Spur. (Nicht scroll-padding auslesen: der Browser liefert dort „max(…, 50% - …)“ unaufgelöst → NaN.)
const basis = (r: HTMLElement) => (r.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0
function zeige(i: number) {
  const r = rail.value, el = r?.children[i] as HTMLElement | undefined
  if (!r || !el) return
  aktiv.value = i
  const ziel = Math.min(r.scrollWidth - r.clientWidth, el.offsetLeft - basis(r))
  tweenAus()
  if (reduce()) { r.scrollLeft = ziel; return }
  autoScroll = true
  r.style.scrollSnapType = 'none'
  // Über ein Hilfsobjekt: GSAP direkt auf scrollLeft des Elements greift hier nicht (wird als CSS-Eigenschaft behandelt)
  const pos = { x: r.scrollLeft }
  tween = gsap.to(pos, { x: ziel, duration: 1.1, ease: 'power3.inOut', onUpdate: () => { r.scrollLeft = pos.x }, onComplete: () => { ruheBis = performance.now() + 250; tweenAus() } })
}
// Tween beenden (fertig oder abgebrochen): Snap wieder an
function tweenAus() {
  tween?.kill(); tween = null
  autoScroll = false
  if (rail.value) rail.value.style.scrollSnapType = ''
}
// Spur angefasst, während sie fährt → Tween abbrechen, der Finger übernimmt
function anfassen() { ruheBis = 0; if (tween) tweenAus() }
function start() {
  if (timer || karten.value.length < 2) return
  laeuft.value = true; fertig.value = false
  timer = setInterval(() => {
    if (aktiv.value >= karten.value.length - 1) { stopp(); fertig.value = true; return }
    zeige(aktiv.value + 1)
  }, TAKT)
}
function stopp() { laeuft.value = false; if (timer) { clearInterval(timer); timer = null } }
function knopf() {
  if (fertig.value) { zeige(0); start() }
  else if (laeuft.value) stopp()
  else start()
}
function punkt(i: number) { stopp(); zeige(i) }
// Nach dem Scrollen (auch beim Wischen): Karte bestimmen, deren linke Kante am nächsten an der Spurkante liegt
function beimScrollen() {
  const auto = autoScroll || performance.now() < ruheBis
  if (!auto && laeuft.value) stopp()   // selbst gewischt/gescrollt → Autoplay endet (vertikales Scrollen der Seite löst hier nichts aus)
  if (scrollEndT) clearTimeout(scrollEndT)
  scrollEndT = setTimeout(() => {
    const r = rail.value; if (!r) return
    const pad = basis(r)
    let best = 0, d = Infinity
    ;[...r.children].forEach((el, i) => { const x = Math.abs((el as HTMLElement).offsetLeft - pad - r.scrollLeft); if (x < d) { d = x; best = i } })
    // Am Ende der Spur steht die letzte Karte nicht ganz links – dann gilt sie trotzdem als aktiv
    if (r.scrollLeft + r.clientWidth >= r.scrollWidth - 4) best = karten.value.length - 1
    if (!autoScroll && performance.now() >= ruheBis) aktiv.value = best
  }, 120)
}

onMounted(() => {
  if (!section.value || reduce()) return
  io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { start(); io?.disconnect(); io = null } }, { threshold: 0.35 })
  io.observe(section.value)
})
onBeforeUnmount(() => { stopp(); tweenAus(); io?.disconnect(); if (scrollEndT) clearTimeout(scrollEndT) })
</script>

<template>
  <section v-if="karten.length" :id="id" ref="section" class="relative z-2 overflow-x-clip bg-(--sec) py-vg-xl md:py-[8rem]" :aria-labelledby="id ? `${id}-h` : undefined" aria-roledescription="Karussell">
    <div class="auf grid gap-vg-xs px-5 md:px-rahmen">
      <p v-if="text?.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
      <h2 :id="id ? `${id}-h` : undefined"><UiBetont :text="text?.headline" /></h2>
    </div>

    <!-- Spur: linke Kante = Rahmen, rechts läuft sie bis an den Bildschirmrand (nächste Karte schaut herein) -->
    <div
      ref="rail"
      :aria-label="text?.headline?.replace(/\*/g, '')"
      class="spur focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink relative mt-vg-l flex snap-x snap-mandatory gap-vg-s overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] md:mt-vg-l md:gap-vg-m md:pr-gutter md:pl-[max(var(--spacing-gutter),calc((100%-var(--rahmen))/2))] md:scroll-pl-[max(var(--spacing-gutter),calc((100%-var(--rahmen))/2))]"
      @scroll.passive="beimScrollen" @pointerdown="anfassen" @touchstart.passive="anfassen" @wheel.passive="(e: WheelEvent) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && anfassen()"
      @focusin="stopp"
    >
      <div
        v-for="(k, i) in karten" :key="i"
        class="werktisch relative aspect-[4/5] w-[calc(100%-2.5rem)] shrink-0 snap-start overflow-clip rounded bg-(--sec) sm:aspect-[4/3] md:aspect-auto md:h-[min(68svh,42rem)] md:w-[min(calc(100%-10rem),76rem)]"
        role="group" aria-roledescription="Folie" :aria-label="`${i + 1} von ${karten.length}`"
      >
        <img class="absolute inset-0 size-full object-cover" :src="k.bild.src" :alt="k.bild.alt" :style="{ objectPosition: k.bild.position || '50% 50%' }" loading="lazy" decoding="async">
        <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(36,28,23,.78)_0%,rgba(36,28,23,.45)_45%,transparent_70%)] md:bg-[linear-gradient(90deg,rgba(36,28,23,.72)_0%,rgba(36,28,23,.45)_40%,transparent_65%)]" aria-hidden="true" />
        <div class="relative grid h-full content-end justify-items-start gap-vg-s p-vg-m md:max-w-[50%] md:content-center md:p-vg-l">
          <p class="font-display text-[clamp(1.6rem,2.6vw,2.5rem)] leading-[1.12] text-ink [text-shadow:0_1px_3px_rgba(36,28,23,.5)]"><UiBetont :text="k.text" /></p>
          <UiTextLink v-if="k.link?.href" :href="k.link.href" class="text-small">{{ k.link.text }}</UiTextLink>
        </div>
      </div>
    </div>

    <!-- Steuerung: Punkte (aktiver Punkt zeigt den Takt) + Pause/Weiter/Neustart -->
    <div class="mt-vg-m flex items-center justify-center gap-vg-xs px-5">
      <div class="flex items-center rounded-full bg-paper-200 px-vg-xs">
        <button
          v-for="(_, i) in karten" :key="i" type="button"
          class="grid h-11 min-w-6 cursor-pointer place-items-center px-1.5 focus-visible:outline-2 focus-visible:outline-ink"
          :aria-label="`Zu Highlight ${i + 1}`" :aria-current="i === aktiv ? 'true' : undefined"
          @click="punkt(i)"
        >
          <span class="relative block h-1.5 overflow-clip rounded-full bg-ink/25 transition-[width] duration-200" :class="i === aktiv ? 'w-8 bg-ink/15' : 'w-1.5'">
            <span v-if="i === aktiv" :key="`${aktiv}-${laeuft}`" class="absolute inset-0 origin-left bg-ink" :class="{ takt: laeuft }" />
          </span>
        </button>
      </div>
      <button
        type="button"
        class="grid size-11 cursor-pointer place-items-center rounded-full bg-paper-200 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        :aria-label="fertig ? 'Von vorn abspielen' : laeuft ? 'Automatisches Weiterblättern pausieren' : 'Automatisch weiterblättern'"
        @click="knopf"
      >
        <svg class="size-4" viewBox="0 0 16 16" aria-hidden="true">
          <path v-if="fertig" d="M13 8a5 5 0 1 1-1.5-3.6M12 1.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          <g v-else-if="laeuft" fill="currentColor"><rect x="3.5" y="2.5" width="3" height="11" rx=".6" /><rect x="9.5" y="2.5" width="3" height="11" rx=".6" /></g>
          <path v-else d="M4.5 2.5v11l9-5.5z" fill="currentColor" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.spur::-webkit-scrollbar { display: none }
.takt { animation: takt 4000ms linear both }
@keyframes takt { from { transform: scaleX(0) } to { transform: scaleX(1) } }
</style>
