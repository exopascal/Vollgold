<!-- Laufband zwischen Hero und Werktisch: echte Kundenstimmen laufen endlos durch. Texte aus content/index.md (ticker), pflegbar in Nuxt Studio.
     Als Feedback erkennbar durch das feste Label links („Euer Feedback ist unsere Motivation" mit großem Anführungszeichen).
     Farben nach docs/styleguide: Schrift Quarz auf Schiefer, Gold nur als Material (Anführungszeichen, Raute, Linie) – kein Gold als Schrift, kein Mauve (Funke gehört dem Hero), keine Handschrift.
     Barrierefrei: Screenreader lesen die Liste einmal (als Zitate), die laufenden Kopien sind aria-hidden.
     Hover/Fokus hält das Band an, prefers-reduced-motion zeigt es ruhig ohne Bewegung. -->
<script setup lang="ts">
const props = defineProps<{ items?: string[] }>()
const list = computed(() => props.items?.length ? props.items : [
  'Authentische, ehrliche Beratung', 'Das Auge für die kleinsten Details',
  'So viel Leidenschaft', 'Unfassbare Kompetenz', 'Super leckerer Kaffee ☕', 'So gut beraten wie selten', 'Es ging um uns und unsere Wünsche'
])
// Eine Gruppe muss breiter sein als der Bildschirm, damit beim Durchlaufen keine Lücke entsteht → Liste ggf. wiederholen
const group = computed(() => list.value.length >= 8 ? list.value : [...list.value, ...list.value])
</script>

<template>
  <!-- Dunkles Band als Übergang vom hellen Hero zum Werktisch; z-2: über der 3D-Ebene. Schmal (und bei reduzierter Bewegung): Label über dem Band -->
  <section
    class="group/tick relative z-2 flex flex-col items-stretch gap-y-3 overflow-hidden border-y border-erz-300/35 bg-ink py-[clamp(1rem,2.2vw,1.5rem)] text-paper-100 motion-safe:sm:flex-row motion-safe:sm:items-center motion-reduce:items-center motion-reduce:gap-y-4"
    aria-labelledby="tick-label"
  >
    <!-- Festes Label: macht klar, dass hier Kund:innen sprechen. „ ist Gold als Material (gesetztes Zeichen, keine Schrift), schmal auf der Grundlinie vor dem Text -->
    <p id="tick-label" class="relative z-1 flex shrink-0 items-baseline gap-1 border-erz-300/35 px-4 sm:items-center sm:gap-[.6rem] sm:pr-[clamp(1.25rem,2.5vw,2rem)] sm:pl-[clamp(1rem,3vw,2.5rem)] motion-safe:sm:border-r">
      <span class="font-display text-[2.25rem] leading-[0] text-gold-400 sm:pt-[.3em] sm:text-[clamp(3.5rem,6vw,5rem)] sm:leading-[.6]" aria-hidden="true">„</span>
      <span class="text-overline leading-[1.5] font-semibold tracking-[.18em] text-paper-100 uppercase sm:max-w-[13em]">Euer Feedback. Unsere Motivation.</span>
    </p>
    <ul class="sr-only"><li v-for="t in list" :key="t"><q>{{ t }}</q></li></ul>
    <!-- Maske: weiches Ein-/Ausblenden an den Rändern. py/-my: Platz für Unterlängen (g, p), Bandhöhe bleibt gleich -->
    <div class="-my-1 min-w-0 flex-1 overflow-hidden py-1 motion-safe:mask-[linear-gradient(90deg,transparent,#000_3rem,#000_calc(100%_-_3rem),transparent)]" aria-hidden="true">
      <div class="flex group-hover/tick:[animation-play-state:paused] motion-safe:w-max motion-safe:animate-ticker motion-reduce:justify-center">
        <div
          v-for="n in 2" :key="n" :class="{ 'motion-reduce:hidden': n > 1 }"
          class="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2 motion-reduce:px-5"
        >
          <!-- will-change (iOS Safari): jede Stimme als eigene kleine Ebene – das mehrere tausend px breite Band wird sonst in Kacheln gemalt,
               einzelne bleiben beim Laufen leer (Text mitten im Wort abgeschnitten). Ruhige Ansicht: jede Stimme nur einmal.
               Trenner: Ring als Linienzeichnung in Pyrit-Gold, Strich 1.5px wie Ringprofile; kleiner Glanzpunkt in Erz-Funkeln -->
          <span
            v-for="(t, i) in group" :key="i" :class="{ 'motion-reduce:hidden': i >= list.length }"
            class="inline-flex items-baseline font-display text-[clamp(1.25rem,2.4vw,var(--vg-size-h2))] leading-[1.1] tracking-[.005em] whitespace-nowrap will-change-transform motion-reduce:text-[clamp(1.15rem,2.4vw,1.6rem)] motion-reduce:will-change-auto"
          >{{ t }}<svg class="mx-[clamp(1.25rem,3vw,2.25rem)] h-[.7em] w-[1.05em] shrink-0 self-center overflow-visible" viewBox="0 0 24 16" focusable="false">
            <ellipse class="fill-none stroke-gold-400 stroke-[1.5px] [vector-effect:non-scaling-stroke]" cx="12" cy="9" rx="10.5" ry="6.25" />
            <ellipse class="fill-none stroke-gold-400 stroke-[1.5px] [vector-effect:non-scaling-stroke]" cx="12" cy="7.9" rx="8.4" ry="4.3" />
            <path class="fill-erz-300" d="M18.6 1.2l.55 1.75 1.75.55-1.75.55-.55 1.75-.55-1.75-1.75-.55 1.75-.55z" />
          </svg></span>
        </div>
      </div>
    </div>
  </section>
</template>
