<!-- Textlink: Im Ruhezustand macht ein Winkel „>“ hinter dem Text den Link erkennbar (nicht nur über die Farbe, WCAG 1.4.1).
     Die Goldlinie (`goldlinie` in main.css) erscheint erst bei Hover – und bei Tastaturfokus, denn dort gibt es kein Hover.
     `extern`: Pfeil ↗ statt Winkel (öffnet neues Fenster – den Hinweis für Screenreader setzt die Aufruferin als sr-only-Text).
     Mit `href` ein <a> (Navigation), sonst ein <button> (Aktion auf der Seite). Zeichen sind aria-hidden, Screenreader lesen nur den Linktext.
     inline-block: Trefferfläche mind. 24 px hoch (WCAG 2.5.8). Fokusring in --ink: dunkel auf Papier, hell im Werktisch. -->
<script setup lang="ts">
defineProps<{ href?: string, extern?: boolean }>()
</script>

<template>
  <component
    :is="href ? linkTag(href) : 'button'" :href="href" :type="href ? undefined : 'button'"
    class="goldlinie group/link inline-block cursor-pointer justify-self-start pb-[3px] font-semibold text-ink no-underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
  >
    <slot /><span v-if="extern" class="ml-1" aria-hidden="true">↗</span><svg
      v-else class="ml-1.5 inline-block h-[.7em] w-[.42em] align-[-.02em] transition-transform duration-300 group-hover/link:translate-x-0.5 group-focus-visible/link:translate-x-0.5 motion-reduce:transition-none"
      viewBox="0 0 6 10" fill="none" aria-hidden="true"
    ><path d="M1 1l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
  </component>
</template>
