<!-- Kopfzeile: Logo links · Menü mittig · „Termin buchen“ rechts (Raster 1fr auto 1fr → Menü steht exakt in der Mitte).
     Mobil: Logo + Termin-Button, Menü ausgeblendet. -->
<template>
  <header class="top">
    <a class="skip" href="#inhalt">Zum Inhalt springen</a>
    <NuxtLink to="/" class="logo" aria-label="Vollgold Schmiede – Startseite">
      <img src="/img/vollgold-logo.png.avif" alt="" width="191" height="106" fetchpriority="high" decoding="async">
    </NuxtLink>
    <nav class="top__nav" aria-label="Hauptnavigation">
      <a href="#sortiment">Eheringe</a>
      <a href="#sortiment">Verlobungsringe</a>
      <a href="#sortiment">Unikate</a>
      <a href="#familiengold">Familiengold</a>
    </nav>
    <a class="top__cta" href="#termin">Termin<span class="top__cta-x">&nbsp;buchen</span></a>
  </header>
</template>
