<!-- Google-Maps-Karte, die erst nach Einwilligung (Klaro-Dienst „google-maps“) lädt. Vorher: Platzhalter ohne Verbindung zu Google.
     Nutzung: <ConsentMap src="https://www.google.com/maps/embed?pb=…" title="Vollgold in Burgdorf" /> -->
<script setup lang="ts">
const props = withDefaults(defineProps<{ src: string; title: string; ratio?: string }>(), { ratio: '4 / 3' })
const { granted, allow, settings } = useConsent('google-maps')
</script>

<template>
  <div class="relative w-full overflow-hidden rounded border border-hairline bg-paper-200" :style="{ aspectRatio: ratio }">
    <iframe v-if="granted" class="absolute inset-0 size-full" :src="props.src" :title="title" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen />
    <div v-else class="absolute inset-0 grid max-w-[30rem] content-center justify-items-start gap-3 p-6">
      <p class="font-display text-[1.5rem] leading-[1.1] text-ink">{{ title }}</p>
      <p>Die Karte wird von Google Maps geladen. Dabei wird u. a. deine IP-Adresse an Google übertragen.</p>
      <div class="mt-1 flex flex-wrap items-center gap-4">
        <UiButton @click="allow">Karte laden</UiButton>
        <UiTextLink @click="settings">Einstellungen</UiTextLink>
      </div>
    </div>
  </div>
</template>
