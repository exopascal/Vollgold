<!-- Cinematic Statement unter „Unikate“ (Trenner, 45vh hoch, wächst mit dem Text): ein großer Satz auf vollflächigem Hintergrundbild. Texte + Bild: content/index.md → abschnitte.statement.
     Kein .rr-pin: läuft unabhängig von lib/ringReise.js (data-rr="statement" sitzt in index.vue auf dem Wrapper mit der Lieblingsstück-Wahl). z-2 liegt über dem 3D-Canvas (z-1) – der Anhänger aus „Unikate“ zieht dahinter weg.
     werktisch = dunkle Farbrollen (helle Schrift, helles Mauve). Bewegung nur per CSS-Scroll-Timeline (statement-zoom/-auf in main.css):
     Bild zoomt beim Hereinscrollen von 1.12 auf 1, der Text blendet auf. Ohne Unterstützung oder bei „Bewegung reduzieren“ steht alles sofort da. -->
<script setup lang="ts">
defineProps<{ text?: { eyebrow?: string, headline: string, text?: string, bild?: { src: string, alt: string, position?: string } } }>()
</script>

<template>
  <section class="werktisch relative z-2 grid min-h-[45vh] place-items-center overflow-clip bg-(--sec) px-5 py-16 text-center md:px-rahmen" aria-labelledby="statement-h">
    <img
      v-if="text?.bild?.src"
      class="statement-zoom absolute inset-0 size-full object-cover"
      :src="text.bild.src"
      :alt="text.bild.alt"
      :style="{ objectPosition: text.bild.position || '50% 50%' }"
      loading="lazy"
      decoding="async"
    >
    <!-- Abdunkeln für lesbare Schrift: Vignette + etwas mehr Tiefe in der Mitte, wo der Satz steht -->
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,rgba(36,28,23,.55),rgba(36,28,23,.35)_60%,rgba(36,28,23,.7))]" aria-hidden="true" />
    <div class="statement-auf relative grid max-w-[56rem] justify-items-center gap-7 [text-shadow:0_1px_3px_rgba(36,28,23,.6)]">
      <p v-if="text?.eyebrow" class="eyebrow text-ink">{{ text.eyebrow }}</p>
      <h2 id="statement-h" class="text-[clamp(2.75rem,8vw,6.5rem)] leading-none text-ink"><UiBetont :text="text?.headline" em-class="italic" /></h2>
      <!-- Leerzeile im Text = neuer Absatz -->
      <p v-for="(absatz, i) in (text?.text || '').split(/\n\s*\n/).filter(a => a.trim())" :key="i" class="max-w-[38rem] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-[1.7] text-ink" :class="{ '-mt-3': i > 0 }">{{ absatz.trim() }}</p>
    </div>
  </section>
</template>
