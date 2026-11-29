<!-- Materialwahl für die 3D-Ringe. Die Ring-Reise hört auf [data-m] und setzt aria-pressed + Namen. -->
<script setup lang="ts">
const metals = [
  { id: 'gelb', name: 'Gelbgold', c1: '#f3dc9c', c2: '#c69c45' },
  { id: 'rose', name: 'Roségold', c1: '#f4cdb8', c2: '#c28469' },
  { id: 'weiss', name: 'Weißgold', c1: '#fbfaf6', c2: '#c9c5bb' },
  { id: 'platin', name: 'Platin', c1: '#eef0f1', c2: '#9da2a6' }
]
</script>

<template>
  <div class="metal" role="group" aria-label="Material wählen">
    <button v-for="(m, i) in metals" :key="m.id" type="button" :data-m="m.id" :aria-pressed="i === 0" :aria-label="m.name"
            :style="{ '--c1': m.c1, '--c2': m.c2 }" />
    <span class="metal__name" aria-live="polite">Gelbgold</span>
  </div>
</template>
