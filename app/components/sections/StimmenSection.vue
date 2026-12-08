<!-- Kennzahlen + Statements (z. B. von Sarah und Sascha) als eigene Section. Vorher Teil von InfoBild („Zwei mit Herz & Haltung“),
     vorerst ans Ende der Startseite geparkt. Inhalte: content/index.md → abschnitte.stimmen.
     Gestaltung wie in InfoBild: Zahl in Instrument Serif, Zeile als Eyebrow in Gold, feine Linie darunter; Zitate nebeneinander, Name als Werkstattnotiz.
     Bewusst ohne data-rr-Hooks: Die Ring-Reise fährt hier nicht mehr durch. z-2 + Hintergrund: liegt über dem fixen 3D-Canvas der Ring-Reise. -->
<script setup lang="ts">
defineProps<{
  id?: string
  text?: {
    fakten?: { zahl: string, text: string }[]
    stimmen?: { zitat: string, name: string, rolle?: string }[]
  }
}>()
</script>

<template>
  <section v-if="text?.fakten?.length || text?.stimmen?.length" :id="id" class="relative z-2 bg-(--sec) px-5 py-vg-xl md:px-rahmen md:py-[8rem]">
    <ul v-if="text.fakten?.length" class="auf grid gap-vg-m md:grid-cols-3 md:gap-vg-s">
      <li v-for="(f, i) in text.fakten" :key="i" class="grid content-start gap-vg-xs border-b border-hairline pb-vg-s">
        <span class="font-display text-[clamp(2.25rem,3.4vw,3rem)] leading-none text-ink">{{ f.zahl }}</span>
        <span class="eyebrow leading-[1.5] text-gold [overflow-wrap:anywhere] hyphens-auto">{{ f.text }}</span>
      </li>
    </ul>

    <div v-if="text.stimmen?.length" class="grid gap-vg-l md:grid-cols-2 md:gap-x-vg-xl" :class="{ 'mt-vg-xl md:mt-[6rem]': text.fakten?.length }">
      <figure v-for="(s, i) in text.stimmen" :key="i" class="auf grid content-start gap-vg-m border-t border-hairline pt-vg-m">
        <blockquote class="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.2] text-ink"><span class="text-gold-400" aria-hidden="true">„</span>{{ s.zitat }}<span class="text-gold-400" aria-hidden="true">“</span></blockquote>
        <figcaption class="eyebrow text-gold">{{ s.name }}<template v-if="s.rolle"> · {{ s.rolle }}</template></figcaption>
      </figure>
    </div>
  </section>
</template>
