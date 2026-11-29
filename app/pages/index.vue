<!-- Startseite (Landing) bis „Familiengold“ – Ring-Reise.
     Reihenfolge der Sections ist Teil der Choreografie: Claim (1. .rr-pin.calm) → #sortiment → Familiengold (2. .rr-pin.calm). -->
<script setup lang="ts">
const page = ref<HTMLElement | null>(null)
useSeoMeta({
  title: 'Vollgold – Goldschmiede seit 1955 in Burgdorf & Burgwedel',
  description: 'Eheringe, Verlobungsringe und Unikate – handgefertigt in Burgdorf & Burgwedel bei Hannover. Familienbetrieb seit 1955.'
})
</script>

<template>
  <div ref="page" class="rr-page">
    <AppHeader />
    <main id="inhalt">
      <SectionsHeroSection />
      <SectionsClaimSection />
      <SectionsSortimentSection />
      <SectionsFamiliengoldSection />
    </main>
    <AppFooter />
    <ClientOnly><RingReise :root="page" /></ClientOnly>
  </div>
</template>
