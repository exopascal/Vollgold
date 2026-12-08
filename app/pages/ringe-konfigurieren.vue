<!-- Ring-Konfigurator – Chat + 3D-Ringpaar. Prototyp: bis zur Freigabe auf noindex. -->
<script setup lang="ts">
useSeoMeta({
  title: 'Ringe konfigurieren – Vollgold',
  description: 'Stellt euer Ringpaar in 3D zusammen: Stil, Goldfarbe, Steine und Oberfläche. Beantwortet ein paar Fragen und seht den Ring live.',
  robots: 'noindex, follow'
})
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1" class="bg-paper-100 px-[max(4vw,.75rem)] pt-24 pb-4 text-ink">
      <h1 class="sr-only">Ringe konfigurieren</h1>
      <RingKonfigurator />
    </main>
  </div>
</template>
