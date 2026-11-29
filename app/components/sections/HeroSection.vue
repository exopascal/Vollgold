<!-- Hero: Emotion zuerst – Hintergrundfoto + Botschaft, kein Ring.
     Bilddaten (src, alt, position, credit) kommen aus dem Frontmatter (content/index.md), pflegbar in Nuxt Studio.
     <NuxtPicture> rechnet AVIF/WebP in mehreren Breiten vor; fetchpriority high, da LCP-Element. -->
<script setup lang="ts">
defineProps<{ hero?: { src: string, alt: string, position?: string, credit?: string } }>()
</script>

<template>
  <header class="hero" aria-labelledby="hero-h">
    <div class="hero__txt">
      <span class="over">Goldschmiede Vollgold · Familienbetrieb seit 1955 • Region Hannover</span>
      <h1 id="hero-h">Momente, die <em>für immer</em> sind.</h1>
      <p class="lead">Eheringe, Verlobungsringe und Unikate – handgefertigt in Burgdorf &amp; Burgwedel bei Hannover.</p>
      <div class="ctas">
        <a class="btn" href="#termin">Termin vereinbaren</a>
        <a class="btn btn--ghost" href="#sortiment">Eheringe ansehen</a>
      </div>
    </div>
    <figure class="hero__bg">
      <template v-if="hero">
        <NuxtPicture
          :src="hero.src"
          :alt="hero.alt"
          sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw"
          format="avif,webp"
          :img-attrs="{ fetchpriority: 'high', decoding: 'async', style: { objectPosition: hero.position || '50% 50%' } }"
        />
        <figcaption v-if="hero.credit" class="hero__credit">{{ hero.credit }}</figcaption>
      </template>
      <figcaption v-else>Hintergrundfoto: Hände eines Paares, die Ringe gerade angesteckt – warmes Abendlicht, Motiv rechts (mobil oben), auf der Textseite ruhig</figcaption>
    </figure>
  </header>
</template>
