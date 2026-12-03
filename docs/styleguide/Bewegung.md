# Bewegung & Details

Alle Animationen laufen mit **GSAP 3** (seit 3.13 inkl. SplitText, DrawSVG und aller Plugins kostenlos) – in Nuxt als Client-Plugin.

## Grundregeln

- **Einmal beim Erscheinen.** Jede Animation läuft einmal, wenn das Element ins Bild scrollt (`ScrollTrigger`, `once: true`), und bleibt dann stehen.
- **Kurven & Dauer sind Startwerte, keine Vorschrift** – sie werden im Prozess am echten Material feinjustiert:

  | Idee | Startwert |
  |---|---|
  | Hover | ~0.35 s |
  | Text erscheint | ~0.9 s, `power3.out` |
  | Bild öffnet sich | ~1.2 s, `power4.inOut` |
  | Skizze zeichnet | ~3 s gesamt |

- **„Bewegung reduzieren“ (Reduced Motion)** – iPhone, Mac, Windows und Android haben eine Systemeinstellung, mit der Menschen Animationen abschalten (z. B. bei Schwindel, Migräne, Konzentrationsproblemen). Browser melden das der Website. Unsere Regel: **Ist sie aktiv, steht alles sofort fertig da** – gleiche Inhalte, nur ohne Bewegung. Technisch: alle Animationen in `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`.
- **Performance:** nur `transform`, `opacity`, `clip-path`, Strichlängen animieren.

## Nuxt-Setup

```ts
// plugins/gsap.client.ts
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin)
export default defineNuxtPlugin(() => ({ provide: { gsap, ScrollTrigger, SplitText } }))
```

```ts
// composables/useReveal.ts – Kontext pro Komponente, beim Unmount aufräumen
export function useReveal(root: Ref<HTMLElement | null>, setup: (mm: gsap.MatchMedia) => void) {
  const { $gsap } = useNuxtApp()
  let mm: gsap.MatchMedia
  onMounted(() => { mm = $gsap.matchMedia(root.value!); setup(mm) })
  onBeforeUnmount(() => mm?.revert())
}
```

## Muster

### Goldlinie (Feilenstrich) – Links & Navigation
Reines CSS, funktioniert bei Hover **und** Tastaturfokus. Rein von links, raus nach rechts.
```css
.vg-link{background:linear-gradient(var(--gold-400),var(--gold-400)) no-repeat 100% 100%/0 2px;transition:background-size .35s}
.vg-link:hover,.vg-link:focus-visible{background-position:0 100%;background-size:100% 2px}
```

### Entwurfsskizze – Signatur
Inline-SVG einer Ringskizze; Striche zeichnen sich nacheinander (DrawSVG), dann erscheinen handschriftliche Notizen.
```ts
gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%', once: true } })
  .from(svg.querySelectorAll('.sk-aux *'),  { drawSVG: 0, duration: .8, stagger: .1 })
  .from(svg.querySelectorAll('.sk-main *'), { drawSVG: 0, duration: 1.1, stagger: .12 }, '-=.3')
  .from(svg.querySelectorAll('.sk-note text'), { autoAlpha: 0, y: 6, stagger: .2 }, '-=.2')
```
**Skizzen generieren:** echte Entwürfe scannen und nachzeichnen lassen (Illustrator/Inkscape „Bild nachzeichnen“) oder aus dem CAD als Linien exportieren (DXF → SVG). Jede so erzeugte SVG läuft mit demselben Code.

### Headline-Reveal
```ts
SplitText.create('.js-split', { type: 'lines', mask: 'lines', aria: 'auto', autoSplit: true,
  onSplit: s => gsap.from(s.lines, { yPercent: 110, duration: .9, stagger: .08, ease: 'power3.out',
    scrollTrigger: { trigger: s.lines[0], start: 'top 80%', once: true } }) })
```

### Bild-Reveal
```ts
gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
  .fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power4.inOut' })
  .from(el.querySelector('img'), { scale: 1.15, duration: 1.6, ease: 'power3.out' }, 0)
```

### Siegel (rundes Text-Badge)
Dreht sich mit dem Scrollen – kein Dauer-Loop.
```ts
gsap.to('.vg-seal svg', { rotation: 360, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .6 } })
```

### Zähler
Echte Zahl steht im HTML (SEO, Screenreader); JS zählt nur visuell hoch.
```ts
const o = { v: 1900 }
gsap.to(o, { v: 1955, duration: 1.6, snap: { v: 1 }, onUpdate: () => (el.textContent = String(o.v)),
  scrollTrigger: { trigger: el, once: true } })
```

### Prozess-Linie (Idee)
Goldlinie zwischen den Schritten, an den Scroll gekoppelt – nur falls eine Seite den Ablauf erklären muss.
```ts
gsap.fromTo('.vg-steps__line', { scaleX: 0 }, { scaleX: 1, ease: 'none',
  scrollTrigger: { trigger: '.vg-steps', start: 'top 70%', end: 'bottom 50%', scrub: true } })
```

### Seitenübergang „Ring-Dreh“
Die alte Seite verschwindet kleiner werdend im Ring, der Lieblingsring dreht sich einmal, die neue Seite wächst aus ihm heraus (View Transitions) – Komponente `RingUebergang`, Details dort. ~0,9 s gesamt (deutlich länger wirkt die Website langsam); bei „Bewegung reduzieren“ gar nicht.

## Signatur-Idee: Ring-Reise (Prototyp)

Ein 3D-Ehering wandert scrollgesteuert durch die Startseite, legt sich in jeder Sektion hin und bekommt dort die passende Gravur – Komponente `RingReise`.

| Frage | Einschätzung |
|---|---|
| Machbar? | Ja – Prototyp läuft (Three.js + Scroll-Fortschritt + Canvas-Gravur). Grab&Go nutzt dasselbe Prinzip: fixierte WebGL-Ebene über einer normalen Nuxt-Seite. |
| Nuxt | `<ClientOnly>`-Komponente, Three.js per Lazy Import; alternativ TresJS (Three.js für Vue). |
| Modell | Aus Vollgolds CAD als GLB exportieren – dann ist es *ihr* Ring, nicht ein generischer. |
| Gravur | Prototyp: Canvas-Textur. Für mehr Realismus: zusätzlich Normal-Map aus derselben Canvas (Vertiefung mit Lichtkante). |
| Kosten | Größter Einzelposten der Website: Modell, Licht/Material, Scroll-Choreografie, Mobil-Fallback, Tests auf echten Geräten. |
| Risiken | Ladezeit (LCP) und Akku auf Mobilgeräten → nur auf der Startseite, lazy, mit Fallback. Inhalte nie nur im Ring. |
| SEO/A11y | Neutral: Text bleibt HTML, Canvas `aria-hidden`, „Bewegung reduzieren“ = Ring springt statt fliegt. |

## Inhaltsideen

| Idee | Entscheidung | Umsetzung |
|---|---|---|
| Rundes Text-Badge | ✅ | `Siegel` |
| Ideen-Seiten „Ringe mit Geschichte“ | ✅ | Eigene Seiten je Motiv: Fingerabdruck, Herzschlag, Koordinaten, Berge, Pfote – mit `Entwurfsskizze` |
| Materialübersicht | ✅ | `Materialkarte` |
| Altgold einschmelzen / Familiengold | ✅ | `VorherNachher` |
| Ratgeber (Ringgröße, Legierung, Profile) | ✅ | Blog + `Ringprofile` + `Materialkarte` |
| Prozess in 4 Schritten | 💡 Idee | `Prozess` |
| Ring-Reise über die Startseite | 🧪 Prototyp | `RingReise` |
| Nummerierte Leistungen | ❌ | – |
| „Juwelier vs. Goldschmiede“ | ❌ | Unterschwellig über Familiengold & Bildsprache |
| Schlagwort-Laufband | ❌ | – |
