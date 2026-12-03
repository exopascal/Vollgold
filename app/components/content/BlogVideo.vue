<!-- Kurzes Loop-Video im Artikel (übernommen aus Vitesse). Im Markdown: :blog-video{src="/video/xyz.mp4" label="Beschreibung"}
     Barrierefrei (WCAG 2.2.2): Endlos-Bewegung lässt sich per Button anhalten; bei „Bewegung reduzieren“ startet es nicht von selbst.
     label beschreibt, was zu sehen ist (role="img"), ohne label ist das Video Zierde und für Screenreader ausgeblendet. -->
<script setup lang="ts">
defineProps<{ src: string; label?: string }>()
const video = ref<HTMLVideoElement>()
const spielt = ref(false)
onMounted(() => {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.value?.play().catch(() => {})
})
function umschalten() {
  const v = video.value
  if (!v) return
  if (v.paused) v.play().catch(() => {})
  else v.pause()
}
</script>

<template>
  <div class="relative mx-auto my-vg-l w-full max-w-[35rem]">
    <video
      ref="video" :src="src" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
      muted loop playsinline class="block h-auto w-full rounded"
      @play="spielt = true" @pause="spielt = false"
    />
    <button
      type="button"
      class="absolute right-2 bottom-2 grid size-11 cursor-pointer place-items-center rounded bg-ink/70 text-paper-100 focus-visible:shadow-[0_0_0_2px_var(--vg-paper-100)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      :aria-label="spielt ? 'Video anhalten' : 'Video abspielen'"
      @click="umschalten"
    >
      <svg v-if="spielt" viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
      <svg v-else viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
    </button>
  </div>
</template>
