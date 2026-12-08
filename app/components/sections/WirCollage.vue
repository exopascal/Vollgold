<!-- Collage unter Sarah & Sascha („Wir“, Startseite): bis zu drei Bilder mit Notiz und Pfeil zum Bild. Texte + Bilder: content/index.md → abschnitte.info.collage.
     Desktop (ab lg) als gesetzte Komposition im 12er-Raster (nach Entwurf):
       1 · Notiz links (Spalte 1–2) → Bild Spalte 3–5          (z. B. „Familienbetrieb seit drei Generationen“ → drei Generationen an der Werkbank)
       2 · Notiz links (Spalte 1–3) → Bild Spalte 4–6, tiefer  (z. B. „Seit 1955“ → Archivfoto)
       3 · Bild Spalte 8–10, noch tiefer, Notiz darunter mit Pfeil nach oben (z. B. „2 Goldschmieden“)
     Ring-Reise (Desktop): Der Ring fliegt nach Sarah & Sascha nacheinander über deren Namen und die drei Notizen hier (data-rr="cnotiz", lib/ringReise.js).
       Dabei erscheint die Collage erst, wo der Ring vorbeikommt: Die Ring-Reise setzt data-rr-steuert auf die Collage und data-rr-da auf jedes Bild
       und jede Notiz (data-rr-c, data-rr-i = Nummer). Notiz schreibt sich von links auf, der Pfeil zeichnet sich, das Bild öffnet sich (Bild-Reveal).
       Ohne Ring-Reise (mobil, „Bewegung reduzieren“, kein WebGL) bleibt es beim sanften Aufsteigen (.auf).
     Mobil vorläufig: untereinander, Bild und Notiz darunter mit Pfeil nach oben (Mobil-Layout noch offen).
     Notiz-Stil: hand = Handschrift (Caveat, Mauve) · gross = Instrument Serif in Schiefer. Pfeile immer in Mauve, gezeichnet.
     Bild fehlt (src leer): Platzhalter in Quarzgrau mit dem Alt-Text – so steht die Komposition, bis das Foto geliefert ist. -->
<script setup lang="ts">
type Item = { notiz: string, stil?: 'hand' | 'gross', bild: { src?: string, alt: string, breite?: number, hoehe?: number } }
defineProps<{ items: Item[] }>()

// Raster je Position (Desktop). Index = Reihenfolge im CMS.
const BILD = ['lg:col-span-3 lg:col-start-3 lg:row-start-1', 'lg:col-span-3 lg:col-start-4 lg:row-start-2 lg:mt-[6rem]', 'lg:col-span-3 lg:col-start-8 lg:row-start-2 lg:mt-[12rem]']
const NOTIZ = ['lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:-mt-vg-m lg:self-start', 'lg:col-span-3 lg:col-start-1 lg:row-start-2 lg:mt-[6rem] lg:self-center', 'lg:col-span-3 lg:col-start-8 lg:row-start-3']
const seitlich = (i: number) => i < 2   // Notiz links neben dem Bild (Pfeil nach rechts unten); sonst darunter (Pfeil nach oben)
</script>

<template>
  <div data-rr="collage" class="relative z-2 mt-vg-xl grid gap-vg-m lg:mt-vg-l lg:grid-cols-12 lg:gap-x-vg-m lg:gap-y-0">
    <template v-for="(it, i) in items.slice(0, 3)" :key="i">
      <figure data-rr-c="bild" :data-rr-i="i" class="auf grid max-lg:mx-auto max-lg:w-full max-lg:max-w-[28rem]" :class="[BILD[i], i ? 'max-lg:mt-vg-l' : '']">
        <img
          v-if="it.bild.src"
          class="block w-full rounded"
          :src="it.bild.src" :alt="it.bild.alt" :width="it.bild.breite" :height="it.bild.hoehe"
          loading="lazy" decoding="async"
        >
        <div v-else class="grid aspect-[3/2] w-full place-items-center rounded bg-paper-200 p-vg-m text-center font-mono text-spec text-muted" role="img" :aria-label="it.bild.alt">
          Foto folgt · {{ it.bild.alt }}
        </div>
      </figure>
      <p
        data-rr="cnotiz" data-rr-c="notiz" :data-rr-i="i"
        class="auf flex flex-col items-center text-center max-lg:order-none"
        :class="[NOTIZ[i], seitlich(i) ? 'lg:flex-row lg:items-end lg:justify-end lg:gap-vg-xs lg:text-right' : 'lg:items-start lg:text-left',
                 it.stil === 'gross' ? 'gross' : 'notiz']"
      >
        <!-- Pfeil: mobil nach oben aufs Bild; ab lg seitlich hinüber (Notiz links) bzw. nach oben (Notiz unter dem Bild) -->
        <svg class="pfeil size-10 shrink-0 text-mauve-500" :class="seitlich(i) ? 'lg:order-last' : ''" viewBox="0 0 40 40" aria-hidden="true">
          <template v-if="seitlich(i)"><path class="max-lg:hidden" pathLength="1" d="M6 6c4 10 12 19 26 24" /><path class="spitze max-lg:hidden" pathLength="1" d="M24 33l9-3-4-8" /></template>
          <path :class="seitlich(i) ? 'lg:hidden' : ''" pathLength="1" d="M20 36c-6-8-6-19 0-30" /><path class="spitze" :class="seitlich(i) ? 'lg:hidden' : ''" pathLength="1" d="M13 12l7-7 6 8" />
        </svg>
        <span class="whitespace-pre-line lg:whitespace-pre">{{ it.notiz }}</span>
      </p>
    </template>
  </div>
</template>

<style scoped>
/* Handschrift-Notiz: Caveat in Mauve, nie unter 1.5rem (Styleguide) */
.notiz { font: 500 var(--vg-size-hand)/1.1 var(--vg-font-hand); color: var(--mauve) }
/* Große Notiz („Seit 1955“): Display-Schrift in Schiefer */
.gross { font-family: var(--vg-font-display); font-size: clamp(2.25rem, 3.4vw, 3.25rem); line-height: 1; color: var(--vg-ink) }
.pfeil path { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round }

/* Ring-Reise (Desktop): Die Collage erscheint Stück für Stück, wo der Ring vorbeikommt (data-rr-steuert, [data-rr-da] aus lib/ringReise.js).
   Notiz: schreibt sich von links auf (wie Handschrift) · Pfeil: zeichnet sich, danach die Spitze · Bild: öffnet sich von links (Bild-Reveal,
   ~1.2 s power4.inOut, Foto zoomt dabei leicht zurück). Rückwärts gescrollt verschwindet es wieder. Nur transform/opacity/clip-path/Strich. */
@media (prefers-reduced-motion: no-preference) {
  [data-rr-steuert] [data-rr-c] { animation: none }                       /* .auf-Scrollanimation aus – der Ring steuert */
  [data-rr-steuert] [data-rr-c="notiz"] > span { /* Handschrift ragt teils über ihre schmale Spalte hinaus → Clip-Kasten rechts großzügig */ clip-path: inset(-25% 100% -25% -10%); opacity: 0;
    transition: clip-path .9s cubic-bezier(.215, .61, .355, 1), opacity .3s }
  [data-rr-steuert] [data-rr-c="notiz"][data-rr-da] > span { clip-path: inset(-25% -60% -25% -10%); opacity: 1 }
  [data-rr-steuert] .pfeil path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .5s cubic-bezier(.65, 0, .35, 1) }
  [data-rr-steuert] [data-rr-da] .pfeil path { stroke-dashoffset: 0; transition-delay: .45s }
  [data-rr-steuert] [data-rr-da] .pfeil .spitze { transition-delay: .85s; transition-duration: .3s }
  [data-rr-steuert] [data-rr-c="bild"] { clip-path: inset(0 100% 0 0); transition: clip-path 1.2s cubic-bezier(.77, 0, .175, 1) }
  [data-rr-steuert] [data-rr-c="bild"] > * { transform: scale(1.15); transition: transform 1.6s cubic-bezier(.215, .61, .355, 1) }
  [data-rr-steuert] [data-rr-c="bild"][data-rr-da] { clip-path: inset(0); transition-delay: .25s }
  [data-rr-steuert] [data-rr-c="bild"][data-rr-da] > * { transform: none; transition-delay: .25s }
}
</style>
