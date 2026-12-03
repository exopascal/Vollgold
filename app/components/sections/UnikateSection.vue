<!-- Unikate (vorher Familiengold – kommt später als eigene Section): der Kettenanhänger schwingt wie ein Pendel herein. Hooks für lib/ringReise.js: `rr-pin calm`, `rr__sec`. Texte: content/index.md → abschnitte.unikate.
     Kein Scroll-Pin: die Section ist genau eine Bildschirmhöhe hoch und scrollt normal; nur das Hereinschwingen des Anhängers wird beim Ankommen ausgelöst und läuft dann zeitbasiert. Der Hintergrund liegt am Wrapper → Ring sichtbar, Text darüber.
     Mobil: Text steht 3rem unter dem Anhänger – ringReise.js (pendSpace) misst die Unterkante und setzt --pend-pt + .pend-oben. Dann ist die Section nur so hoch wie
     Anhänger + Text (h-auto), keine leere Bildschirmhöhe. Ohne JS bzw. bevor gemessen ist: volle Höhe, Text unten (items-end). -->
<script setup lang="ts">
defineProps<{ text?: { eyebrow?: string, headline: string, text?: string } }>()
</script>

<template>
  <div id="unikate" class="rr-pin calm scroll-mt-[-6rem] max-w-full overflow-x-clip bg-(--sec)">
    <section class="rr__sec relative z-2 flex h-lvh touch-pan-y items-end px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom)+var(--bar))] max-md:[&.pend-oben]:h-auto max-md:[&.pend-oben]:pt-(--pend-pt) max-md:[&.pend-oben]:pb-10 md:items-center md:px-rahmen md:pt-16 md:pb-[calc(4rem+var(--bar))]" aria-labelledby="unikate-h">
      <UiStationText :eyebrow="text?.eyebrow || ''"><h2 id="unikate-h"><UiBetont :text="text?.headline" /></h2><p>{{ text?.text }}</p></UiStationText>
    </section>
  </div>
</template>
