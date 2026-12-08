<!-- Eheringe – erster Stand: Intro + Highlights-Slider (kam von der Startseite). Inhalte: content/eheringe.md.
     Solange die Seite unfertig ist, steht sie auf noindex (seo.noindex in content/eheringe.md). -->
<script setup lang="ts">
const { data: inhalt } = await useAsyncData('eheringe', () => queryCollection('pages').path('/eheringe').first())
useSeiteSeo(inhalt)
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1" class="bg-paper-100 text-ink">
      <header class="mx-auto max-w-[87.5rem] px-[max(5vw,1rem)] pt-[calc(var(--vg-space-xl)+4rem)]">
        <h1 class="text-[clamp(2.5rem,6vw,var(--vg-size-display-xl))] leading-none">{{ inhalt?.title || 'Eheringe' }}</h1>
        <p v-if="inhalt?.description" class="mt-vg-xs max-w-[40rem] text-body-l">{{ inhalt.description }}</p>
        <p class="mt-vg-s"><UiKonfiguratorLink /></p>
      </header>
      <SectionsHighlightsSection id="highlights" :text="inhalt?.abschnitte?.highlights" />
    </main>
    <AppFooter />
  </div>
</template>
