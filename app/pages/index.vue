<!-- Startseite (Landing) bis „Unikate“ – Ring-Reise.
     Reihenfolge der Sections ist Teil der Choreografie: Claim (1. .rr-pin.calm) → #sortiment → Unikate (2. .rr-pin.calm). Statement danach ist kein Pin und läuft unabhängig von der Ring-Reise.
     Zweite Etappe (ohne Pin): Der Ring kommt unter dem Statement hervor, wandert durch „Wir“ (InfoBild, ring-buehne) und dreht sich in die Mitte der Garantie-Bühne (GarantienRingSection). -->
<script setup lang="ts">
const page = ref<HTMLElement | null>(null)
// Inhalte der Startseite: content/index.md (in Nuxt Studio bearbeitbar)
const { data: inhalt } = await useAsyncData('startseite', () => queryCollection('pages').path('/').first())
// Google-Bewertungen (content/bewertungen/*.yml) und Kennzahlen der Profile (content/google.yml)
const { data: bewertungen } = await useAsyncData('bewertungen-start', () => queryCollection('bewertungen').where('startseite', '=', true).order('reihenfolge', 'ASC').all())
const { data: google } = await useAsyncData('google-profile', () => queryCollection('google').first())

// Live-Vorschau (Nuxt Studio / Dateiänderung im Dev-Modus): Die Ring-Reise zerlegt Texte in eigene Elemente (Claim, Mauve-Wörter),
// Vue kann die danach nicht mehr aktualisieren. Darum bei neuen Inhalten Seite + Ring-Reise frisch aufbauen. Nur lokal, live unnötig.
const fassung = ref(0)
if (import.meta.dev) watch([inhalt, bewertungen, google], () => { fassung.value++ })
useSeiteSeo(inhalt)
</script>

<template>
  <div :key="fassung" ref="page" class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1">
      <SectionsHeroSection :hero="inhalt?.hero" :text="inhalt?.abschnitte?.hero" />
      <SectionsBewertungenSection :bewertungen="bewertungen || []" :standorte="google?.standorte" />
      <SectionsClaimSection :text="inhalt?.abschnitte?.claim" />
      <SectionsSortimentSection :stations="inhalt?.abschnitte?.sortiment" />
      <SectionsUnikateSection :text="inhalt?.abschnitte?.unikate" />
      <!-- Statement + Lieblingsstück-Wahl: gemeinsam data-rr="statement" – der Ring wartet verdeckt dahinter und fällt an der Unterkante der Wahl heraus -->
      <div data-rr="statement" class="relative z-2">
        <SectionsStatementSection :text="inhalt?.abschnitte?.statement" />
        <SectionsLieblingsstueckSection :text="inhalt?.abschnitte?.lieblingsstueck" />
      </div>
      <SectionsInfoBildSection id="wir" ring-buehne :text="inhalt?.abschnitte?.info" />
      <SectionsGarantienRingSection id="garantien" :text="inhalt?.abschnitte?.garantien" />
      <SectionsWissenSection id="wissen" :text="inhalt?.abschnitte?.wissen" />
      <SectionsFaqSection id="fragen" :text="inhalt?.abschnitte?.faq" />
      <!-- Garantien vorerst ans Ende geschoben, wird ggf. ausgetauscht -->
      <SectionsGarantienSection id="garantien-alt" :text="inhalt?.abschnitte?.garantien" />
      <!-- Kennzahlen + Statements von Sarah & Sascha, vorerst aus „Wir“ herausgelöst und ans Ende geschoben -->
      <SectionsStimmenSection id="stimmen" :text="inhalt?.abschnitte?.stimmen" />
    </main>
    <AppFooter />
    <ClientOnly><RingReise :root="page" /></ClientOnly>
  </div>
</template>
