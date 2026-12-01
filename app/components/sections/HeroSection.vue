<!-- Hero: Emotion zuerst – Hintergrundfoto + Botschaft, kein Ring.
     Bilddaten (src, alt, position, credit) kommen aus dem Frontmatter (content/index.md), pflegbar in Nuxt Studio.
     <NuxtPicture> rechnet AVIF/WebP in mehreren Breiten vor; fetchpriority high, da LCP-Element. -->
<script setup lang="ts">
defineProps<{ hero?: { src: string, alt: string, position?: string, credit?: string } }>()
</script>

<template>
  <!-- z-2: über der 3D-Ebene, kein Gold in der Hero -->
  <header class="relative isolate z-2 grid min-h-lvh items-end overflow-hidden bg-[#cbbfb3] px-5 pt-20 pb-[calc(2.5rem+var(--bar))] md:items-center md:px-gutter md:pt-24 md:pb-[calc(3rem+var(--bar))]" aria-labelledby="hero-h">
    <div class="grid max-w-[34rem] gap-5">
      <span class="eyebrow text-gold">Goldschmiede Vollgold · Familienbetrieb seit 1955 • Region Hannover</span>
      <h1 id="hero-h" class="text-[clamp(2.6rem,12vw,3.4rem)] leading-[.98] md:text-[clamp(3rem,7vw,5.5rem)]">Momente, die <em>für immer</em> sind.</h1>
      <p class="max-w-[30rem] text-body-l leading-[1.65]">Eheringe, Verlobungsringe und Unikate – handgefertigt in Burgdorf &amp; Burgwedel bei Hannover.</p>
      <div class="mt-2 flex flex-wrap gap-3">
        <UiButton href="#termin">Termin vereinbaren</UiButton>
        <UiButton href="#sortiment" ghost>Eheringe ansehen</UiButton>
      </div>
    </div>
    <!-- Verlauf = Platzhalter ohne Foto; after = Lesefläche (mobil unten, ab md links) -->
    <figure
      class="absolute inset-0 -z-1 bg-[radial-gradient(38%_45%_at_72%_42%,rgba(231,195,82,.45),transparent_70%),radial-gradient(40%_50%_at_88%_85%,rgba(168,112,138,.28),transparent_70%),linear-gradient(160deg,#e9e1d8,#bfae9c_60%,#8e7a68)]
        after:absolute after:inset-0 after:bg-[linear-gradient(0deg,var(--vg-paper-100)_0%,color-mix(in_srgb,var(--vg-paper-100)_88%,transparent)_45%,transparent_75%)]
        md:after:bg-[linear-gradient(90deg,var(--vg-paper-100)_0%,color-mix(in_srgb,var(--vg-paper-100)_88%,transparent)_32%,color-mix(in_srgb,var(--vg-paper-100)_30%,transparent)_58%,transparent_75%)]"
    >
      <template v-if="hero">
        <NuxtPicture
          :src="hero.src"
          :alt="hero.alt"
          class="contents"
          sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw"
          format="avif,webp"
          :img-attrs="{ class: 'block size-full object-cover', fetchpriority: 'high', decoding: 'async', style: { objectPosition: hero.position || '50% 50%' } }"
        />
        <figcaption v-if="hero.credit" class="absolute right-3 bottom-[calc(.5rem+var(--bar))] z-1 text-right text-[.7rem] leading-none text-white/75 [text-shadow:0_0_.3rem_rgba(0,0,0,.5)]">{{ hero.credit }}</figcaption>
      </template>
      <figcaption v-else class="absolute z-1 max-w-[18rem] font-hand text-[1.35rem] leading-[1.25] font-medium text-[#4a3f38] max-md:inset-x-5 max-md:top-20 md:right-gutter md:bottom-6 md:text-right">Hintergrundfoto: Hände eines Paares, die Ringe gerade angesteckt – warmes Abendlicht, Motiv rechts (mobil oben), auf der Textseite ruhig</figcaption>
    </figure>
  </header>
</template>
