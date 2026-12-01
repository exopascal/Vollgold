<!-- Styleguide: Tokens, Typografie und Bausteine live aus app/assets/tokens.json.
     Ausführlicher Markenleitfaden: docs/styleguide/README.md (Haltung, Sprache, Farbe, Typo, Bildsprache, Bewegung, Logo, Barrierefreiheit). -->
<script setup lang="ts">
import tokens from '~/assets/tokens.json'
useSeoMeta({ title: 'Styleguide – Vollgold', robots: 'noindex' })
const colors = tokens.color.tokens
const groups = tokens.type.groups
const fam: Record<string, string> = tokens.type.families
const spacing = tokens.spacing.tokens

// Wiederkehrende Klassen dieser Seite
const h2 = 'mb-6 border-b border-hairline pb-3 text-h2 leading-[1.1]'
const code = 'font-mono text-spec leading-[normal] font-medium text-muted'
const small = 'text-[.8125rem] leading-[1.45] text-muted'
</script>

<template>
  <div class="mx-auto grid max-w-[72rem] gap-16 px-gutter pt-12 pb-24">
    <header>
      <NuxtLink to="/" class="text-muted underline">← Startseite</NuxtLink>
      <h1 class="my-2 text-[clamp(3rem,7vw,5rem)] leading-none">Vollgold <em>Styleguide</em></h1>
      <p>Klar, einfach, detailreich. Quarz und Schiefer aus dem Golderz, Gold als Material, Mauve nur als Highlight.</p>
    </header>

    <section>
      <h2 :class="h2">Farbe</h2>
      <ul class="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-6">
        <li v-for="c in colors" :key="c.name" class="grid content-start gap-1">
          <span class="block h-18 rounded shadow-[inset_0_0_0_1px_rgba(43,36,32,.12)]" :style="{ background: c.value.light }" />
          <b>{{ c.name }}</b><code :class="code">{{ c.value.light }}</code>
          <small :class="small">{{ c.usage }}</small>
        </li>
      </ul>
    </section>

    <section>
      <h2 :class="h2">Typografie</h2>
      <div v-for="g in groups" :key="g.name">
        <div v-for="s in g.styles" :key="s.name" class="grid gap-x-8 gap-y-1 border-b border-hairline py-4 md:grid-cols-[12rem_1fr]">
          <code :class="code">{{ s.name }} · {{ s.fontSize }}</code>
          <p class="text-ink" :style="{ fontFamily: fam[g.family], fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight, letterSpacing: s.letterSpacing || 'normal' }">{{ s.sample }}</p>
          <small class="md:col-start-2" :class="small">{{ s.usage }}</small>
        </div>
      </div>
      <p class="font-hand text-[1.6rem] leading-[normal] font-medium">Handschrift (Caveat) – nur für Notizen und Hinweise</p>
    </section>

    <section>
      <h2 :class="h2">Abstände &amp; Ecken</h2>
      <ul class="my-4 grid gap-3">
        <li v-for="s in spacing" :key="s.name" class="grid items-center gap-4 md:grid-cols-[7rem_12rem_1fr]"><span class="block h-3 bg-mauve-300" :style="{ width: s.value }" /><code :class="code">{{ s.name }} · {{ s.value }}</code><small :class="small">{{ s.usage }}</small></li>
      </ul>
      <p><code :class="code">--vg-radius: 0.125rem</code> – der einzige Eckenradius, wie eine gebrochene Kante.</p>
    </section>

    <section>
      <h2 :class="h2">Bausteine</h2>
      <div class="mb-8 flex flex-wrap items-center gap-6">
        <UiButton href="#">Termin vereinbaren</UiButton>
        <UiButton href="#" ghost>Eheringe ansehen</UiButton>
        <UiTextLink href="#">Link mit Goldlinie</UiTextLink>
        <span class="eyebrow text-gold">Eyebrow · Werkstattnotiz</span>
      </div>
      <div class="mb-8 flex flex-wrap items-center gap-6"><UiMetalSwitch inline /></div>
      <h3 class="my-[1em] text-[1.17em] font-bold">Headline mit Highlight-Wort</h3>
      <h2 :class="h2">Was bleibt, wird <em>tragbar.</em></h2>
    </section>
  </div>
</template>
