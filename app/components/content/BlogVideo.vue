<!-- Kurzes Loop-Video im Artikel (übernommen aus Vitesse). Im Markdown: :blog-video{src="/video/xyz.mp4" label="Beschreibung"} -->
<script setup lang="ts">
defineProps<{ src: string; label?: string }>()
</script>

<template>
  <video :src="src" :aria-label="label" autoplay muted loop playsinline class="mx-auto my-vg-l block h-auto w-full max-w-[35rem] rounded" />
</template>
