<!-- Kopfzeile: Logo links · Menü mittig · „Termin buchen“ rechts (Raster 1fr auto 1fr → Menü steht exakt in der Mitte).
     Mobil: Logo + Termin-Button + Menü-Button (MobilMenue: Ringe-Icon, aufklappende Schatulle). `top` am <header> ist nur Hook: ringReise.js misst daran die Höhe der Kopfzeile.
     Lieblingsring (vor „Termin buchen“): Icon des gewählten Rings, Klick öffnet das Mega-Menü mit allen Ringen (LieblingsringMenue). -->
<script setup lang="ts">
const links = [
  { href: '#sortiment', label: 'Eheringe' },
  { href: '#sortiment', label: 'Verlobungsringe' },
  { href: '#unikate', label: 'Unikate' }
]
const mobilLinks = [...links, { href: '/familie-vollgold', label: 'Familie Vollgold' }, { href: '/journal', label: 'Journal' }]
</script>

<template>
  <header class="top fixed inset-x-0 top-0 z-4 grid grid-cols-[1fr_auto] items-center gap-x-5 border-b border-hairline bg-paper-100 px-5 pt-[max(.5rem,env(safe-area-inset-top))] pb-2 text-ink md:grid-cols-[1fr_auto_1fr] md:px-rahmen md:pt-[max(.75rem,env(safe-area-inset-top))] md:pb-3 xl:gap-x-8">
    <a class="absolute top-0 left-4 z-10 -translate-y-[120%] rounded bg-ink px-4 py-3 text-paper-100 underline focus:translate-y-4" href="#inhalt">Zum Inhalt springen</a>
    <!-- external: echter Seitenaufruf statt Router – die Startseite lädt immer neu und beginnt oben im Hero (auch von der Startseite selbst aus) -->
    <NuxtLink to="/" external class="block justify-self-start leading-[0] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink" aria-label="Vollgold Schmiede – Startseite">
      <!-- Logo 191×106 px → bei 3,25rem gut 2× scharf; multiply: weißer Bildgrund verschwindet im Papierton -->
      <img class="block h-11 w-auto mix-blend-multiply md:h-13" src="/img/vollgold-logo.png.avif" alt="" width="191" height="106" fetchpriority="high" decoding="async">
    </NuxtLink>
    <nav class="hidden gap-5 md:flex xl:gap-[clamp(1.25rem,2.6vw,2.5rem)]" aria-label="Hauptnavigation">
      <a
        v-for="l in links" :key="l.label" :href="l.href" :class="l.class"
        class="goldlinie mb-1.5 pt-3 pb-1.5 text-spec leading-none tracking-[.12em] text-ink uppercase no-underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink xl:tracking-[.16em]"
      >{{ l.label }}</a>
    </nav>
    <div class="flex items-center gap-3 justify-self-end">
      <LieblingsringMenue />
      <a class="inline-flex min-h-11 items-center rounded bg-ink px-[1.1rem] py-[.7rem] text-spec leading-none font-semibold tracking-[.12em] whitespace-nowrap text-paper-100 uppercase no-underline transition-[background-color,color] duration-300 hover:bg-mauve-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink md:px-6 md:py-3 md:tracking-[.16em]" href="#termin">Termin<span class="max-xs:hidden">&nbsp;buchen</span></a>
      <MobilMenue :links="mobilLinks" />
    </div>
  </header>
</template>
