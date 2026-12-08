<!-- Mobiles Menü (unter md). Button: zwei Striche, geöffnet wölben sie sich zu einem Ring mit × darin.
     Paneel: dunkle „Schatulle“ (werktisch), öffnet sich als Kreis aus dem Ring-Button heraus (clip-path),
     die Trennlinien zeichnen sich, die Menüpunkte steigen aus einer Maske; dabei rieseln Blattgold-Flocken (Zierde, aria-hidden).
     Barrierefrei: Button mit aria-expanded/aria-controls, Esc schließt und gibt den Fokus zurück, offen ist der Rest der Seite inert (Fokusfalle),
     „Bewegung reduzieren“ → sofort offen/zu, keine Flocken. Liegt im <header>, damit Logo, Termin-Button und Menü-Button erreichbar bleiben. -->
<script setup lang="ts">
import { gsap } from 'gsap'

const props = defineProps<{ links: { href: string, label: string }[] }>()
const offen = ref(false)
const btn = ref<HTMLButtonElement>()
const paneel = ref<HTMLElement>()
const icon = ref<SVGSVGElement>()
const flocken = ref<HTMLElement>()
let tl: gsap.core.Timeline | undefined
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Fokusfalle: alles außer der Kopfzeile ist inert, solange das Menü offen ist
function sperren(an: boolean) {
  const header = btn.value?.closest('header')
  header?.parentElement && [...header.parentElement.children].forEach(el => { if (el !== header) (el as HTMLElement).inert = an })
  const skip = header?.querySelector<HTMLElement>('a[href="#inhalt"]'); if (skip) skip.inert = an   // Ziel (main) ist gesperrt
  document.documentElement.style.overflow = an ? 'hidden' : ''
}

// Zwei Striche → wölben sich (oberer nach oben, unterer nach unten) zu einem Ring, darin zeichnet sich das ×.
// Gleiche Pfadstruktur (je zwei Bézier-Kurven) in beiden Zuständen, damit GSAP die Form stufenlos überblenden kann.
const STRICH = ['M3 9C6 9 9 9 12 9C15 9 18 9 21 9', 'M3 15C6 15 9 15 12 15C15 15 18 15 21 15']
const BOGEN = ['M3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12', 'M3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12']   // Kreis r 9
function iconAnim(auf: boolean, sofort: boolean) {
  const svg = icon.value; if (!svg) return
  const st = svg.querySelectorAll('.strich'), x = svg.querySelectorAll('.x'), d = sofort ? 0 : 1
  gsap.killTweensOf([...st, ...x])
  if (auf) {
    st.forEach((e, i) => gsap.to(e, { attr: { d: BOGEN[i]! }, duration: 0.45 * d, ease: 'power3.inOut' }))
    gsap.to(x, { strokeDashoffset: 0, duration: 0.25 * d, ease: 'power2.out', delay: 0.35 * d, stagger: 0.08 * d })
  } else {
    gsap.to(x, { strokeDashoffset: 9, duration: 0.18 * d, ease: 'power2.in' })
    st.forEach((e, i) => gsap.to(e, { attr: { d: STRICH[i]! }, duration: 0.45 * d, ease: 'power3.inOut', delay: 0.1 * d }))
  }
}

// Blattgold: unregelmäßige, zerknitterte Flocken fallen aus dem Scharnier, bleiben kurz liegen und verblassen
function blattgold() {
  const box = flocken.value, p = paneel.value; if (!box || !p) return
  box.replaceChildren()
  const w = p.clientWidth, h = p.clientHeight
  for (let i = 0; i < 16; i++) {
    const f = document.createElement('span'), s = 6 + Math.random() * 14, n = 6 + (Math.random() * 3 | 0)
    const pts = [...Array(n)].map((_, k) => { const a = k / n * Math.PI * 2, r = 35 + Math.random() * 15; return `${50 + Math.cos(a) * r}% ${50 + Math.sin(a) * r}%` })
    Object.assign(f.style, { width: s + 'px', height: s * (0.6 + Math.random() * 0.5) + 'px', clipPath: `polygon(${pts.join(',')})`, left: Math.random() * w + 'px' })
    box.appendChild(f)
    const ziel = h * (0.15 + Math.random() * 0.8), dauer = 1.4 + Math.random() * 1
    gsap.timeline({ delay: 0.15 + Math.random() * 0.5 })
      .fromTo(f, { y: -20, rotation: Math.random() * 180, rotationX: 0, opacity: 0 }, { opacity: 1, duration: 0.2 }, 0)
      .to(f, { y: ziel, x: (Math.random() - 0.5) * 80, rotation: '+=' + (Math.random() * 360 - 180), rotationX: 360 + Math.random() * 360, duration: dauer, ease: 'power1.out' }, 0)
      .to(f, { opacity: 0, duration: 1.2, ease: 'power1.in' }, dauer + 0.6)
  }
}

// Kreis-Maske mit Mittelpunkt im Menü-Button (liegt über dem Paneel, daher y negativ); Radius reicht bis in die fernste Ecke
function kreis() {
  const p = paneel.value!, b = btn.value!.getBoundingClientRect(), r = p.getBoundingClientRect()
  const x = b.left + b.width / 2 - r.left, y = b.top + b.height / 2 - r.top
  return { x, y, start: b.width / 2, radius: Math.hypot(Math.max(x, r.width - x), r.height - y) }
}
const maske = (p: HTMLElement, k: ReturnType<typeof kreis>, r: number) => { p.style.clipPath = `circle(${Math.max(0, r)}px at ${k.x}px ${k.y}px)` }

// Öffnen mit leichtem Ausholen – entspricht cubic-bezier(.04,-.1,.29,.98): erst minimal zusammenziehen, dann aufgehen
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  return (x: number) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(m, x1, x2) < x) lo = m; else hi = m } return f((lo + hi) / 2, y1, y2) }
}
const ausholen = bezier(0.04, -0.1, 0.29, 0.98)

async function oeffnen() {
  if (offen.value) return
  offen.value = true
  await nextTick()
  const p = paneel.value!, header = btn.value!.closest('header')!
  p.style.height = `calc(100dvh - ${header.offsetHeight}px)`
  sperren(true)
  const sofort = reduce()
  iconAnim(true, sofort)
  tl?.kill()
  const q = (s: string) => p.querySelectorAll(s)
  if (sofort) { gsap.set(p, { clearProps: 'clipPath' }); gsap.set(q('[data-rein],[data-zeile],[data-nr],[data-linie]'), { clearProps: 'all' }) }
  else {
    // Kreis wächst aus dem Ring-Button und füllt den Bildschirm
    const k = kreis(), o = { r: k.start }
    maske(p, k, o.r)
    tl = gsap.timeline()
      .to(o, { r: k.radius, duration: 1, ease: ausholen, onUpdate: () => maske(p, k, o.r) }, 0)
      // Trennlinien zeichnen sich, Menüpunkte steigen aus der Maske, Nummern folgen
      .fromTo(q('[data-linie]'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.inOut', stagger: 0.07 }, 0.3)
      .fromTo(q('[data-zeile]'), { yPercent: 115, rotation: 4 }, { yPercent: 0, rotation: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07 }, 0.38)
      .fromTo(q('[data-nr]'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', stagger: 0.07 }, 0.6)
      .fromTo(q('[data-rein]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.75)
    blattgold()
  }
  p.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
}

function schliessen(fokusZurueck = true) {
  if (!offen.value) return
  const p = paneel.value!
  const fertig = () => { offen.value = false; flocken.value?.replaceChildren() }
  sperren(false)
  iconAnim(false, reduce())
  tl?.kill()
  if (reduce()) fertig()
  else {
    const k = kreis(), o = { r: k.radius }
    tl = gsap.timeline({ onComplete: fertig })
      .to(p.querySelectorAll('[data-zeile]'), { yPercent: -115, duration: 0.18, ease: 'power2.in', stagger: 0.02 }, 0)
      .to(p.querySelectorAll('[data-nr],[data-rein]'), { opacity: 0, duration: 0.12 }, 0)
      .to(o, { r: 0, duration: 0.28, ease: 'power3.in', onUpdate: () => maske(p, k, o.r) }, 0.04)
  }
  if (fokusZurueck) btn.value?.focus()
}

const umschalten = () => (offen.value ? schliessen() : oeffnen())
const taste = (e: KeyboardEvent) => { if (e.key === 'Escape' && offen.value) { e.preventDefault(); schliessen() } }
let mq: MediaQueryList | undefined
const breit = () => { if (mq?.matches) schliessen(false) }   // Wechsel auf Desktop-Breite → Menü zu
onMounted(() => {
  document.addEventListener('keydown', taste)
  mq = matchMedia('(min-width: 48rem)'); mq.addEventListener('change', breit)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', taste); mq?.removeEventListener('change', breit)
  if (offen.value) sperren(false)
})
</script>

<template>
  <button
    ref="btn" type="button"
    class="-mr-2 grid size-11 cursor-pointer place-items-center rounded text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
    aria-label="Menü" :aria-expanded="offen" aria-controls="mobilmenue" @click="umschalten"
  >
    <svg ref="icon" class="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
      <path class="strich" :d="STRICH[0]" />
      <path class="strich" :d="STRICH[1]" />
      <path class="x" d="M9 9l6 6" stroke-dasharray="9" stroke-dashoffset="9" />
      <path class="x" d="M15 9l-6 6" stroke-dasharray="9" stroke-dashoffset="9" />
    </svg>
  </button>

  <div class="pointer-events-none absolute inset-x-0 top-full md:hidden">
    <div
      v-show="offen" id="mobilmenue" ref="paneel"
      class="werktisch pointer-events-auto relative flex flex-col overflow-y-auto overscroll-contain bg-(--vg-ink) px-5 pt-10 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.5rem))] text-ink"
    >
      <div ref="flocken" class="menue-flocken pointer-events-none absolute inset-0 overflow-hidden perspective-[600px]" aria-hidden="true" />
      <nav class="relative" aria-label="Hauptnavigation">
        <ul role="list" class="m-0 list-none p-0">
          <li v-for="(l, i) in props.links" :key="l.label" class="relative m-0">
            <a
              :href="l.href"
              class="flex min-h-11 items-baseline gap-4 py-4 font-display text-[clamp(2.25rem,10vw,2.75rem)] leading-none text-ink no-underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              @click="schliessen(false)"
            ><span data-nr class="font-mono text-overline tracking-[.12em] text-muted" aria-hidden="true">0{{ i + 1 }}</span><span class="-mb-[.18em] inline-flex overflow-hidden pb-[.18em]"><span data-zeile class="inline-block origin-bottom-left">{{ l.label }}</span></span></a>
            <span data-linie class="absolute inset-x-0 bottom-0 h-px origin-left bg-white/15" aria-hidden="true" />
          </li>
        </ul>
      </nav>
      <div data-rein class="relative mt-auto pt-10">
        <p class="mt-0 mb-5 text-center"><UiKonfiguratorLink @click="schliessen(false)" /></p>
        <a
          href="#termin"
          class="flex min-h-12 items-center justify-center rounded bg-paper-100 px-6 text-spec font-semibold tracking-[.16em] text-(--vg-ink) uppercase no-underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
          @click="schliessen(false)"
        >Termin buchen</a>
        <p class="mt-5 mb-0 text-center text-small">Goldschmiede in Burgdorf &amp; Burgwedel bei Hannover</p>
      </div>
    </div>
  </div>
</template>

<style>
.menue-flocken span {
  position: absolute; top: 0;
  background: linear-gradient(135deg, var(--vg-gold-100) 0%, var(--vg-erz-300) 35%, var(--vg-erz-500) 65%, var(--vg-gold-700) 100%);
  will-change: transform, opacity;
}
</style>
