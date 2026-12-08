<!-- Auswahl des Lieblingsstücks: alle fünf Ringe und der Kettenanhänger (großes Icon + Name, Buttons mit aria-pressed).
     Genutzt im Mega-Menü der Kopfzeile (LieblingsringMenue.vue) und unter dem Statement der Startseite (LieblingsstueckSection.vue).
     Bis xl zwei Dreierreihen übereinander, ab xl sechs Spalten in einer Reihe. Der gewählte steht in ink mit Goldlinie, Hover in mauve-100.
     Emit „gewaehlt“ nach dem Wählen mit dem Icon des Stücks (das Menü schließt sich darauf, die Startseite lässt daraus den 3D-Ring auftreten). -->
<script setup lang="ts">
import type { LieblingsringId } from '~/composables/useLieblingsring'

const emit = defineEmits<{ gewaehlt: [id: LieblingsringId, icon: Element | null] }>()
const { id, waehlen } = useLieblingsring()
// Trennstellen für schmale Kacheln (weiches Trennzeichen): „Verlobungs-ring“, „Ketten-anhänger“ statt automatisch mitten im Wort
const trennen = (name: string) => name.replace('Verlobungsring', 'Verlobungs­ring').replace('Kettenanhänger', 'Ketten­anhänger')
function auswaehlen(neu: LieblingsringId, e: MouseEvent) {
  waehlen(neu)
  emit('gewaehlt', neu, (e.currentTarget as HTMLElement).querySelector('svg'))
}
</script>

<template>
  <ul class="grid grid-cols-3 gap-x-1 gap-y-vg-xs md:gap-x-vg-xs xl:grid-cols-6">
    <li v-for="r in LIEBLINGSRINGE" :key="r.id">
      <button
        type="button"
        class="goldlinie group grid w-full cursor-pointer justify-items-center gap-vg-xs rounded px-1 pt-vg-xs pb-vg-s text-muted md:px-2 md:pt-vg-s transition-colors duration-300 hover:bg-mauve-100 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-pressed:bg-position-[0_100%] aria-pressed:bg-size-[100%_2px] aria-pressed:text-ink"
        :aria-pressed="r.id === id"
        @click="auswaehlen(r.id, $event)"
      >
        <UiRingIcon :typ="r.id" class="size-14 text-ink transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none md:size-20" />
        <span class="text-spec leading-tight tracking-[.06em] uppercase hyphens-manual md:tracking-[.08em]">{{ trennen(r.name) }}</span>
      </button>
    </li>
  </ul>
</template>
