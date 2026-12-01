<!-- Typo-Satz auf dem Werktisch (einzige dunkle Section).
     Die Ring-Reise zerlegt Headline und Absatz in Buchstaben und baut sie scroll-gesteuert aus Goldfunken auf.
     Hooks für lib/ringReise.js: `rr-pin calm claim`, `rr__sec`, `txt txt--claim`.
     overflow-clip: Der Sticky-Hintergrund (-mb-[100lvh]) darf nicht ins Sortiment ragen, sonst blitzt der Werktisch beim ersten schnellen Scrollen durch.
     before am Text: leichte Lesefläche, Funken bleiben sichtbar. -->
<template>
  <div class="rr-pin calm claim werktisch relative h-[300vh] max-w-full overflow-clip bg-(--sec) text-ink">
    <figure class="pointer-events-none sticky top-0 z-0 -mb-[100lvh] h-lvh overflow-hidden after:absolute after:inset-0 after:bg-[radial-gradient(80%_75%_at_50%_45%,transparent_40%,rgba(36,28,23,.55))]" aria-hidden="true"><img class="block size-full object-cover" src="/img/werktisch.jpg" alt="" decoding="async"></figure>
    <section class="rr__sec sticky top-0 z-2 flex h-lvh touch-pan-y items-center justify-center px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom)+var(--bar))] text-center md:px-gutter md:pt-16 md:pb-[calc(4rem+var(--bar))]" aria-labelledby="claim-h">
      <div
        class="txt txt--claim relative z-3 grid max-w-[52rem] justify-items-center gap-7 [text-shadow:0_0_1.2rem_rgba(36,28,23,.9),0_0_.35rem_rgba(36,28,23,.8)] will-change-[transform,opacity] max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:p-5
          before:pointer-events-none before:absolute before:-inset-x-24 before:-inset-y-16 before:-z-1 before:bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sec)_55%,transparent)_50%,transparent)] before:mask-[radial-gradient(closest-side,#000_70%,transparent)]
          max-md:before:inset-x-0 max-md:before:-inset-y-14 max-md:before:mask-[linear-gradient(transparent,#000_30%,#000_70%,transparent)]"
      >
        <h2 id="claim-h" class="text-[clamp(2.75rem,8vw,6.5rem)] leading-none">Was bleibt, <em class="text-gold italic">schmieden</em> wir.</h2>
        <p class="max-w-[38rem] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-[1.7] text-ink">Wir leben Schmuck – das liegt wohl in unserer Familie. Seit drei Generationen fertigen wir Ringe und Schmuckstücke, die Geschichten tragen. Eure Geschichte.</p>
      </div>
    </section>
  </div>
</template>
