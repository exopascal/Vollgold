<!-- Hero: Emotion zuerst – Hintergrundfoto + Botschaft, kein Ring.
     Foto als <img> (fetchpriority high, Alt-Text) – Motiv rechts (mobil oben), Textseite ruhig. -->
<script setup lang="ts">
defineProps<{ image?: string, alt?: string }>()
</script>

<template>
  <header class="hero" aria-labelledby="hero-h">
    <div class="hero__txt">
      <span class="over">Vollgold · Familienbetrieb seit 1955</span>
      <h1 id="hero-h">Momente, die <em>bleiben.</em></h1>
      <p class="lead">Eheringe, Verlobungsringe und Unikate – handgefertigt in Burgdorf &amp; Burgwedel bei Hannover.</p>
      <div class="ctas">
        <a class="btn" href="#termin">Termin vereinbaren</a>
        <a class="btn btn--ghost" href="#sortiment">Eheringe ansehen</a>
      </div>
    </div>
    <figure class="hero__bg">
      <img v-if="image" :src="image" :alt="alt || ''" fetchpriority="high" decoding="async">
      <figcaption v-else>Hintergrundfoto: Hände eines Paares, die Ringe gerade angesteckt – warmes Abendlicht, Motiv rechts (mobil oben), auf der Textseite ruhig</figcaption>
    </figure>
  </header>
</template>
