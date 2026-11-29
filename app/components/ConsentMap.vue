<!-- Google-Maps-Karte, die erst nach Einwilligung (Klaro-Dienst „google-maps“) lädt. Vorher: Platzhalter ohne Verbindung zu Google.
     Nutzung: <ConsentMap src="https://www.google.com/maps/embed?pb=…" title="Vollgold in Burgdorf" /> -->
<script setup lang="ts">
const props = withDefaults(defineProps<{ src: string; title: string; ratio?: string }>(), { ratio: '4 / 3' })
const { granted, allow, settings } = useConsent('google-maps')
</script>

<template>
  <div class="cmap" :style="{ aspectRatio: ratio }">
    <iframe v-if="granted" :src="props.src" :title="title" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen />
    <div v-else class="cmap__ph">
      <p class="cmap__t">{{ title }}</p>
      <p>Die Karte wird von Google Maps geladen. Dabei wird u. a. deine IP-Adresse an Google übertragen.</p>
      <div class="cmap__a">
        <button type="button" class="btn" @click="allow">Karte laden</button>
        <button type="button" class="lnk cmap__s" @click="settings">Einstellungen</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cmap{position:relative;width:100%;background:var(--vg-paper-200);border:1px solid var(--vg-hairline);border-radius:var(--vg-radius,.125rem);overflow:hidden}
.cmap iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.cmap__ph{position:absolute;inset:0;display:grid;align-content:center;justify-items:start;gap:.75rem;padding:1.5rem;max-width:30rem}
.cmap__t{font:400 1.5rem/1.1 var(--vg-font-display);color:var(--vg-ink)}
.cmap__a{display:flex;flex-wrap:wrap;align-items:center;gap:1rem;margin-top:.25rem}
.cmap__s{border:0;background:none;padding:0 0 3px;font:inherit;font-weight:600;cursor:pointer}
</style>
