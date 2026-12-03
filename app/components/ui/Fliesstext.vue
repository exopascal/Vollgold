<!-- Fließtext aus dem CMS mit Kernaussagen: **so** → <strong> in Schiefer (text-ink), der Rest bleibt Granit (text-muted). -->
<script setup lang="ts">
const props = defineProps<{ text?: string }>()
const teile = computed(() => (props.text || '').split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(t => t.startsWith('**') && t.endsWith('**') ? { b: true, t: t.slice(2, -2) } : { b: false, t }))
</script>

<template>
  <p class="text-muted"><template v-for="(s, i) in teile" :key="i"><strong v-if="s.b" class="font-semibold text-ink">{{ s.t }}</strong><template v-else>{{ s.t }}</template></template></p>
</template>
