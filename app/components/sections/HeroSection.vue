<!-- Hero: Emotion zuerst – Hintergrundfoto + Botschaft, kein Ring.
     Bilddaten (src, alt, position, credit) und Texte (abschnitte.hero) kommen aus dem Frontmatter (content/index.md), pflegbar in Nuxt Studio.
     Bild: eigenes <picture> (statt <NuxtPicture>), weil es unter md ein eigenes Hochformat (srcMobil) geben kann.
     AVIF/WebP in mehreren Breiten über $img (IPX); fetchpriority high, da LCP-Element. Video liegt darüber (s. u.). -->
<script setup lang="ts">
const props = defineProps<{
  hero?: { src: string, alt: string, position?: string, credit?: string, srcMobil?: string, video?: string, videoMobil?: string }
  text?: { eyebrow?: string, headline: string, text?: string }
}>()

// Quellen fürs Bild: Mobil-Hochformat (falls gepflegt) vor dem Hauptbild, je AVIF + WebP, JPEG als <img>-Fallback
const $img = useImage()
const quellen = computed(() => {
  const h = props.hero
  if (!h) return null
  const set = (src: string, format: string) => $img.getSizes(src, { sizes: 'xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw', modifiers: { format } })
  const mobil = h.srcMobil ? ['avif', 'webp'].map(f => ({ media: '(max-width: 719px)', type: `image/${f}`, ...set(h.srcMobil!, f) })) : []
  const haupt = ['avif', 'webp'].map(f => ({ media: undefined, type: `image/${f}`, ...set(h.src, f) }))
  return { sources: [...mobil, ...haupt], img: set(h.src, 'jpeg') }
})

// Beim Vorrendern (generate) die IPX-Varianten mit erzeugen – wie <NuxtPicture> es intern tut
if (import.meta.server && import.meta.prerender && quellen.value) {
  const event = useRequestEvent()
  const pfade = [...quellen.value.sources, quellen.value.img]
    .flatMap(q => [q.src, ...(q.srcset || '').split(', ').map(s => s.trim().split(' ')[0])])
    .filter((s): s is string => !!s && s.includes('/_ipx/'))
  if (event && pfade.length) event.node.res.appendHeader('x-nitro-prerender', pfade.map(encodeURIComponent).join(', '))
}

// Hintergrundvideo: läuft einmal (kein Loop), danach bleibt das letzte Bild stehen.
// Das Foto bleibt darunter als LCP/Standbild; das Video blendet ein, sobald es zum ersten Mal läuft.
// Unter md (720 px) das Hochkant-Video – Quelle wird erst hier gesetzt, damit nur eine Datei lädt.
// „Bewegung reduzieren“ (Styleguide Bewegung.md): kein Autostart, nur über den Play-Button.
const video = ref<HTMLVideoElement>()
const sichtbar = ref(false)        // einmal gestartet → Video bleibt über dem Foto
const spielt = ref(false)          // steuert das Symbol: Pause während es läuft, sonst Play
const steuerung = ref(false)       // Button erst im Browser zeigen
const kopf = ref(0)                // Höhe der fixen Kopfzeile, Button sitzt 1rem darunter
let ro: ResizeObserver | undefined

onMounted(() => {
  const h = props.hero
  if (!h?.video || !video.value) return
  const mobil = h.videoMobil && !window.matchMedia('(min-width: 720px)').matches
  video.value.src = mobil ? h.videoMobil! : h.video
  steuerung.value = true
  const top = document.querySelector<HTMLElement>('header.top')
  if (top) {
    ro = new ResizeObserver(() => { kopf.value = top.offsetHeight })
    ro.observe(top)
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.value.play().catch(() => {})
})
onBeforeUnmount(() => ro?.disconnect())

function umschalten() {
  const v = video.value
  if (!v) return
  if (spielt.value) return v.pause()
  if (v.ended) v.currentTime = 0
  v.play().catch(() => {})
}
</script>

<template>
  <!-- z-2: über der 3D-Ebene, kein Gold in der Hero. Schrift weiß auf abgedunkeltem Video; Betonung in hellem Mauve (wie im Werktisch) -->
  <header class="relative isolate z-2 grid [--mauve:#e3a6c2] min-h-lvh items-end overflow-hidden bg-[#cbbfb3] px-5 pt-20 pb-[calc(2.5rem+var(--bar))] md:items-center md:px-rahmen md:pt-24 md:pb-[calc(3rem+var(--bar))]" aria-labelledby="hero-h">
    <div class="grid max-w-[34rem] gap-5">
      <span v-if="text?.eyebrow" class="eyebrow text-white [text-shadow:0_1px_12px_rgb(0_0_0/.35)]">{{ text.eyebrow }}</span>
      <h1 id="hero-h" class="text-white [text-shadow:0_1px_12px_rgb(0_0_0/.35)] text-[clamp(2.6rem,12vw,3.4rem)] leading-[.98] md:text-[clamp(3rem,7vw,5.5rem)]"><UiBetont :text="text?.headline" /></h1>
      <p v-if="text?.text" class="max-w-[30rem] text-body-l leading-[1.65] text-white [text-shadow:0_1px_12px_rgb(0_0_0/.35)]">{{ text.text }}</p>
      <div class="mt-2 flex flex-wrap gap-3">
        <UiButton href="#termin">Termin vereinbaren</UiButton>
        <UiButton href="#sortiment" ghost hell>Eheringe ansehen</UiButton>
      </div>
    </div>
    <!-- Verlauf = Platzhalter ohne Foto; after = gleichmäßiges Overlay über Bild/Video, kein Verlauf: Schwarz 30 %; Lesbarkeit bei hellen Stellen über den weichen Textschatten -->
    <figure
      class="absolute inset-0 -z-1 bg-[radial-gradient(38%_45%_at_72%_42%,rgba(231,195,82,.45),transparent_70%),radial-gradient(40%_50%_at_88%_85%,rgba(168,112,138,.28),transparent_70%),linear-gradient(160deg,#e9e1d8,#bfae9c_60%,#8e7a68)]
        after:absolute after:inset-0 after:bg-black/30"
    >
      <template v-if="hero">
        <picture v-if="quellen" class="contents">
          <source v-for="q in quellen.sources" :key="q.type + (q.media || '')" :media="q.media" :type="q.type" :srcset="q.srcset" :sizes="q.sizes">
          <img
            :src="quellen.img.src"
            :srcset="quellen.img.srcset"
            :sizes="quellen.img.sizes"
            :alt="hero.alt"
            class="block size-full object-cover"
            fetchpriority="high"
            decoding="async"
            :style="{ objectPosition: hero.position || '50% 50%' }"
          >
        </picture>
        <video
          v-if="hero.video"
          ref="video"
          class="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700"
          :class="{ 'opacity-100': sichtbar }"
          :style="{ objectPosition: hero.position || '50% 50%' }"
          muted
          playsinline
          preload="none"
          disablepictureinpicture
          aria-hidden="true"
          tabindex="-1"
          @playing="sichtbar = true; spielt = true"
          @pause="spielt = false"
          @ended="spielt = false"
        />
        <figcaption v-if="hero.credit" class="absolute right-3 bottom-[calc(.5rem+var(--bar))] z-1 text-right text-[.7rem] leading-none text-white/75 [text-shadow:0_0_.3rem_rgba(0,0,0,.5)]">{{ hero.credit }}</figcaption>
      </template>
      <figcaption v-else class="absolute z-1 max-w-[18rem] font-hand text-[1.35rem] leading-[1.25] font-medium text-[#4a3f38] max-md:inset-x-5 max-md:top-20 md:right-gutter md:bottom-6 md:text-right">Hintergrundfoto: Hände eines Paares, die Ringe gerade angesteckt – warmes Abendlicht, Motiv rechts (mobil oben), auf der Textseite ruhig</figcaption>
    </figure>
    <!-- Play/Pause: oben rechts, 1rem vom Rand und 1rem unter der fixen Kopfzeile -->
    <button
      v-if="steuerung"
      type="button"
      class="absolute right-4 z-1 grid size-11 place-items-center rounded text-white transition-colors duration-300 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      :style="{ top: `calc(${kopf}px + 1rem)` }"
      :aria-label="spielt ? 'Video pausieren' : 'Video abspielen'"
      @click="umschalten"
    >
      <svg v-if="spielt" viewBox="0 0 24 24" class="size-6" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
      <svg v-else viewBox="0 0 24 24" class="size-6" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
    </button>
  </header>
</template>
