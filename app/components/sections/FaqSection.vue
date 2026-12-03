<!-- Häufige Fragen (Aufbau übernommen aus Train Hybrid „HomeFAQSection“, an Vollgold angepasst). Inhalte: content/*.md → abschnitte.faq.
     - Akkordeon mit nativem <details>/<summary>: per Tastatur bedienbar, ohne JS. name="…" sorgt dafür, dass immer nur eine Antwort offen ist.
     - Öffnen gleitet weich auf (::details-content + interpolate-size), wo der Browser das kann; sonst springt es auf. Bei „Bewegung reduzieren“ ohne Übergang.
     - Gibt dieselben Fragen als FAQPage (JSON-LD) für Google und KI-Suche aus – nur sichtbare Fragen, so wie Google es verlangt.
     Hintergrund Quarzgrau (paper-200) als Abschluss vor dem Footer. z-2: liegt über dem fixen 3D-Canvas der Ring-Reise. -->
<script setup lang="ts">
const props = defineProps<{ id?: string, text?: { eyebrow?: string, headline: string, text?: string, link?: string, href?: string, items?: { frage: string, antwort: string }[] } }>()
const gruppe = useId()

useHead(() => props.text?.items?.length
  ? { script: [{ type: 'application/ld+json', key: 'faq', innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: props.text.items.map(f => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } }))
    }) }] }
  : {})
</script>

<template>
  <section v-if="text?.items?.length" :id="id" class="relative z-2 bg-paper-200 px-5 py-vg-xl md:px-rahmen md:py-[7rem]" :aria-labelledby="id ? `${id}-h` : undefined">
    <div class="mx-auto max-w-[48rem]">
      <div class="grid justify-items-center gap-vg-xs text-center">
        <p v-if="text.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
        <h2 :id="id ? `${id}-h` : undefined" class="text-[clamp(2rem,3.6vw,3rem)]!"><UiBetont :text="text.headline" /></h2>
        <p v-if="text.text" class="max-w-[36rem] text-muted">{{ text.text }}</p>
      </div>

      <div class="mt-vg-l border-t border-hairline">
        <details v-for="(f, i) in text.items" :key="i" :name="gruppe" class="frage border-b border-hairline">
          <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-vg-m py-vg-s text-left font-semibold text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.4] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
            <span>{{ f.frage }}</span>
            <svg class="pfeil size-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </summary>
          <p class="max-w-[42rem] pb-vg-m leading-[1.65] text-muted">{{ f.antwort }}</p>
        </details>
      </div>

      <div v-if="text.href && text.link" class="mt-vg-l flex justify-center">
        <UiButton :href="text.href">{{ text.link }}</UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.frage[open] .pfeil { transform: rotate(180deg) }
@media (prefers-reduced-motion: no-preference) {
  .pfeil { transition: transform .25s ease }
  @supports (interpolate-size: allow-keywords) {
    .frage { interpolate-size: allow-keywords }
    .frage::details-content { block-size: 0; overflow: clip; transition: block-size .35s ease, content-visibility .35s allow-discrete }
    .frage[open]::details-content { block-size: auto }
  }
}
</style>
