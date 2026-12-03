<!-- Text aus dem CMS mit Betonung: *Wort* → <em>Wort</em> (Styleguide: ein Wort pro Headline kursiv in Mauve).
     Rendert nur Textknoten + <em>, kein Wrapper: lib/ringReise.js zerlegt Headlines in Buchstaben und sucht `h1 em, h2 em`. -->
<script setup lang="ts">
const props = defineProps<{ text?: string, emClass?: string }>()
const teile = computed(() => (props.text || '').split(/(\*[^*]+\*)/).filter(Boolean).map(t => t.startsWith('*') && t.endsWith('*') ? { em: true, t: t.slice(1, -1) } : { em: false, t }))
</script>

<template>
  <template v-for="(s, i) in teile" :key="i"><em v-if="s.em" :class="emClass">{{ s.t }}</em><template v-else>{{ s.t }}</template></template>
</template>
