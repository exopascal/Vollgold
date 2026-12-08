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
    <div class="hs__sticky sticky top-0 z-2 h-lvh touch-pan-y overflow-hidden pb-(--bar)">
      <div class="hs__track flex h-full w-[300%] will-change-transform">
        <!-- --hs-pt (mobil): aus ringReise.js, für alle Stationen gleich – das Label steht überall auf derselben Höhe -->
        <section
          v-for="(s, i) in stations || []" :key="i" :data-station="i"
          class="hs__panel flex h-full w-1/3 items-end px-5 pb-[calc(3.5rem+env(safe-area-inset-bottom))] max-md:[&[style*=--hs-pt]]:items-start max-md:[&[style*=--hs-pt]]:pt-(--hs-pt) max-md:[&[style*=--hs-pt]]:pb-0 md:items-center md:px-gutter md:py-16"
        >
          <!-- Rahmen als Wrapper statt md:px-rahmen: Prozent-Padding bezöge sich hier auf den 300 % breiten Track -->
          <div class="mx-auto w-full max-w-(--rahmen)"><UiStationText :eyebrow="s.eyebrow || ''"><h2><UiBetont :text="s.headline" /></h2><p>{{ s.text }}</p><div class="flex flex-wrap gap-x-6 gap-y-2"><UiTextLink v-if="s.link" href="#">{{ s.link }}</UiTextLink><UiKonfiguratorLink v-if="s.konfigurator" :text="s.konfigurator" /></div></UiStationText></div>
        </section>
      </div>
      <UiMetalSwitch />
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
