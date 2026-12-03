<!-- Ringwissen: Einstiege ins Journal (Aufbau übernommen aus Train Hybrid „FeatureGrid“ / „Kostenlose Einstiege“, an Vollgold angepasst).
     Texte + Bilder: content/*.md → abschnitte.wissen. Die Karten-Titel folgen den Ehering-Keyword-Clustern (Kosten, Material, rechts/links, Verlobungsring).
     - Kopf zentriert: Eyebrow, Headline (ein Wort kursiv/Mauve), Satz.
     - ringBuehne (Startseite): Section ohne eigene Ebene und ohne Hintergrund. Der 3D-Ring (lib/ringReise.js) umschließt den Kopf (data-rr="ziel")
       und hat die Form des Lieblingsrings. Der Schalter (.modell) wählt den Lieblingsring (useLieblingsring) – der Ring gießt sich um, Kopfzeile und Seitenübergang ziehen mit.
       Den nötigen Platz über/unter dem Kopf setzt ringReise.js (--ring-pt, --ring-pb). Ohne WebGL bleibt der Schalter verborgen.
     - Karten: ganze Karte ist ein Link. Bild vollflächig, Verlauf aus Schiefer von unten, Titel + Satz + Knopf in werktisch-Farben.
       Desktop 2 Spalten, mobil untereinander. Hover: Bild zoomt leicht (nur ohne „Bewegung reduzieren“).
     z-2 + Hintergrund: liegt über dem fixen 3D-Canvas der Ring-Reise. -->
<script setup lang="ts">
type Karte = { titel: string, text: string, bild: { src: string, alt: string, position?: string }, href: string, cta?: string }
defineProps<{ id?: string, ringBuehne?: boolean, text?: { eyebrow?: string, headline: string, text?: string, items?: Karte[] } }>()
const { id: lieblingsring, waehlen } = useLieblingsring()
const ringe = LIEBLINGSRINGE.filter(r => r.ring)   // nur Ringe: der Anhänger kann den Kopf nicht umschließen
</script>

<template>
  <section v-if="text?.items?.length" :id="id" class="relative px-5 py-vg-xl md:px-rahmen md:py-[8rem]" :class="ringBuehne ? '' : 'z-2 bg-(--sec)'" :aria-labelledby="id ? `${id}-h` : undefined">
    <div :data-rr="ringBuehne ? 'ziel' : undefined" class="auf relative z-2 mx-auto grid max-w-[44rem] justify-items-center gap-vg-s pt-(--ring-pt) pb-(--ring-pb) text-center">
      <p v-if="text.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
      <h2 :id="id ? `${id}-h` : undefined"><UiBetont :text="text.headline" /></h2>
      <p v-if="text.text" class="max-w-[30rem] text-body-l text-muted">{{ text.text }}</p>
      <!-- Modell-Schalter: erscheint erst, wenn der Ring den Kopf umschließt (.is-on setzt ringReise.js) -->
      <div
        v-if="ringBuehne" inert
        class="modell invisible mt-vg-xs flex flex-wrap justify-center gap-x-vg-s opacity-0 [transition:opacity_.5s,visibility_0s_.5s] on:visible on:opacity-100 on:[transition:opacity_.5s,visibility_0s] motion-reduce:transition-none"
        role="group" aria-label="Lieblingsring wählen"
      >
        <button
          v-for="m in ringe" :key="m.id" type="button" :aria-pressed="m.id === lieblingsring" :aria-label="m.name"
          @click="waehlen(m.id)"
          class="goldlinie eyebrow min-h-11 cursor-pointer px-1 text-muted aria-pressed:text-ink aria-pressed:bg-position-[0_100%] aria-pressed:bg-size-[100%_2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {{ m.kurz }}
        </button>
      </div>
    </div>

    <ul class="relative z-2 mt-vg-l grid gap-vg-s md:grid-cols-2 md:gap-vg-m">
      <li v-for="(k, i) in text.items" :key="i" class="auf">
        <component
          :is="linkTag(k.href)" :href="k.href"
          class="karte werktisch group relative grid min-h-[20rem] content-end overflow-clip rounded bg-(--sec) no-underline md:min-h-[clamp(22rem,28vw,26rem)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--vg-ink)"
        >
          <img class="bild absolute inset-0 size-full object-cover" :src="k.bild.src" :alt="k.bild.alt" :style="{ objectPosition: k.bild.position || '50% 50%' }" loading="lazy" decoding="async">
          <span class="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(36,28,23,.9)_0%,rgba(36,28,23,.55)_50%,rgba(36,28,23,.12)_100%)]" aria-hidden="true" />
          <span class="relative grid justify-items-start gap-vg-xs p-vg-m md:p-vg-l">
            <span class="mb-vg-xs block h-0.5 w-12 bg-gold-400" aria-hidden="true" />
            <h3 class="font-display text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.1] text-ink">{{ k.titel }}</h3>
            <span class="max-w-[36ch] text-[clamp(1rem,1.3vw,1.125rem)] leading-[1.5] text-ink/85">{{ k.text }}</span>
            <span class="knopf mt-vg-xs inline-flex min-h-11 items-center rounded bg-ink px-6 py-3 font-semibold text-(--sec) transition-colors duration-300 group-hover:bg-mauve-300 group-hover:text-(--vg-ink)">{{ k.cta || 'Weiterlesen' }}</span>
          </span>
        </component>
      </li>
    </ul>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .karte .bild { transition: transform .55s ease }
  .karte:hover .bild { transform: scale(1.04) }
}
</style>
