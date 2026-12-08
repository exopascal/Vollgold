<!-- Familie Vollgold – erster Stand: die drei Garantien + Kennzahlen/Statements von Sarah & Sascha (kamen vom Ende der Startseite).
     Inhalte: content/familie-vollgold.md. Die Garantien stehen zusätzlich in content/index.md (Garantie-Bühne der Ring-Reise) – Wortlaut beider Stellen gleich halten.
     Solange die Seite unfertig ist, steht sie auf noindex (seo.noindex in content/familie-vollgold.md). -->
<script setup lang="ts">
const { data: inhalt } = await useAsyncData('familie-vollgold', () => queryCollection('pages').path('/familie-vollgold').first())
useSeiteSeo(inhalt)
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1" class="bg-paper-100 text-ink">
      <header class="mx-auto max-w-[87.5rem] px-[max(5vw,1rem)] pt-[calc(var(--vg-space-xl)+4rem)] pb-vg-l">
        <h1 class="text-[clamp(2.5rem,6vw,var(--vg-size-display-xl))] leading-none">{{ inhalt?.title || 'Familie Vollgold' }}</h1>
        <p v-if="inhalt?.description" class="mt-vg-xs max-w-[40rem] text-body-l">{{ inhalt.description }}</p>
      </header>
      <SectionsGarantienSection id="garantien" :text="inhalt?.abschnitte?.garantien" />
      <SectionsStimmenSection id="stimmen" :text="inhalt?.abschnitte?.stimmen" />
    </main>
    <AppFooter />
  </div>
</template>
