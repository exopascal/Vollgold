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
  <section class="tick" aria-labelledby="tick-label">
    <p id="tick-label" class="tick__label">
      <span class="tick__mark" aria-hidden="true">„</span>
      <span class="tick__kicker">Euer Feedback. Unsere Motivation.</span>
    </p>
    <ul class="rr-sr"><li v-for="t in list" :key="t"><q>{{ t }}</q></li></ul>
    <div class="tick__viewport" aria-hidden="true">
      <div class="tick__track">
        <div v-for="n in 2" :key="n" class="tick__grp">
          <span v-for="(t, i) in group" :key="i" class="tick__it" :class="{ 'tick__it--dup': i >= list.length }">{{ t }}<svg class="tick__sep" viewBox="0 0 24 16" focusable="false">
            <ellipse class="tick__band" cx="12" cy="9" rx="10.5" ry="6.25" />
            <ellipse class="tick__band" cx="12" cy="7.9" rx="8.4" ry="4.3" />
            <path class="tick__glint" d="M18.6 1.2l.55 1.75 1.75.55-1.75.55-.55 1.75-.55-1.75-1.75-.55 1.75-.55z" />
          </svg></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* dunkles Band als Übergang vom hellen Hero zum Werktisch; liegt über der 3D-Ebene (z-index 2) */
.tick{position:relative;z-index:2;display:flex;align-items:center;overflow:hidden;background:var(--vg-ink);color:var(--vg-paper-100);
  border-block:1px solid color-mix(in srgb,var(--vg-erz-300) 35%,transparent);padding-block:clamp(1rem,2.2vw,1.5rem)}

/* festes Label links: macht klar, dass hier Kund:innen sprechen */
.tick__label{position:relative;z-index:1;flex-shrink:0;display:flex;align-items:center;gap:.6rem;
  margin:0;padding-inline:clamp(1rem,3vw,2.5rem) clamp(1.25rem,2.5vw,2rem);border-right:1px solid color-mix(in srgb,var(--vg-erz-300) 35%,transparent)}
.tick__mark{font:400 clamp(3.5rem,6vw,5rem)/.6 var(--vg-font-display);color:var(--vg-gold-400);padding-top:.3em}   /* Gold als Material: gesetztes Zeichen, keine Schrift */
.tick__kicker{max-width:13em;font:600 var(--vg-size-overline)/1.5 var(--vg-font-sans);letter-spacing:.18em;text-transform:uppercase;color:var(--vg-paper-100)}

/* Laufbereich mit weichem Ein-/Ausblenden an den Rändern */
.tick__viewport{flex:1;min-width:0;overflow:hidden;padding-block:.25rem;margin-block:-.25rem;   /* Platz für Unterlängen (g, p), Bandhöhe bleibt gleich */
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 3rem,#000 calc(100% - 3rem),transparent);
          mask-image:linear-gradient(90deg,transparent,#000 3rem,#000 calc(100% - 3rem),transparent)}
.tick__track{display:flex;width:max-content;animation:tick 48s linear infinite}
.tick:hover .tick__track{animation-play-state:paused}
.tick__grp{display:flex;align-items:center;flex-shrink:0}
.tick__it{display:inline-flex;align-items:baseline;white-space:nowrap;font:400 clamp(1.25rem,2.4vw,var(--vg-size-h2))/1.1 var(--vg-font-display);letter-spacing:.005em;
  will-change:transform}   /* iOS Safari: jede Stimme als eigene kleine Ebene – das mehrere tausend px breite Band wird sonst in Kacheln gemalt, einzelne bleiben beim Laufen leer (Text mitten im Wort abgeschnitten) */
/* Trenner: Ring als eigene Linienzeichnung (Schrägansicht, vorn sichtbare Schienenstärke) in Pyrit-Gold, Strich 1.5px wie Ringprofile; kleiner Glanzpunkt in Erz-Funkeln */
.tick__sep{flex-shrink:0;align-self:center;width:1.05em;height:.7em;margin-inline:clamp(1.25rem,3vw,2.25rem);overflow:visible}
.tick__band{fill:none;stroke:var(--vg-gold-400);stroke-width:1.5px;vector-effect:non-scaling-stroke}
.tick__glint{fill:var(--vg-erz-300)}
@keyframes tick{to{transform:translate3d(-50%,0,0)}}

/* schmal: Label über dem Band */
@media(max-width:640px){
  .tick{flex-direction:column;align-items:stretch;row-gap:.75rem}
  .tick__label{align-items:baseline;gap:.25rem;border-right:0;padding-inline:1rem}
  .tick__mark{font-size:2.25rem;line-height:0;padding-top:0}   /* öffnendes „ auf der Grundlinie, direkt vor dem Text */
  .tick__kicker{max-width:none}   /* Platz für eine Zeile */
}
@media(prefers-reduced-motion:reduce){
  .tick{flex-direction:column;align-items:center;row-gap:1rem}
  .tick__label{border-right:0}
  .tick__viewport{-webkit-mask-image:none;mask-image:none}
  .tick__track{animation:none;width:auto;justify-content:center}
  .tick__grp{flex-wrap:wrap;justify-content:center;flex-shrink:1;padding-inline:1.25rem;row-gap:.5rem}
  .tick__grp+.tick__grp{display:none}
  .tick__it{font-size:clamp(1.15rem,2.4vw,1.6rem);will-change:auto}
  .tick__it--dup{display:none}   /* ruhige Ansicht: jede Stimme nur einmal */
}
</style>
