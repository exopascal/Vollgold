<!-- Textblock neben dem Ring. `txt` ist Hook für lib/ringReise.js (Position, Freilegen per Maske).
     Mobil liegt der Text über dem Ring: leicht deckende Fläche in --sec, falls der Ring beim Wechsel darunter durchfliegt. -->
<script setup lang="ts">
defineProps<{ eyebrow: string }>()
</script>

<template>
  <div class="txt relative z-3 grid gap-4 max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:bg-(--sec)/86 max-md:p-5 max-md:backdrop-blur-[8px] md:max-w-[26rem]">
    <span class="eyebrow text-gold">{{ eyebrow }}</span>
    <slot />
  </div>
</template>
