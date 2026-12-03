<!-- Seitenübergang „Ring-Dreh“ (Styleguide: Bewegung.md · components/RingUebergang.md).
     In der Mitte dreht sich der Lieblingsring (useLieblingsring → lib/ringDreh.js) genau einmal um die Hochachse.
     Mit View Transitions (app.viewTransition in nuxt.config): Die alte Seite verschwindet kleiner werdend im Ring, die neue wächst aus ihm heraus.
       Der Browser friert die alte Seite als Bild ein (Kopfzeile, 3D-Canvas bleiben, wo sie sind); die Zoom-Keyframes stehen unten im <style>.
       Der Ring trägt einen eigenen view-transition-name und bleibt dadurch live über beiden Seiten.
     Ohne View Transitions (ältere Browser): Rückfall über die Vue-Übergangs-Hooks (useRingUebergang) – Quarzfläche blendet über, Ring dreht sich.
     Ohne WebGL: nur Zoom bzw. Überblendung. Dekorativ: aria-hidden. -->
<script setup lang="ts">
import { gsap } from 'gsap'

const aktiv = ref(false)
const mitFlaeche = ref(true)   // Quarzfläche nur im Rückfall; mit View Transitions übernimmt der Browser den Grund
const flaeche = ref<HTMLElement | null>(null)
const buehne = ref<HTMLElement | null>(null)

// Ruhelage wie im Produktfoto: leicht gedreht, die Gravur innen links sichtbar
const RUHE = -0.95
const DREHUNG = 0.9
const s = { yaw: RUHE }
type Ring = { zeichnen: (yaw: number) => void, groesse: () => void, form: (id: string) => void, fertig: Promise<void>, aufraeumen: () => void }
const { id: lieblingsring } = useLieblingsring()
let ring: Ring | null = null
let ohneWebgl = false

async function ringHolen() {
  if (ring || ohneWebgl || !buehne.value) return ring
  try {
    const { erstelleRingDreh } = await import('~/lib/ringDreh.js')
    ring = erstelleRingDreh(buehne.value, { form: lieblingsring.value }) as Ring
  } catch { ohneWebgl = true }
  return ring
}

const zeichnen = () => ring?.zeichnen(s.yaw)
let tl: gsap.core.Timeline | null = null
let drehung: Promise<void> = Promise.resolve()
let notbremse: ReturnType<typeof setTimeout> | undefined

function starten(flaecheAn: boolean) {
  tl?.kill()
  ring?.form(lieblingsring.value)
  ring?.groesse()
  s.yaw = RUHE
  mitFlaeche.value = flaecheAn
  aktiv.value = true
  gsap.ticker.add(zeichnen)
}
function beenden() {
  aktiv.value = false
  gsap.ticker.remove(zeichnen)
}

/* ---------- View Transition: Nuxt startet sie beim Seitenwechsel, wir hängen nur den Ring dazu ---------- */
async function mitViewTransition(t: ViewTransition) {
  await ringHolen()
  starten(false)
  gsap.set(buehne.value, { opacity: 0, scale: 0.85 })
  // Erst wenn der Browser beide Seiten erfasst hat, laufen die Zoom-Keyframes – dann startet auch der Ring.
  // Der Ring blendet etwas nach der View Transition aus – erst wenn beides fertig ist, verschwindet die Bühne.
  const ringFertig = t.ready.then(() => new Promise<void>((fertig) => {
    tl = gsap.timeline({ onComplete: () => fertig() })
      .to(buehne.value, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' }, 0)
      .to(s, { yaw: RUHE - Math.PI * 2, duration: DREHUNG, ease: 'power3.inOut' }, 0)
      .to(buehne.value, { opacity: 0, scale: 1.08, duration: 0.2, ease: 'power2.in' }, DREHUNG - 0.05)
  }))
  Promise.allSettled([t.finished, ringFertig]).then(beenden)
}

/* ---------- Rückfall ohne View Transitions (Vue-Hooks über useRingUebergang) ---------- */
async function schliessen() {
  await ringHolen()
  starten(true)
  let gedreht!: () => void
  drehung = new Promise<void>(r => (gedreht = r))
  await new Promise<void>((verdeckt) => {
    tl = gsap.timeline()
      .fromTo(flaeche.value, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out', onComplete: () => verdeckt() })
      .fromTo(buehne.value, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }, 0)
      .to(s, { yaw: RUHE - Math.PI * 2, duration: DREHUNG, ease: 'power3.inOut', onComplete: () => gedreht() }, 0)
  })
  clearTimeout(notbremse)
  notbremse = setTimeout(oeffnen, 6000)
}

function oeffnen() {
  clearTimeout(notbremse)
  if (!aktiv.value) return
  // Erst die Drehung zu Ende, dann zwei Frames (Nuxt scrollt nach oben), dann zeigt sich die neue Seite
  drehung.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    tl?.kill()
    tl = gsap.timeline({ onComplete: beenden })
      .to(buehne.value, { opacity: 0, scale: 0.92, duration: 0.2, ease: 'power2.in' })
      .to(flaeche.value, { opacity: 0, duration: 0.3, ease: 'power1.inOut' }, 0.05)
  })))
}

const neuGroesse = () => { if (aktiv.value) ring?.groesse() }
const nuxtApp = useNuxtApp()
let abmelden: (() => void) | undefined
onMounted(() => {
  registriereRingBlende({ schliessen, oeffnen })
  abmelden = nuxtApp.hook('page:view-transition:start', mitViewTransition)
  addEventListener('resize', neuGroesse)
  // Ring im Leerlauf vorbereiten (Shader, Licht), damit der erste Klick nicht ruckelt
  const vorbereiten = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ringHolen() }
  if ('requestIdleCallback' in window) requestIdleCallback(vorbereiten, { timeout: 4000 })
  else setTimeout(vorbereiten, 2000)
})
onBeforeUnmount(() => {
  registriereRingBlende(null)
  abmelden?.()
  removeEventListener('resize', neuGroesse)
  gsap.ticker.remove(zeichnen)
  tl?.kill()
  clearTimeout(notbremse)
  ring?.aufraeumen(); ring = null
})
</script>

<template>
  <div
    ref="flaeche"
    class="ring-uebergang fixed inset-0 z-50 grid place-items-center"
    :class="[aktiv ? 'visible' : 'invisible', mitFlaeche ? 'pointer-events-auto bg-paper-100 opacity-0' : 'pointer-events-none']"
    aria-hidden="true"
  >
    <div ref="buehne" class="size-[min(60vmin,30rem)] opacity-0" />
  </div>
</template>

<style>
/* View Transition „Ring-Dreh“: alte Seite verschwindet im Ring, neue wächst aus ihm heraus.
   RING_ZOOM ≈ Größe des Ringlochs im Verhältnis zum Bildschirm. Zeiten passend zur Ringdrehung (0.9 s): hinein 0–0.35 s, dazwischen dreht sich der Ring kurz allein, heraus 0.5–0.9 s. */
.ring-uebergang { view-transition-name: vg-ring; }
::view-transition { background: var(--vg-paper-100); }
::view-transition-old(root) { animation: vg-ring-hinein .35s cubic-bezier(.5, 0, .9, .5) both; transform-origin: 50% 50%; }
::view-transition-new(root) { animation: vg-ring-heraus .4s cubic-bezier(.1, .5, .3, 1) .5s both; transform-origin: 50% 50%; }
/* Ring: keine Browser-Animation – er ist live und wird von GSAP bewegt; das eingefrorene alte Bild des Rings wird nicht gebraucht */
::view-transition-group(vg-ring), ::view-transition-new(vg-ring) { animation: none; }
::view-transition-old(vg-ring) { display: none; }
/* Zoom und Ausblenden getrennt: Die Seite bleibt sichtbar, solange sie schrumpft, und verschwindet erst im Ring – beim Auftauchen umgekehrt */
@keyframes vg-ring-hinein { 0% { opacity: 1; transform: scale(1); } 65% { opacity: 1; } 100% { opacity: 0; transform: scale(.15); } }
@keyframes vg-ring-heraus { 0% { opacity: 0; transform: scale(.15); } 30% { opacity: 1; } 100% { opacity: 1; transform: scale(1); } }
</style>
