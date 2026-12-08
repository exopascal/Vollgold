<!-- Info-Text mit Bild (Template-Section): große mehrzeilige Headline + Fließtext, darunter ein großes Bild mit Handschrift-Notizen,
     optional Stimmen (Zitate mit Name, z. B. von Sarah und Sascha) und ein zweiter Block „Detail“ (Bild links, Text rechts, kleines Bild mit Notiz darunter). Texte + Bilder: content/*.md → abschnitte.info.
     - Headline: Zeilenumbrüche aus dem CMS bleiben stehen, ein *Wort* kursiv in Mauve.
     - Fließtext: **fett** = Kernaussage in Schiefer, der Rest in Granit (UiFliesstext).
     - Notizen: Handschrift in Mauve (Styleguide: Highlight, max. 1× pro Ansicht – darum höchstens zwei, weit auseinander). Ab lg seitlich am Bild mit Pfeil, darunter als Bildunterschrift.
     - Freisteller (bild.freigestellt, PNG mit Transparenz): Text links, Bild rechts auf einer Fläche in Quarzgrau, Köpfe ragen heraus (siehe docs/styleguide/components/InfoBild.md).
     - Bilder werden nicht beschnitten (natürliches Seitenverhältnis). Hochformat (hoehe > breite) bekommt eine schmalere Spalte (6–10) statt 4–10. Bewegung nur per CSS-Scroll-Timeline (.auf in main.css), kein Pin.
     z-2 + Hintergrund: liegt über dem fixen 3D-Canvas der Ring-Reise.
     ringBuehne (Startseite): Section ohne eigene Ebene und ohne Hintergrund (Seitengrund = Quarz), damit der Ring der zweiten Etappe
     (lib/ringReise.js) durch sie wandert: Text und Personen (PNG) liegen über dem Ring (z-2), die quarzgraue Fläche darunter.
     Hooks: data-rr="kopf" | "bild" | "fakten" | "stimmen" | "notiz" (Handschrift unter dem Freisteller, mobil vom Ring freigelegt), data-rr="text" (Textspalte) und [data-rr-frei] (Kennzahlen) = Text, den der fahrende Ring freilegt. -->
<script setup lang="ts">
type Bild = { src: string, alt: string, position?: string, breite?: number, hoehe?: number, freigestellt?: boolean }
type Notiz = { text: string, seite?: 'links' | 'rechts', stil?: 'hand' | 'gross' }
type CollageItem = { notiz: string, stil?: 'hand' | 'gross', bild: { src?: string, alt: string, breite?: number, hoehe?: number } }
const props = defineProps<{
  id?: string
  ringBuehne?: boolean
  text?: {
    eyebrow?: string
    headline: string
    text?: string
    bild?: Bild & { notizen?: Notiz[] }
    fakten?: { zahl: string, text: string }[]
    collage?: CollageItem[]
    stimmen?: { zitat: string, name: string, rolle?: string }[]
    detail?: { notiz?: string, text?: string, bild?: Bild, bildKlein?: Bild & { notiz?: string } }
  }
}>()
const frei = computed(() => !!props.text?.bild?.src && !!props.text.bild.freigestellt)
const hoch = (b?: Bild) => !!b?.breite && !!b?.hoehe && b.hoehe > b.breite
const absaetze = (t?: string) => (t || '').split(/\n\s*\n/).map(a => a.trim()).filter(Boolean)
</script>

<template>
  <section :id="id" class="relative overflow-x-clip px-5 py-vg-xl md:px-rahmen md:py-[8rem]" :class="ringBuehne ? '' : 'z-2 bg-(--sec)'" :aria-labelledby="id ? `${id}-h` : undefined">
    <!-- Freisteller (PNG mit Transparenz), ab lg: Text links (Spalte 1–5), Bild in Spalte 6–12.
         Das Bild beginnt neben dem zweiten Absatz: Die Köpfe stehen etwa auf Höhe von „Bei uns steht …“ (negativer Abstand = Kopfhöhe im Bild).
         Die Personen stehen auf einer Fläche in Quarzgrau, Köpfe und Schultern ragen heraus; die Bildunterkante liegt auf der Unterkante der Fläche.
         Notiz links unter dem Text mit Pfeil zum Bild. Mobil: Text, Bild (Fläche bis an den Rand), Notiz mit Pfeil nach oben. -->
    <div v-if="frei" class="grid gap-vg-l lg:grid-cols-12 lg:gap-x-vg-m lg:gap-y-0">
      <div data-rr="text" class="auf relative z-2 grid max-w-[44rem] gap-vg-m lg:col-span-5 lg:row-start-1">
        <p v-if="text?.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
        <h2 :id="id ? `${id}-h` : undefined" data-rr="kopf" class="text-[clamp(2.75rem,7vw,6rem)] leading-[.95] tracking-[-.01em] whitespace-pre-line"><UiBetont :text="text?.headline" /></h2>
        <UiFliesstext v-if="absaetze(text?.text)[0]" :text="absaetze(text?.text)[0]!" class="max-w-[34rem] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.6] lg:mt-vg-m" />
      </div>
      <div v-if="absaetze(text?.text).length > 1" data-rr="text" class="auf relative z-2 grid gap-vg-s max-lg:-mt-8 lg:gap-vg-m lg:col-span-5 lg:row-start-2 lg:pt-vg-m">
        <UiFliesstext v-for="(a, i) in absaetze(text?.text).slice(1)" :key="i" :text="a" class="max-w-[34rem] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.6]" />
      </div>
      <!-- Fläche und Personen auf eigenen Ebenen: Fläche unter dem 3D-Ring, Personen darüber. Der Container selbst bildet keine Ebene
           (kein z-index, kein transform), sonst lägen beide zusammen unter oder über dem Ring. -->
      <div class="relative -mx-5 grid md:mx-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-2 lg:-mt-[9%]">
        <div class="auf absolute inset-x-0 bottom-0 h-[68%] bg-paper-200 md:rounded" aria-hidden="true" />
        <figure class="auf relative z-2 grid">
          <img
            data-rr="bild"
            class="relative mx-auto block w-full max-w-[40rem] lg:max-w-none"
            :src="text!.bild!.src" :alt="text!.bild!.alt" :width="text!.bild!.breite" :height="text!.bild!.hoehe"
            loading="lazy" decoding="async"
          >
        </figure>
      </div>
      <!-- Notiz (Handschrift, Pfeil zum Bild) + Werkstattnotizen: links unter dem Text, unten bündig mit dem Bild. Mobil unter dem Bild. -->
      <!-- Mehrere Notizen: nur die erste trägt den Pfeil zum Bild, die weiteren stehen eng darunter. stil gross = Instrument Serif in Schiefer (z. B. Namen), sonst Handschrift. -->
      <div class="relative z-2 grid gap-vg-l lg:col-span-5 lg:row-start-3 lg:self-end lg:pb-vg-l">
        <div v-if="text!.bild!.notizen?.length" :data-rr="ringBuehne ? 'notizen' : undefined" class="grid gap-vg-xs">
        <p
          v-for="(n, i) in text!.bild!.notizen || []" :key="i"
          :data-rr="ringBuehne ? 'notiz' : undefined"
          class="flex flex-col items-center text-center lg:flex-row lg:items-end lg:justify-end lg:gap-vg-xs lg:text-right"
          :class="n.stil === 'gross' ? 'gross' : 'notiz'"
        >
          <svg v-if="i === 0" class="pfeil size-10 shrink-0 text-mauve-500 lg:order-last" viewBox="0 0 40 40" aria-hidden="true">
            <path class="max-lg:hidden" d="M6 6c4 10 12 19 26 24" /><path class="max-lg:hidden" d="M24 33l9-3-4-8" />
            <path class="lg:hidden" d="M20 36c-6-8-6-19 0-30" /><path class="lg:hidden" d="M13 12l7-7 6 8" />
          </svg>
          <span class="whitespace-pre-line" :class="{ 'lg:mr-[3rem]': i > 0 }">{{ n.text }}</span>
        </p>
        </div>
        <!-- Linie unter jedem Fakt: auf ihr rollt der Ring (Startseite, ab lg). Mobil untereinander, links eine freie Spur: dort fährt der Ring an ihnen hinunter -->
        <ul v-if="text?.fakten?.length" data-rr="fakten" class="auf grid gap-vg-m pl-[3.75rem] lg:mt-vg-l lg:grid-cols-3 lg:gap-vg-s lg:pl-0">
          <li v-for="(f, i) in text.fakten" :key="i" class="grid content-start gap-vg-xs border-b border-hairline pb-vg-s">
            <span data-rr-frei class="font-display text-[clamp(2.25rem,3.4vw,3rem)] leading-none text-ink">{{ f.zahl }}</span>
            <span data-rr-frei class="eyebrow leading-[1.5] text-gold [overflow-wrap:anywhere] hyphens-auto">{{ f.text }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Block 1: Headline + Text -->
    <div v-else class="auf relative z-2 grid max-w-[44rem] gap-vg-m">
      <p v-if="text?.eyebrow" class="eyebrow text-gold">{{ text.eyebrow }}</p>
      <h2 :id="id ? `${id}-h` : undefined" class="text-[clamp(2.75rem,7vw,6rem)] leading-[.95] tracking-[-.01em] whitespace-pre-line"><UiBetont :text="text?.headline" /></h2>
      <UiFliesstext v-for="(a, i) in absaetze(text?.text)" :key="i" :text="a" class="max-w-[34rem] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.6]" :class="{ 'mt-vg-m': i === 0 }" />
    </div>

    <!-- Collage unter dem Freisteller: Bilder mit Notiz und Pfeil (Familie, Archiv, Werkstatt) -->
    <SectionsWirCollage v-if="frei && text?.collage?.length" :items="text.collage" />

    <!-- Großes Bild mit Notizen: Bild in Spalte 4–10 (Hochformat 6–10), Notizen links davon bzw. rechts (11–12) -->
    <figure v-if="text?.bild?.src && !frei" class="relative z-2 mt-vg-l grid gap-x-vg-m gap-y-vg-s md:mt-vg-xl lg:grid-cols-12">
      <img
        class="auf w-full rounded lg:row-start-1" :class="hoch(text.bild) ? 'max-lg:mx-auto max-lg:max-w-[32rem] lg:col-span-5 lg:col-start-6' : 'lg:col-span-7 lg:col-start-4'"
        :src="text.bild.src" :alt="text.bild.alt" :width="text.bild.breite" :height="text.bild.hoehe"
        loading="lazy" decoding="async"
      >
      <figcaption
        v-for="(n, i) in text.bild.notizen || []" :key="i"
        class="notiz flex items-center gap-vg-xs lg:row-start-1 lg:flex-col"
        :class="n.seite === 'rechts'
          ? 'lg:col-span-2 lg:col-start-11 lg:items-start lg:self-end lg:pb-[12%]'
          : (hoch(text.bild) ? 'lg:col-span-3 lg:col-start-3' : 'lg:col-span-3 lg:col-start-1') + ' lg:items-end lg:self-end lg:pb-[30%] lg:text-right'"
      >
        <!-- Pfeil: mobil nach oben aufs Bild, ab lg seitlich hinüber -->
        <svg class="pfeil size-10 shrink-0" :class="n.seite === 'rechts' ? 'lg:rotate-180' : 'lg:order-last'" viewBox="0 0 40 40" aria-hidden="true">
          <path class="max-lg:hidden" d="M6 6c4 10 12 19 26 24" /><path class="max-lg:hidden" d="M24 33l9-3-4-8" />
          <path class="lg:hidden" d="M20 36c-6-8-6-19 0-30" /><path class="lg:hidden" d="M13 12l7-7 6 8" />
        </svg>
        <span class="whitespace-pre-line">{{ n.text }}</span>
      </figcaption>
    </figure>

    <!-- Stimmen (optional): Zitate nebeneinander, Name als Werkstattnotiz -->
    <div v-if="text?.stimmen?.length" data-rr="stimmen" class="relative z-2 mt-vg-xl grid gap-vg-l md:mt-[8rem] md:grid-cols-2 md:gap-x-vg-xl">
      <figure v-for="(s, i) in text.stimmen" :key="i" class="auf grid content-start gap-vg-m border-t border-hairline pt-vg-m">
        <blockquote class="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.2] text-ink"><span class="text-gold-400" aria-hidden="true">„</span>{{ s.zitat }}<span class="text-gold-400" aria-hidden="true">“</span></blockquote>
        <figcaption class="eyebrow text-gold">{{ s.name }}<template v-if="s.rolle"> · {{ s.rolle }}</template></figcaption>
      </figure>
    </div>

    <!-- Block 2 (optional): Bild links, Text rechts, kleines Bild mit Notiz darunter -->
    <div v-if="text?.detail" class="relative z-2 mt-vg-xl grid items-start gap-vg-l md:mt-[10rem] md:grid-cols-12 md:gap-x-vg-l">
      <img
        v-if="text.detail.bild?.src"
        class="auf w-full rounded max-md:order-2 md:col-span-7"
        :src="text.detail.bild.src" :alt="text.detail.bild.alt" :width="text.detail.bild.breite" :height="text.detail.bild.hoehe"
        loading="lazy" decoding="async"
      >
      <div class="grid gap-vg-m md:col-span-5 md:max-w-[26rem]">
        <p v-if="text.detail.notiz" class="auf eyebrow flex items-center gap-vg-xs text-gold"><span class="size-2.5 rounded-full border-[1.5px] border-current" aria-hidden="true" />{{ text.detail.notiz }}</p>
        <UiFliesstext v-for="(a, i) in absaetze(text.detail.text)" :key="i" :text="a" class="auf text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.6]" />
        <figure v-if="text.detail.bildKlein?.src" class="mt-vg-m grid justify-items-center gap-vg-xs md:mt-vg-l">
          <img
            class="auf w-4/5 rounded"
            :src="text.detail.bildKlein.src" :alt="text.detail.bildKlein.alt" :width="text.detail.bildKlein.breite" :height="text.detail.bildKlein.hoehe"
            loading="lazy" decoding="async"
          >
          <figcaption v-if="text.detail.bildKlein.notiz" class="notiz flex flex-col items-center text-center">
            <svg class="pfeil size-10" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36c-6-8-6-19 0-30" /><path d="M13 12l7-7 6 8" /></svg>
            <span class="whitespace-pre-line">{{ text.detail.bildKlein.notiz }}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Handschrift-Notiz: Caveat in Mauve, nie unter 1.5rem (Styleguide) */
.notiz { font: 500 var(--vg-size-hand)/1.1 var(--vg-font-hand); color: var(--mauve) }
/* Große Notiz (z. B. Namen unter dem Freisteller): Display-Schrift in Schiefer, Pfeil bleibt Mauve */
.gross { font-family: var(--vg-font-display); font-size: clamp(2.25rem, 3.4vw, 3.25rem); line-height: 1; color: var(--vg-ink) }
.pfeil path { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round }
</style>
