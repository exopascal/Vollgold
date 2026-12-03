<!-- Mobiles Menü (unter md). Button: zwei Striche, geöffnet wölben sie sich zu einem Ring mit × darin.
     Paneel: dunkle „Schatulle“ (werktisch), klappt am Scharnier unter der Kopfzeile auf; dabei rieseln Blattgold-Flocken (Zierde, aria-hidden).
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
  if (sofort) { gsap.set(p, { clearProps: 'transform,opacity' }); gsap.set(p.querySelectorAll('[data-rein]'), { clearProps: 'all' }) }
  else {
    tl = gsap.timeline()
      .fromTo(p, { rotationX: -88, opacity: 0.4 }, { rotationX: 0, opacity: 1, duration: 0.75, ease: 'power3.out' })
      .fromTo(p.querySelectorAll('[data-rein]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.06 }, 0.3)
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
  else tl = gsap.timeline({ onComplete: fertig }).to(p, { rotationX: -88, opacity: 0, duration: 0.4, ease: 'power2.in' })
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

  <div class="pointer-events-none absolute inset-x-0 top-full perspective-[1400px] md:hidden">
    <div
      v-show="offen" id="mobilmenue" ref="paneel"
      class="werktisch pointer-events-auto relative flex origin-top flex-col overflow-y-auto overscroll-contain bg-(--vg-ink) px-5 pt-10 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.5rem))] text-ink backface-hidden"
    >
      <div ref="flocken" class="menue-flocken pointer-events-none absolute inset-0 overflow-hidden perspective-[600px]" aria-hidden="true" />
      <nav class="relative" aria-label="Hauptnavigation">
        <ul role="list" class="m-0 list-none p-0">
          <li v-for="(l, i) in props.links" :key="l.label" data-rein class="m-0 border-b border-white/15">
            <a
              :href="l.href"
              class="flex min-h-11 items-baseline gap-4 py-4 font-display text-[clamp(2.25rem,10vw,2.75rem)] leading-none text-ink no-underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              @click="schliessen(false)"
            ><span class="font-mono text-overline tracking-[.12em] text-muted" aria-hidden="true">0{{ i + 1 }}</span><span>{{ l.label }}</span></a>
          </li>
        </ul>
      </nav>
      <div data-rein class="relative mt-auto pt-10">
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
