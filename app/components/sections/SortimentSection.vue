<!-- Sortiment: vertikal scrollen schiebt drei Stationen seitlich. Der Ring rollt durch und verwandelt sich:
     Eheringpaar → Verlobungsringe (gekordelt + klassisch) → Unikatschmuck. Produktraster folgen auf den Unterseiten (SEO Do-Intent).
     Hooks für lib/ringReise.js: #sortiment, `hs__sticky`, `hs__track`, `hs__panel`. -->
<script setup lang="ts">
const stations = [
  { eyebrow: 'Sortiment · Eheringe', title: 'Eheringe, wie ihr ', em: 'sie', rest: ' wollt.', text: 'Gelbgold, Rosé, Platin – schlicht, bombiert oder mit Struktur. Gemeinsam entworfen, bei uns geschmiedet.', link: 'Eheringe ansehen' },
  { eyebrow: 'Sortiment · Verlobungsringe', title: 'Für die Frage aller ', em: 'Fragen.', text: 'Gekordelt oder klassisch – ein Solitär, der funkelt.', link: 'Verlobungsringe ansehen' },
  { eyebrow: 'Sortiment · Unikatschmuck', title: 'Bunt ist unsere ', em: 'Lieblingsfarbe.', text: 'Einzelstücke mit Saphir, Rubin oder Smaragd – gemeinsam entworfen, bei uns gefertigt.', link: 'Unikatschmuck ansehen' }
]
</script>

<template>
  <div id="sortiment" class="hs relative h-[500vh] bg-white [--sec:var(--color-white)]" aria-label="Sortiment">
    <div class="hs__sticky sticky top-0 z-2 h-lvh touch-pan-y overflow-hidden pb-(--bar)">
      <div class="hs__track flex h-full w-[300%] will-change-transform">
        <!-- --hs-pt (mobil): aus ringReise.js, für alle Stationen gleich – das Label steht überall auf derselben Höhe -->
        <section
          v-for="(s, i) in stations" :key="s.eyebrow" :data-station="i"
          class="hs__panel flex h-full w-1/3 items-end px-5 pb-[calc(3.5rem+env(safe-area-inset-bottom))] max-md:[&[style*=--hs-pt]]:items-start max-md:[&[style*=--hs-pt]]:pt-(--hs-pt) max-md:[&[style*=--hs-pt]]:pb-0 md:items-center md:px-gutter md:py-16"
        >
          <UiStationText :eyebrow="s.eyebrow"><h2>{{ s.title }}<em>{{ s.em }}</em>{{ s.rest }}</h2><p>{{ s.text }}</p><UiTextLink href="#">{{ s.link }}</UiTextLink></UiStationText>
        </section>
      </div>
      <UiMetalSwitch />
    </div>
  </div>
</template>
