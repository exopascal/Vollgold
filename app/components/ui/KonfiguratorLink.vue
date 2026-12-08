<!-- Link „Meinen Ring konfigurieren“ → Ring-Konfigurator. Ein Text, ein Ziel, überall gleich: Mega-Menü der Kopfzeile, Lieblingsstück-Section,
     Sortiment (Station Eheringe), Mobilmenü, Eheringe-Seite, Footer. Das gewählte Lieblingsstück liest der Konfigurator selbst (useLieblingsring.ts).
     Optik wie UiTextLink (Winkel „>“, Goldlinie bei Hover/Fokus). -->
<script setup lang="ts">
defineProps<{ text?: string }>()
</script>

<template>
  <UiTextLink :href="KONFIGURATOR_PFAD">{{ text || 'Meinen Ring konfigurieren' }}</UiTextLink>
</template>
