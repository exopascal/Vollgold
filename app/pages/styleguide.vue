<!-- Styleguide: Tokens, Typografie und Bausteine live aus app/assets/tokens.json.
     Ausführlicher Markenleitfaden: docs/styleguide/README.md (Haltung, Sprache, Farbe, Typo, Bildsprache, Bewegung, Logo, Barrierefreiheit). -->
<script setup lang="ts">
import tokens from '~/assets/tokens.json'
import '~/assets/css/typo-alternativen.css'
useSeoMeta({ title: 'Styleguide – Vollgold', robots: 'noindex' })
const colors = tokens.color.tokens
const groups = tokens.type.groups
const fam: Record<string, string> = tokens.type.families
const spacing = tokens.spacing.tokens

// Wiederkehrende Klassen dieser Seite
const h2 = 'mb-6 border-b border-hairline pb-3 text-h2 leading-[1.1]'
const code = 'font-mono text-spec leading-[normal] font-medium text-muted'
const small = 'text-[.8125rem] leading-[1.45] text-muted'

// Schrift-Alternativen: eine Option auf der ganzen Seite ausprobieren (plugins/typo-test.client.ts liest die Wahl beim Laden)
// Handschrift-Vergleich: Bilder aus der MyFonts-Vorschau. Maßstab grob so, dass „Seitengröße“ etwa der Handschrift-Größe (1.75rem) entspricht.
const hsGross = ref(false)
const hsMass = computed(() => hsGross.value ? 0.6 : 0.28)
const hsFarbe = ref<'mauve' | 'ink'>('mauve')

function testen(id: string) {
  localStorage.setItem(TYPO_TEST_KEY, id)
  location.href = '/'
}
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
      <h2 :class="h2">Schrift-Alternativen</h2>
      <p class="mb-8 max-w-[46rem]">Display- und Textschrift im Vergleich, mit echten Vollgold-Sätzen. Handschrift (Caveat) und Werkstattnotiz (JetBrains Mono) bleiben gleich. Die Größen sind auf Instrument Serif abgestimmt – breitere Schriften wirken deshalb größer und werden nach der Wahl nachjustiert. „Auf der ganzen Seite testen“ gilt nur in diesem Browser.</p>
      <div class="grid gap-8">
        <article
          v-for="o in typoAlternativen" :key="o.id"
          class="grid gap-6 rounded border border-hairline bg-white p-6 font-sans md:p-10"
          :style="{ '--vg-font-display': o.display, '--vg-font-sans': o.sans }"
        >
          <header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-hairline pb-3">
            <code :class="code">{{ o.id.toUpperCase() }} · {{ o.name }}</code>
            <span class="eyebrow text-gold">{{ o.charakter }}</span>
          </header>
          <div class="grid gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr]">
            <div class="grid content-start gap-4">
              <span class="eyebrow text-gold">Eheringe · seit 1955</span>
              <p class="font-display text-display-l leading-none text-ink">Momente, die <em class="text-mauve-500">bleiben.</em></p>
              <h2 class="text-ink">Drei Generationen, ein Handwerk.</h2>
              <p class="text-body-l">Zwei mit Herz &amp; Haltung: Sarah und Sascha sägen, löten und fassen eure Ringe in Burgdorf und Burgwedel – von Hand und mit CAD. Bevor Gold fließt, probiert ihr ein Kunststoffmodell an.</p>
              <span class="eyebrow text-gold">585 Gelbgold · 4,5 mm · bombiert</span>
              <div class="flex flex-wrap gap-4">
                <UiButton href="#">Termin vereinbaren</UiButton>
                <UiButton href="#" ghost>Eheringe ansehen</UiButton>
              </div>
            </div>
            <div class="grid content-start gap-4 lg:border-l lg:border-hairline lg:pl-12">
              <p class="font-display text-h2 leading-[1.1] text-ink">Ringe aus <em class="text-mauve-500">eurer</em> Geschichte</p>
              <p class="text-body"><b class="font-semibold text-ink">Ringgrößen-Garantie.</b> Wir garantieren, dass eure Ringe ein Leben lang passen. Ändert sich eure Ringgröße, passen wir den Ring kostenlos an.</p>
              <p class="kicker text-ink">Familiengold · Umarbeitung</p>
              <p :class="small">{{ o.warum }}</p>
              <button
                type="button" class="inline-flex min-h-11 items-center justify-self-start rounded border border-ink px-5 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                @click="testen(o.id)"
              >Auf der ganzen Seite testen</button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section>
      <h2 :class="h2">Handschrift-Alternativen</h2>
      <p class="mb-6 max-w-[46rem]">Lebendiger und filigraner als Caveat. Die Kandidaten sind kostenpflichtig (MyFonts) und hier deshalb als Bilder aus der MyFonts-Vorschau zu sehen – Caveat daneben live. „Seitengröße“ ist eine Annäherung an die echte Größe auf der Website.</p>
      <div class="mb-6 flex flex-wrap gap-3">
        <button v-for="m in [false, true]" :key="String(m)" type="button" class="min-h-11 rounded border px-4 font-semibold" :class="hsGross === m ? 'border-ink bg-ink text-paper-100' : 'border-hairline text-ink'" :aria-pressed="hsGross === m" @click="hsGross = m">{{ m ? 'Groß' : 'Seitengröße' }}</button>
        <span class="w-4" />
        <button v-for="f in (['mauve', 'ink'] as const)" :key="f" type="button" class="min-h-11 rounded border px-4 font-semibold" :class="hsFarbe === f ? 'border-ink bg-ink text-paper-100' : 'border-hairline text-ink'" :aria-pressed="hsFarbe === f" @click="hsFarbe = f">{{ f === 'mauve' ? 'Mauve (wie auf der Seite)' : 'Schiefer' }}</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-hairline align-bottom">
              <th class="py-3 pr-6 font-normal"><code :class="code">Probe</code></th>
              <th v-for="a in handschriftAlternativen" :key="a.id" class="py-3 pr-6 font-normal">
                <a :href="a.url" target="_blank" rel="noopener" :class="code" class="underline">{{ a.name }}</a>
                <small v-if="a.preis" class="block" :class="small">{{ a.preis }} · Web-Lizenz prüfen</small>
              </th>
              <th class="py-3 pr-6 font-normal"><code :class="code">Caveat (aktuell)</code></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in handschriftProben" :key="p.text" class="border-b border-hairline align-middle">
              <td class="py-4 pr-6"><small :class="small">{{ p.wo }}</small></td>
              <td v-for="a in handschriftAlternativen" :key="a.id" class="py-4 pr-6">
                <span
                  v-if="a.bilder[i]" role="img" :aria-label="`${p.text} in ${a.name}`" class="block"
                  :style="{
                    width: `${a.bilder[i]!.b * hsMass / 16}rem`, height: `${a.bilder[i]!.h * hsMass / 16}rem`,
                    background: hsFarbe === 'mauve' ? 'var(--vg-mauve-500)' : 'var(--vg-ink)',
                    mask: `url(/img/handschrift-test/${a.id}-${i + 1}.png) center / contain no-repeat`
                  }"
                />
                <small v-else :class="small">Bild fehlt</small>
              </td>
              <td class="py-4 pr-6 whitespace-nowrap font-hand leading-[1.1] font-medium" :style="{ color: hsFarbe === 'mauve' ? 'var(--vg-mauve-500)' : 'var(--vg-ink)', fontSize: hsGross ? '3.75rem' : 'var(--vg-size-hand)' }">{{ p.text }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul class="mt-4 grid gap-1">
        <li v-for="a in handschriftAlternativen.filter(x => x.hinweis)" :key="a.id"><small :class="small">{{ a.name }}: {{ a.hinweis }}</small></li>
      </ul>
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
