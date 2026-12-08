<!-- Typo-Satz auf dem Werktisch (einzige dunkle Section). Texte: content/index.md → abschnitte.claim.
     Die Ring-Reise zerlegt Headline und Absatz in Buchstaben und baut sie scroll-gesteuert aus Goldfunken auf.
     Hooks für lib/ringReise.js: `rr-pin calm claim`, `rr__sec`, `txt txt--claim`.
     overflow-clip: Der Sticky-Hintergrund (-mb-[100lvh]) darf nicht ins Sortiment ragen, sonst blitzt der Werktisch beim ersten schnellen Scrollen durch.
     Mobil mittig zwischen fixer Kopfzeile (pt ≈ deren Höhe: Safe-Area + 3.5rem) und sichtbarer Unterkante (pb: Home-Indikator + --bar).
     Keine Lesefläche und nur ein knapper Text-Schatten: breite Schatten/Flächen ergeben einen dunklen Fleck auf dem Werktisch.
     Links darunter (abschnitte.claim.links): echte <a> als Textlinks, kein Button – sie führen woandershin. `claim__links` ist Hook für ringReise.js
     (blenden nach dem Text ein; bekommt ein Link den Tastaturfokus, scrollt die Seite dorthin, wo Text und Links voll stehen). -->
<script setup lang="ts">
defineProps<{ text?: { headline: string, text?: string, links?: { text: string, href: string }[] } }>()
</script>

<template>
  <div class="rr-pin calm claim werktisch relative h-[300vh] max-w-full overflow-clip bg-(--sec) text-ink">
    <figure class="pointer-events-none sticky top-0 z-0 -mb-[100lvh] h-lvh overflow-hidden after:absolute after:inset-0 after:bg-[radial-gradient(80%_75%_at_50%_45%,transparent_40%,rgba(36,28,23,.55))]" aria-hidden="true"><img class="block size-full object-cover" src="/img/werktisch.jpg" alt="" decoding="async"></figure>
    <section class="rr__sec sticky top-0 z-2 flex h-lvh touch-pan-y items-center justify-center px-5 pt-[calc(max(.5rem,env(safe-area-inset-top))+3.5rem)] pb-[calc(env(safe-area-inset-bottom)+var(--bar))] text-center md:px-gutter md:pt-16 md:pb-[calc(4rem+var(--bar))]" aria-labelledby="claim-h">
      <div
        class="txt txt--claim relative z-3 grid max-w-[52rem] justify-items-center gap-7 [text-shadow:0_1px_3px_rgba(36,28,23,.6)] will-change-[transform,opacity] max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:p-5"
      >
        <h2 id="claim-h" class="text-[clamp(2.75rem,8vw,6.5rem)] leading-none md:text-[clamp(2.75rem,9vw,6.5rem)]"><UiBetont :text="text?.headline" em-class="text-gold italic" /></h2>
        <p class="max-w-[38rem] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-[1.7] md:text-[clamp(1.2rem,1.6vw,1.3rem)] text-ink">{{ text?.text }}</p>
        <ul v-if="text?.links?.length" role="list" class="claim__links flex flex-wrap justify-center gap-x-10 gap-y-4 text-[clamp(1rem,1.3vw,1.125rem)] md:text-[1.125rem]">
          <li v-for="l in text.links" :key="l.href"><UiTextLink :href="l.href">{{ l.text }}</UiTextLink></li>
        </ul>
      </div>
    </section>
  </div>
</template>
