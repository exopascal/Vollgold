<!-- Status: `pill` = Schild mit Wort (für Listen/Kopfzeilen), sonst Symbol im Kreis + Text (für Befunde).
     Nie nur Farbe: jedes Status hat Symbol und Wort (auch für Rot-Grün-Schwäche). -->
<script setup lang="ts">
const props = defineProps<{ status: 'ok' | 'warn' | 'err', text?: string, pill?: boolean }>()
const farbe = { ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)' }
const symbol = { ok: '✓', warn: '!', err: '✕' }
const wort = { ok: 'OK', warn: 'Prüfen', err: 'Fehler' }
const f = computed(() => farbe[props.status])
</script>

<template>
  <span
    v-if="pill"
    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[.72rem] font-semibold whitespace-nowrap"
    :style="{ color: f, background: `color-mix(in srgb, ${f} 11%, white)` }"
  ><span aria-hidden="true">{{ symbol[status] }}</span>{{ text || wort[status] }}</span>
  <span v-else class="inline-flex items-start gap-2">
    <span
      class="mt-[.15em] grid size-4 shrink-0 place-items-center rounded-full text-[.6rem] font-bold text-white"
      :style="{ background: f }" role="img" :aria-label="wort[status]"
    >{{ symbol[status] }}</span>
    <span v-if="text">{{ text }}</span>
  </span>
</template>
