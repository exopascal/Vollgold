<script setup lang="ts">
// Seitenübergang „Ring-Dreh“ – siehe components/RingUebergang.client.vue.
// Kann der Browser View Transitions, übernimmt Nuxt (app.viewTransition); sonst läuft der Vue-Rückfall aus useRingUebergang().
const rueckfall = useRingUebergang()
const uebergang = import.meta.client && 'startViewTransition' in document ? false : rueckfall
</script>

<template>
  <NuxtPage :transition="uebergang" />
  <RingUebergang />
</template>
