<!-- Lieblingsring-Wahl in der Kopfzeile (Styleguide: components/Lieblingsring.md).
     Button = Icon des aktuellen Lieblingsrings. Klick öffnet ein Mega-Menü: Paneel über die volle Breite unter der Kopfzeile,
     alle fünf Ringe und der Kettenanhänger nebeneinander (mobil seitlich wischbar). Ein Klick auf einen Ring wählt ihn und schließt das Menü.
     Barrierefrei (Disclosure, kein Dialog): aria-expanded/aria-controls, Fokus springt auf den gewählten Ring, Esc / Klick daneben /
     Fokus verlässt das Menü → zu (Esc gibt den Fokus an den Button zurück). Ringe als Buttons mit aria-pressed.
     Liegt im <header> (position: fixed) → das Paneel hängt mit absolute/top-full direkt unter der Kopfzeile. -->
<script setup lang="ts">
import type { LieblingsringId } from '~/composables/useLieblingsring'

const { id, ring, waehlen } = useLieblingsring()
const offen = ref(false)
const btn = ref<HTMLButtonElement>()
const wurzel = ref<HTMLElement>()
const paneel = ref<HTMLElement>()
const panelId = useId()

async function oeffnen() {
  offen.value = true
  await nextTick()
  paneel.value?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })
}
function schliessen(fokusZurueck = false) {
  if (!offen.value) return
  offen.value = false
  if (fokusZurueck) btn.value?.focus()
}
// Trennstellen für schmale Kacheln (weiches Trennzeichen): „Verlobungs-ring“, „Ketten-anhänger“ statt automatisch mitten im Wort
const trennen = (name: string) => name.replace('Verlobungsring', 'Verlobungs\u00ADring').replace('Kettenanhänger', 'Ketten\u00ADanhänger')
const umschalten = () => (offen.value ? schliessen() : oeffnen())

function auswaehlen(neu: LieblingsringId) {
  waehlen(neu)
  schliessen(true)
}

// Klick daneben oder Fokus wandert aus dem Menü (Tab) → zu
function draussen(e: Event) {
  if (offen.value && wurzel.value && !wurzel.value.contains(e.target as Node)) schliessen()
}
const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && offen.value) schliessen(true) }
onMounted(() => {
  document.addEventListener('pointerdown', draussen)
  document.addEventListener('focusin', draussen)
  document.addEventListener('keydown', esc)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', draussen)
  document.removeEventListener('focusin', draussen)
  document.removeEventListener('keydown', esc)
})
const route = useRoute()
watch(() => route.fullPath, () => schliessen())
</script>

<template>
  <div ref="wurzel">
    <button
      ref="btn"
      type="button"
      class="grid size-11 cursor-pointer place-items-center rounded text-ink transition-colors duration-300 hover:bg-mauve-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink aria-expanded:bg-mauve-100"
      :aria-expanded="offen"
      :aria-controls="panelId"
      :aria-label="`Lieblingsstück: ${ring.name}`"
      :title="`Lieblingsstück: ${ring.name}`"
      @click="umschalten"
    >
      <UiRingIcon :typ="id" class="size-8" />
    </button>
    <span class="sr-only" aria-live="polite">Lieblingsstück: {{ ring.name }}</span>

    <Transition
      enter-from-class="opacity-0 -translate-y-2" leave-to-class="opacity-0 -translate-y-2"
      enter-active-class="transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none"
      leave-active-class="transition-[opacity,translate] duration-200 ease-in motion-reduce:transition-none"
    >
      <div
        v-show="offen" :id="panelId" ref="paneel"
        class="absolute inset-x-0 top-full border-b border-hairline bg-paper-100 shadow-lift md:px-rahmen"
        role="group" aria-labelledby="lieblingsring-titel"
      >
        <div class="grid gap-vg-s py-vg-m min-[90rem]:grid-cols-[minmax(12rem,1fr)_3fr] min-[90rem]:items-center md:gap-vg-m min-[90rem]:gap-vg-l md:py-vg-l">
          <div class="grid gap-vg-xs px-5 md:px-0">
            <p id="lieblingsring-titel" class="eyebrow text-gold">Dein Lieblingsstück</p>
            <p class="max-w-[26rem] text-small text-muted">Wähl dein Stück – es begleitet dich beim Seitenwechsel und über die Startseite.</p>
          </div>
          <!-- Bis xl: zwei Dreierreihen übereinander, alles ohne Scrollen sichtbar. Ab xl (1024px) sechs Spalten in einer Reihe; ab 90rem steht der Text links daneben (vorher reicht die Breite für „Kettenanhänger“ nicht). -->
          <ul class="grid grid-cols-3 gap-x-1 gap-y-vg-xs px-3 md:gap-x-vg-xs md:px-0 xl:grid-cols-6">
            <li v-for="r in LIEBLINGSRINGE" :key="r.id">
              <button
                type="button"
                class="goldlinie group grid w-full cursor-pointer justify-items-center gap-vg-xs rounded px-1 pt-vg-xs pb-vg-s text-muted md:px-2 md:pt-vg-s transition-colors duration-300 hover:bg-mauve-100 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-pressed:bg-position-[0_100%] aria-pressed:bg-size-[100%_2px] aria-pressed:text-ink"
                :aria-pressed="r.id === id"
                @click="auswaehlen(r.id)"
              >
                <UiRingIcon :typ="r.id" class="size-14 text-ink transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none md:size-20" />
                <span class="text-spec leading-tight tracking-[.06em] uppercase hyphens-manual md:tracking-[.08em]">{{ trennen(r.name) }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </Transition>
  </div>
</template>
