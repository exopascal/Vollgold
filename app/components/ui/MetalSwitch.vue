<!-- Materialwahl für die 3D-Ringe: vier Metallpunkte. Hooks für lib/ringReise.js: `metal` (Position, blendet über .is-on ein),
     [data-m] (setzt aria-pressed) und `metal__name`. `inline`: steht fest im Textfluss und ist immer sichtbar (Styleguide). -->
<script setup lang="ts">
defineProps<{ inline?: boolean }>()
const metals = [
  { id: 'gelb', name: 'Gelbgold', c1: '#f3dc9c', c2: '#c69c45' },
  { id: 'rose', name: 'Roségold', c1: '#f4cdb8', c2: '#c28469' },
  { id: 'weiss', name: 'Weißgold', c1: '#fbfaf6', c2: '#c9c5bb' },
  { id: 'platin', name: 'Platin', c1: '#eef0f1', c2: '#9da2a6' }
]
// Mobil: steht im Fluss der Sortiment-Spalte, Auswahlring bündig mit dem Text (1.25rem). Desktop: absolut, top/left setzt ringReise.js
const floating = 'relative self-start ml-[.6875rem] md:absolute md:top-22 md:left-1/2 md:ml-0 '
  + 'invisible -translate-y-2 opacity-0 [transition:opacity_.5s,translate_.5s,visibility_0s_.5s] '
  + 'on:visible on:translate-y-0 on:opacity-100 on:[transition:opacity_.5s,translate_.5s,visibility_0s] '
  + 'motion-reduce:translate-y-0 motion-reduce:[transition:none] motion-reduce:on:[transition:none]'
</script>

<template>
  <div class="metal z-3 flex items-center" :class="inline ? 'static' : floating" role="group" aria-label="Material wählen">
    <button
      v-for="(m, i) in metals" :key="m.id" type="button" :data-m="m.id" :aria-pressed="i === 0" :aria-label="m.name"
      class="grid size-11 cursor-pointer place-items-center rounded-full before:size-4.5 before:rounded-full before:bg-[radial-gradient(circle_at_35%_30%,var(--c1),var(--c2)_75%)] before:shadow-[inset_0_0_0_1px_rgba(43,36,32,.18)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink aria-pressed:before:shadow-[inset_0_0_0_1px_rgba(43,36,32,.18),0_0_0_3px_#fff,0_0_0_4px_var(--ink)]"
      :style="{ '--c1': m.c1, '--c2': m.c2 }"
    />
    <span class="metal__name eyebrow ml-2 leading-none text-muted" aria-live="polite">Gelbgold</span>
  </div>
</template>
