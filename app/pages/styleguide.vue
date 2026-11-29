<!-- Styleguide: Tokens, Typografie und Bausteine live aus app/assets/tokens.json.
     Ausführlicher Markenleitfaden: docs/styleguide/README.md (Haltung, Sprache, Farbe, Typo, Bildsprache, Bewegung, Logo, Barrierefreiheit). -->
<script setup lang="ts">
import tokens from '~/assets/tokens.json'
useSeoMeta({ title: 'Styleguide – Vollgold', robots: 'noindex' })
const colors = tokens.color.tokens
const groups = tokens.type.groups
const fam: Record<string, string> = tokens.type.families
const spacing = tokens.spacing.tokens
</script>

<template>
  <div class="sg">
    <header class="sg__head">
      <NuxtLink to="/" class="sg__back">← Startseite</NuxtLink>
      <h1>Vollgold <em>Styleguide</em></h1>
      <p>Klar, einfach, detailreich. Quarz und Schiefer aus dem Golderz, Gold als Material, Mauve nur als Highlight.</p>
    </header>

    <section>
      <h2>Farbe</h2>
      <ul class="sg__swatches">
        <li v-for="c in colors" :key="c.name">
          <span class="sg__chip" :style="{ background: c.value.light }" />
          <b>{{ c.name }}</b><code>{{ c.value.light }}</code>
          <small>{{ c.usage }}</small>
        </li>
      </ul>
    </section>

    <section>
      <h2>Typografie</h2>
      <div v-for="g in groups" :key="g.name" class="sg__type">
        <div v-for="s in g.styles" :key="s.name" class="sg__row">
          <code>{{ s.name }} · {{ s.fontSize }}</code>
          <p :style="{ fontFamily: fam[g.family], fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight, letterSpacing: s.letterSpacing || 'normal' }">{{ s.sample }}</p>
          <small>{{ s.usage }}</small>
        </div>
      </div>
      <p class="sg__hand">Handschrift (Caveat) – nur für Notizen und Hinweise</p>
    </section>

    <section>
      <h2>Abstände &amp; Ecken</h2>
      <ul class="sg__space">
        <li v-for="s in spacing" :key="s.name"><span :style="{ width: s.value }" /><code>{{ s.name }} · {{ s.value }}</code><small>{{ s.usage }}</small></li>
      </ul>
      <p><code>--vg-radius: 0.125rem</code> – der einzige Eckenradius, wie eine gebrochene Kante.</p>
    </section>

    <section>
      <h2>Bausteine</h2>
      <div class="sg__demo">
        <a class="btn" href="#">Termin vereinbaren</a>
        <a class="btn btn--ghost" href="#">Eheringe ansehen</a>
        <a class="lnk" href="#">Link mit Goldlinie</a>
        <span class="over">Eyebrow · Werkstattnotiz</span>
      </div>
      <div class="sg__demo sg__demo--metal"><UiMetalSwitch /></div>
      <h3>Headline mit Highlight-Wort</h3>
      <h2 class="sg__h">Was bleibt, wird <em>tragbar.</em></h2>
    </section>
  </div>
</template>

<style scoped>
.sg{max-width:72rem;margin:0 auto;padding:3rem max(6vw,1.25rem) 6rem;display:grid;gap:4rem}
.sg__head h1{font:400 clamp(3rem,7vw,5rem)/1 var(--vg-font-display);margin:.5rem 0}
.sg__head h1 em,.sg__h em{color:var(--mauve)}
.sg__back{color:var(--muted)}
.sg h2{font:400 2rem/1.1 var(--vg-font-display);margin:0 0 1.5rem;border-bottom:1px solid var(--hair);padding-bottom:.75rem}
.sg__swatches{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:1.5rem}
.sg__swatches li{display:grid;gap:.25rem;align-content:start}
.sg__chip{display:block;height:4.5rem;border-radius:var(--vg-radius);box-shadow:inset 0 0 0 1px rgba(43,36,32,.12)}
.sg code{font:500 .8125rem var(--vg-font-mono);color:var(--muted)}
.sg small{color:var(--muted);font-size:.8125rem;line-height:1.45}
.sg__row{display:grid;grid-template-columns:12rem 1fr;gap:.25rem 2rem;padding:1rem 0;border-bottom:1px solid var(--hair)}
.sg__row p{margin:0;color:var(--ink)}
.sg__row small{grid-column:2}
.sg__hand{font:500 1.6rem var(--vg-font-hand);color:var(--muted)}
.sg__space{list-style:none;padding:0;display:grid;gap:.75rem}
.sg__space li{display:grid;grid-template-columns:7rem 12rem 1fr;align-items:center;gap:1rem}
.sg__space span{height:.75rem;background:var(--vg-mauve-300);display:block}
.sg__demo{display:flex;flex-wrap:wrap;gap:1.5rem;align-items:center;margin-bottom:2rem}
.sg__demo--metal :deep(.metal){position:static;opacity:1;visibility:visible;transform:none}
.sg__h{border:0}
@media(max-width:719px){.sg__row,.sg__space li{grid-template-columns:1fr}.sg__row small{grid-column:1}}
</style>
