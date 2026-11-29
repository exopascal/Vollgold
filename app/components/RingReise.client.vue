<!-- 3D-Ebene der Startseite. Läuft nur im Browser (.client). Three.js + GSAP werden erst hier nachgeladen.
     Erwartet als `root` den Container mit den Sections (Klassen siehe lib/ringReise.js). -->
<script setup lang="ts">
const props = defineProps<{ root: HTMLElement | null }>()
let destroy: (() => void) | null = null

onMounted(async () => {
  await nextTick()
  if (!props.root) return
  const { startRingReise } = await import('~/lib/ringReise.js')
  destroy = startRingReise(props.root, { hdri: '/hdri/studio.exr' })
})
onBeforeUnmount(() => { destroy?.(); destroy = null })
</script>

<template>
  <div id="rr-canvas" aria-hidden="true" />
  <span class="rr-drag" aria-hidden="true">↻ zum Drehen ziehen</span>
</template>
