<!-- Lieblingsstück wählen (Startseite, direkt unter dem Statement „Gold erinnert sich an alles“): „Für was interessierst du dich aktuell?“
     und darunter dieselbe Auswahl wie im Mega-Menü der Kopfzeile (UiLieblingsstueckWahl). Die Wahl bestimmt die Form des Rings,
     der gleich darunter in die Ring-Reise fällt (zweiter Auftritt, lib/ringReise.js), sowie Icon in der Kopfzeile und Seitenübergang.
     Texte: content/index.md → abschnitte.lieblingsstueck.
     z-2 + Hintergrund: liegt über dem 3D-Canvas – der Ring wartet verdeckt hinter dieser Section und fällt an ihrer Unterkante heraus
     (index.vue legt Statement und diese Section zusammen in data-rr="statement").
     Auftritt: Nach der Wahl wird das Icon zum 3D-Ring, wird kurz groß und rollt nach links an den Rand (Event „rr-auftritt“ → lib/ringReise.js).
     Danach liegt der Ring sichtbar links unter der Wahl, bis er in „Wir“ fällt. Ohne Ring-Reise (kein WebGL, „Bewegung reduzieren“) passiert nichts weiter. -->
<script setup lang="ts">
import type { LieblingsringId } from '~/composables/useLieblingsring'

defineProps<{ text?: { eyebrow?: string, headline: string, text?: string } }>()
const auftritt = (id: LieblingsringId, icon: Element | null) =>
  icon?.dispatchEvent(new CustomEvent('rr-auftritt', { bubbles: true, detail: { id, icon } }))
</script>

<template>
  <section v-if="text?.headline" class="relative z-2 bg-(--sec) px-2 py-vg-l md:px-rahmen md:py-vg-xl" aria-labelledby="lieblingsstueck-h">
    <div class="auf mx-auto grid max-w-[72rem] justify-items-center gap-vg-m text-center">
      <div class="grid justify-items-center gap-vg-xs px-3 md:px-0">
        <p v-if="text.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
        <h2 id="lieblingsstueck-h"><UiBetont :text="text.headline" /></h2>
        <p v-if="text.text" class="max-w-[30rem] text-body-l text-muted">{{ text.text }}</p>
      </div>
      <UiLieblingsstueckWahl class="w-full max-w-[34rem] xl:max-w-none" @gewaehlt="auftritt" />
      <p class="m-0"><UiKonfiguratorLink /></p>
    </div>
  </section>
</template>
