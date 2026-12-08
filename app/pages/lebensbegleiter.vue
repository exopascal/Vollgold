<!-- Lebensbegleiter – erster Stand: Kapitel eines Lebens mit dem Ring (Antrag → Hochzeit → … → Familiengold).
     Inhalte: content/lebensbegleiter.md. Die statische Kapitelliste ist zugleich der Rückfall für „Bewegung reduzieren“ / ohne WebGL,
     sobald die 3D-Bühne (Ring als Begleiter durch die Kapitel) dazukommt.
     Solange die Seite unfertig ist, steht sie auf noindex (seo.noindex in content/lebensbegleiter.md). -->
<script setup lang="ts">
const { data: inhalt } = await useAsyncData('lebensbegleiter', () => queryCollection('pages').path('/lebensbegleiter').first())
useSeiteSeo(inhalt)
const phasen = computed(() => inhalt.value?.abschnitte?.lebensphasen)
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1" class="bg-paper-100 text-ink">
      <header class="mx-auto max-w-[87.5rem] px-[max(5vw,1rem)] pt-[calc(var(--vg-space-xl)+4rem)] pb-vg-l">
        <p v-if="phasen?.eyebrow" class="font-mono text-gold-700">{{ phasen.eyebrow }}</p>
        <h1 class="text-[clamp(2.5rem,6vw,var(--vg-size-display-xl))] leading-none">
          <UiBetont :text="phasen?.headline || inhalt?.title || 'Ein Leben lang'" em-class="text-mauve-500" />
        </h1>
        <p v-if="inhalt?.description" class="mt-vg-xs max-w-[40rem] text-body-l">{{ inhalt.description }}</p>
      </header>

      <ol v-if="phasen?.items?.length" class="mx-auto max-w-[87.5rem] px-[max(5vw,1rem)] pb-vg-xl">
        <li v-for="(p, i) in phasen.items" :key="i" class="grid gap-vg-xs border-t border-hairline py-vg-l md:grid-cols-[12rem_1fr]">
          <p v-if="p.jahr" class="font-mono text-gold-700">{{ p.jahr }}</p>
          <div class="max-w-[42rem]">
            <h2 class="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight"><UiBetont :text="p.titel" em-class="text-mauve-500" /></h2>
            <p class="mt-vg-xs">{{ p.text }}</p>
            <p v-if="p.ring" class="mt-vg-xs font-mono text-sm text-gold-700">{{ p.ring }}</p>
          </div>
        </li>
      </ol>
    </main>
    <AppFooter />
  </div>
</template>
