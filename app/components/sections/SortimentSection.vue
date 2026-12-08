<!-- Sortiment: vertikal scrollen schiebt drei Stationen seitlich. Der Ring rollt durch und verwandelt sich:
     Eheringpaar → Verlobungsringe (gekordelt + klassisch) → Unikatschmuck. Produktraster folgen auf den Unterseiten (SEO Do-Intent).
     Hooks für lib/ringReise.js: #sortiment, `hs__sticky`, `hs__track`, `hs__panel`. -->
<script setup lang="ts">
// Texte: content/index.md → abschnitte.sortiment (genau drei Stationen – die Ring-Reise rechnet mit drei)
// konfigurator: Linktext zum Ring-Konfigurator (zweiter Link unter dem ersten, derzeit nur bei Eheringe)
defineProps<{ stations?: Array<{ eyebrow?: string, headline: string, text?: string, link?: string, konfigurator?: string }> }>()
</script>

<template>
  <div id="sortiment" class="hs relative scroll-mt-[-6rem] h-[500vh] bg-white [--sec:var(--color-white)]" role="region" aria-label="Sortiment">
    <!-- Mobil: normale Spalte, mittig im sicher sichtbaren Bereich (100svh): Ringfläche → Material-Switch → Text. 1rem Luft unter der Kopfzeile und unten.
         --hs-kopf (Höhe der fixen Kopfzeile) und --hs-ring (Ringhöhe) setzt ringReise.js; den Ring stellt es auf die Mitte von .hs__ring-flaeche.
         safe center: wird es zu eng, läuft der Inhalt unten über statt unter die Kopfzeile. Desktop: Text links, Ring rechts (ringReise.js). -->
    <div class="hs__sticky sticky top-0 z-2 h-lvh touch-pan-y overflow-hidden max-md:flex max-md:flex-col max-md:[justify-content:safe_center] max-md:pt-[calc(var(--hs-kopf,4.5rem)+1rem)] max-md:pb-[calc(1rem+var(--bar)+env(safe-area-inset-bottom))] md:pb-(--bar)">
      <!-- Ringfläche (nur mobil, leer – der Ring kommt aus dem Canvas). pt: Platz für den Zieh-Hinweis über dem Ring.
           Wird es eng (niedriges Display, beide Browserleisten), schrumpft nur sie (bis 60 %) – ringReise.js verkleinert den Ring passend. -->
      <div class="hs__ring flex min-h-0 shrink flex-col pt-9 md:hidden" aria-hidden="true"><div class="hs__ring-flaeche h-[var(--hs-ring,36lvh)] min-h-[calc(var(--hs-ring,36lvh)*.6)] shrink" /></div>
      <UiMetalSwitch />
      <div class="hs__track flex w-[300%] shrink-0 will-change-transform max-md:mt-2 md:h-full">
        <section
          v-for="(s, i) in stations || []" :key="i" :data-station="i"
          class="hs__panel flex w-1/3 items-start px-5 md:h-full md:items-center md:px-gutter md:py-16"
        >
          <!-- Rahmen als Wrapper statt md:px-rahmen: Prozent-Padding bezöge sich hier auf den 300 % breiten Track -->
          <div class="mx-auto w-full max-w-(--rahmen)"><UiStationText :eyebrow="s.eyebrow || ''"><h2><UiBetont :text="s.headline" /></h2><p>{{ s.text }}</p><div class="flex flex-wrap gap-x-6 gap-y-2"><UiTextLink v-if="s.link" href="#">{{ s.link }}</UiTextLink><UiKonfiguratorLink v-if="s.konfigurator" :text="s.konfigurator" /></div></UiStationText></div>
        </section>
      </div>
      <!-- Ring drehen per Tastatur (Alternative zum Ziehen, WCAG 2.5.7): unsichtbar wie der Skip-Link, erscheint erst, wenn ein Button den Fokus hat.
           Hook für ringReise.js: [data-dreh] = Drehrichtung. Bei „Bewegung reduzieren“ dreht nichts → ausgeblendet. -->
      <div class="sr-only z-3 flex gap-2 rounded bg-paper-100 p-1.5 shadow-lift focus-within:not-sr-only focus-within:absolute focus-within:bottom-[calc(1.5rem+var(--bar))] focus-within:left-1/2 focus-within:-translate-x-1/2 motion-reduce:hidden" role="group" aria-label="Ring drehen">
        <button v-for="d in [{ r: -1, l: 'Ring nach links drehen', z: '↺' }, { r: 1, l: 'Ring nach rechts drehen', z: '↻' }]" :key="d.r" type="button" :data-dreh="d.r" class="flex min-h-11 cursor-pointer items-center gap-2 rounded px-4 font-semibold text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink">
          <span aria-hidden="true">{{ d.z }}</span>{{ d.l }}
        </button>
      </div>
    </div>
  </div>
</template>
