<!-- Familiengold: der Kettenanhänger schwingt wie ein Pendel herein. Hooks für lib/ringReise.js: `rr-pin calm`, `rr__sec`.
     Der Hintergrund liegt am Wrapper → Ring sichtbar, Text darüber. overflow-x-clip statt hidden: sticky bleibt intakt. -->
<template>
  <div id="familiengold" class="rr-pin calm h-[200vh] max-w-full overflow-x-clip bg-(--sec)">
    <section class="rr__sec sticky top-0 z-2 flex h-lvh touch-pan-y items-end px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom)+var(--bar))] md:items-center md:px-gutter md:pt-16 md:pb-[calc(4rem+var(--bar))]" aria-labelledby="fam-h">
      <UiStationText eyebrow="Familiengold"><h2 id="fam-h">Was bleibt, wird <em>tragbar.</em></h2><p>Wir bewahren, was dir wichtig ist, und machen es wieder tragbar.</p></UiStationText>
    </section>
  </div>
</template>
