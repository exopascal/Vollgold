<!-- 3D-Ebene der Startseite. Läuft nur im Browser (.client). Three.js + GSAP werden erst hier nachgeladen.
     Erwartet als `root` den Container mit den Sections (Klassen siehe lib/ringReise.js).
     Lieblingsring (useLieblingsring): bestimmt die Form des Rings (bzw. den Anhänger) im zweiten Auftritt (unter dem Statement bis auf die Garantie-Bühne).
     Garantie-Ansicht (useGarantieAnsicht): fährt den Ring auf der Garantie-Bühne in die Nahansicht der gewählten Garantie. -->
<script setup lang="ts">
const props = defineProps<{ root: HTMLElement | null }>()
const { id: lieblingsring } = useLieblingsring()
const ansicht = useGarantieAnsicht()
let reise: { destroy: () => void, lieblingsring: (id: string) => void, garantie: (id: string | null) => void } | null = null

onMounted(async () => {
  await nextTick()
  if (!props.root) return
  const { startRingReise } = await import('~/lib/ringReise.js')
  reise = startRingReise(props.root, { hdri: '/hdri/studio.exr', lieblingsring: lieblingsring.value })
})
watch(lieblingsring, id => reise?.lieblingsring(id))
watch(ansicht, id => reise?.garantie(id))
onBeforeUnmount(() => { reise?.destroy(); reise = null })
</script>

<template>
  <!-- max-w-[100vw]: Goldpartikel nie breiter als der Bildschirm. rr-drag: Hinweis neben dem Ring (zweite Zeile eingerückt unter „zum“) -->
  <div id="rr-canvas" class="pointer-events-none fixed top-0 left-0 z-1 h-lvh w-full max-w-[100vw] overflow-hidden [&_canvas]:block [&_canvas]:size-full! [&_canvas]:max-w-full" aria-hidden="true" />
  <span class="rr-drag pointer-events-none fixed z-3 translate-y-[.4rem] font-hand text-[1.35rem] leading-none font-medium whitespace-nowrap text-muted opacity-0 transition-[opacity,translate] duration-500 on:translate-y-0 on:opacity-100 motion-reduce:hidden" aria-hidden="true">↻ zum Drehen ziehen<br><span class="pl-[1.1em]">oder klicken</span></span>
</template>
