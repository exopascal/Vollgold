<!-- Ring-Konfigurator: 3D-Ringpaar (three.js, lib/ringKonfigurator.js) oben, Beratungs-Chat unten.
     Fragen und Reaktionen stehen in lib/ringKonfigurator.daten.js. Jede Antwort verändert den Ring sofort.
     Lieblingsstück: Hat jemand eins gewählt (Kopfzeile oder Startseite), startet der Ring damit (VORAUSWAHL) und der Chat überspringt die
     Fragen, die das Stück schon beantwortet. Wechselt das Stück hier im Mega-Menü, beginnt der Chat mit dem neuen Stück von vorn. -->
<script setup lang="ts">
import { MATERIALS, SURF_LABEL, STONE_LABEL, PROFILES, FLOW, COMPARE_ORDER, VORAUSWAHL, ansicht } from '~/lib/ringKonfigurator.daten.js'
import type { LieblingsringId } from '~/composables/useLieblingsring'

type Msg = { id: number, von: 'bot' | 'ich', html: string, kopf?: string }
type Flow = (typeof FLOW)[number]

const viewerEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const chatEl = ref<HTMLElement | null>(null)
const msgs = ref<Msg[]>([])
const tippt = ref(false)
const aktuell = ref<Flow | null>(null)
const fertig = ref(false)
const hinweis = ref(true)
const webglFehlt = ref(false)
const kopiert = ref('')
const S = reactive<Record<string, string>>({})
const L = reactive<Record<string, string>>({})
const vergleichIdx = ref<number | null>(null)
let lauf = 0, aktivStueck: LieblingsringId | null = null   // lauf: Nummer des laufenden Chats; aktivStueck: womit er vorbelegt ist
let zaehler = 0, beschaeftigt = false, vergleichTimer: ReturnType<typeof setInterval> | undefined
let kfg: { show: (v: any, animiert?: boolean) => void, destroy: () => void } | null = null

const v = computed(() => ansicht(S, vergleichIdx.value))
const aktiveSchritte = computed(() => FLOW.filter(f => !(f as any).when || (f as any).when(S)))
const fortschritt = computed(() => Math.round(aktiveSchritte.value.filter(f => S[f.id] !== undefined).length / aktiveSchritte.value.length * 100))
const chips = computed(() => {
  const x = v.value
  const l = [MATERIALS[x.mat as keyof typeof MATERIALS].label, SURF_LABEL[x.surface as keyof typeof SURF_LABEL], `${x.wA} + ${x.wB} mm`, PROFILES[x.sA as keyof typeof PROFILES].label]
  if (x.stonesA || x.stonesB) l.push(STONE_LABEL[x.stoneSize as keyof typeof STONE_LABEL])
  return l
})
const hatStein = computed(() => v.value.stonesA || v.value.stonesB)
const standort = computed(() => S.location === 'burgwedel' ? 'Großburgwedel' : (S.location === 'burgdorf' || S.engraving === 'ja') ? 'Burgdorf' : 'Burgdorf oder Großburgwedel')
const konfigNr = ref('')
const zeilen = computed(() => {
  const x = v.value
  return [
    ['Budget', L.budget], ['Stil', L.style], ['Material', MATERIALS[x.mat as keyof typeof MATERIALS].label + (S.material === 'offen' ? ' (noch offen)' : '')],
    ['Ringe', L.same], ['Breite', `${x.wA} mm + ${x.wB} mm`], ['Oberfläche', SURF_LABEL[x.surface as keyof typeof SURF_LABEL]],
    ['Steine', hatStein.value ? STONE_LABEL[x.stoneSize as keyof typeof STONE_LABEL] + (x.stonesA && x.stonesB ? ' (beide)' : ' (ein Ring)') : 'keine'],
    ['Ringgröße', S.size === 'ja' ? 'bekannt' : 'wird im Termin gemessen'], ['Gravur', L.engraving], ['Standort', standort.value]
  ].filter(r => r[1]) as [string, string][]
})

const schlaf = (ms: number) => new Promise(r => setTimeout(r, ms))
const runter = () => nextTick(() => chatEl.value?.scrollTo({ top: chatEl.value.scrollHeight, behavior: 'smooth' }))
function neu(m: Omit<Msg, 'id'>) { msgs.value.push({ id: ++zaehler, ...m }); runter() }
async function bot(html: string, kopf?: string) {
  const nr = lauf
  tippt.value = true; runter()
  await schlaf(450 + Math.min(650, html.length * 4))
  if (nr !== lauf) return false   // Chat wurde inzwischen neu gestartet → nichts mehr anhängen, Aufrufer bricht ab
  tippt.value = false; neu({ von: 'bot', html, kopf })
  return true
}
const zeige = (animiert = true) => kfg?.show(v.value, animiert)

async function frage(ab: number) {
  let i = ab
  // übersprungen: Bedingung trifft nicht zu, oder die Frage ist durch das Lieblingsstück schon beantwortet
  while (i < FLOW.length && (((FLOW[i] as any).when && !(FLOW[i] as any).when(S)) || S[FLOW[i]!.id] !== undefined)) i++
  if (i >= FLOW.length) return abschluss()
  const f = FLOW[i], nr = aktiveSchritte.value.indexOf(f) + 1
  if (!await bot(`<b>${f.q}</b>`, `Frage ${nr} von ${aktiveSchritte.value.length}`)) return
  aktuell.value = f
  runter()
}

async function antwort(f: Flow, label: string, val: string) {
  if (beschaeftigt) return
  beschaeftigt = true; aktuell.value = null
  neu({ von: 'ich', html: label })
  S[f.id] = val; L[f.id] = label
  if (f.id === 'material') { if (val === 'offen') vergleichStart(); else vergleichStop() }
  zeige()
  const r = typeof f.react === 'function' ? (f.react as any)(val) : f.react && (f.react as any)[val]
  if (r && !await bot(r)) return
  beschaeftigt = false
  frage(FLOW.indexOf(f) + 1)
}

function vergleichStart() {
  vergleichIdx.value = 0; zeige()
  clearInterval(vergleichTimer)
  vergleichTimer = setInterval(() => { vergleichIdx.value = ((vergleichIdx.value ?? 0) + 1) % COMPARE_ORDER.length; zeige() }, 2600)
}
function vergleichStop() { clearInterval(vergleichTimer); vergleichIdx.value = null }

async function abschluss() {
  vergleichStop(); zeige(false)
  konfigNr.value = 'VG-' + Math.random().toString(36).slice(2, 6).toUpperCase()
  if (!await bot('Danke! Hier ist euer Ringpaar – bringt die Nummer einfach zum Termin mit, dann liegen eure Wunschmodelle schon bereit.')) return
  fertig.value = true; runter()
}

// Werkzeugleiste im 3D-Fenster
function setMat(k: string) { vergleichStop(); S.material = k; L.material = MATERIALS[k as keyof typeof MATERIALS].label; zeige() }
function setSurf(k: string) { S.surface = k; L.surface = SURF_LABEL[k as keyof typeof SURF_LABEL]; zeige() }
function toggleStein() { S.stones = hatStein.value ? 'keine' : 'einer'; L.stones = S.stones === 'keine' ? 'Beide ohne' : 'Ein Ring mit Stein, einer ohne'; zeige() }

async function kopieren() {
  const text = `Vollgold Ringpaar ${konfigNr.value}\n` + zeilen.value.map(r => `${r[0]}: ${r[1]}`).join('\n')
  try { await navigator.clipboard.writeText(text); kopiert.value = 'Kopiert ✓' } catch { kopiert.value = 'Kopieren nicht möglich' }
}
// „Neu starten“ beginnt ohne Vorauswahl (bewusst alles offen); ein neues Lieblingsstück aus der Kopfzeile startet mit diesem.
function neustart(stueck: LieblingsringId | null = null) {
  vergleichStop(); Object.keys(S).forEach(k => delete S[k]); Object.keys(L).forEach(k => delete L[k])
  msgs.value = []; aktuell.value = null; fertig.value = false; kopiert.value = ''; beschaeftigt = false
  start(stueck)
}
async function start(stueck: LieblingsringId | null) {
  const nr = ++lauf
  aktivStueck = stueck
  tippt.value = false
  const vor = stueck ? (VORAUSWAHL as Record<string, { S: Record<string, string>, L: Record<string, string>, text: string }>)[stueck] : undefined
  if (vor) { Object.assign(S, vor.S); Object.assign(L, vor.L) }
  zeige(false)
  if (!await bot('Hallo! Ich bin der Ring-Berater der <b>Goldschmiede Vollgold</b>. Ein paar kurze Fragen – und oben entsteht euer Ringpaar live in 3D.')) return
  if (vor && !await bot(vor.text)) return
  frage(0)
}
// Wahl im Mega-Menü der Kopfzeile, während der Konfigurator offen ist
// wahl zählt jede Wahl mit – so startet auch das schon voreingestellte Stück („Ehering“) neu, wenn der Chat ohne Vorauswahl läuft.
// (Lädt useLieblingsring den Speicher erst nach dem Start nach, ist es dasselbe Stück → kein Neustart.)
const { id: lieblingsId, wahl } = useLieblingsring()
// Der Anhänger ist kein Ring: seine Wahl lässt einen laufenden Chat in Ruhe.
watch([lieblingsId, wahl], () => { if (lieblingsId.value !== aktivStueck && lieblingsId.value in VORAUSWAHL) neustart(lieblingsId.value) })

onMounted(async () => {
  try {
    const { startKonfigurator } = await import('~/lib/ringKonfigurator.js')
    kfg = startKonfigurator(canvasEl.value!, viewerEl.value!, { hdri: '/hdri/studio.exr', onBewegt: () => { hinweis.value = false } })
    setTimeout(() => { hinweis.value = false }, 6000)
  } catch { webglFehlt.value = true }
  start(lieblingsringGewaehlt())
})
onBeforeUnmount(() => { clearInterval(vergleichTimer); kfg?.destroy(); kfg = null })
</script>

<template>
  <div class="kf">
    <div class="kf-kopf" role="progressbar" :aria-valuenow="fortschritt" aria-valuemin="0" aria-valuemax="100" aria-label="Fortschritt"><i :style="{ width: fortschritt + '%' }" /></div>

    <div ref="viewerEl" class="kf-viewer">
      <canvas ref="canvasEl" aria-label="3D-Ansicht eures Ringpaars. Ziehen zum Drehen." />
      <p v-if="webglFehlt" class="kf-fehler">Die 3D-Ansicht konnte nicht geladen werden (WebGL nicht verfügbar).</p>
      <ul class="kf-chips"><li v-for="c in chips" :key="c">{{ c }}</li></ul>
      <p v-if="vergleichIdx !== null" class="kf-vergleich"><small>Farbvergleich</small>{{ MATERIALS[COMPARE_ORDER[vergleichIdx] as keyof typeof MATERIALS].label }}</p>
      <p class="kf-hinweis" :class="{ aus: !hinweis }">↻ Ziehen zum Drehen</p>
      <div class="kf-tools">
        <button v-for="(m, k) in MATERIALS" :key="k" type="button" class="kf-sw" :class="{ on: vergleichIdx === null && v.mat === k }" :title="m.label" :aria-label="m.label" @click="setMat(k as string)"><i :class="'sw-' + k" /></button>
        <span class="kf-sep" />
        <button v-for="k in ['glanz', 'matt', 'hammer']" :key="k" type="button" class="kf-tb" :class="{ on: v.surface === k }" @click="setSurf(k)">{{ { glanz: 'Glänzend', matt: 'Matt', hammer: 'Gehämmert' }[k] }}</button>
        <span class="kf-sep" />
        <button type="button" class="kf-tb" :class="{ on: hatStein }" @click="toggleStein">Stein {{ hatStein ? 'an' : 'aus' }}</button>
      </div>
    </div>

    <div ref="chatEl" class="kf-chat" aria-live="polite">
      <div v-for="m in msgs" :key="m.id" class="kf-msg" :class="m.von">
        <span v-if="m.kopf" class="kf-schritt">{{ m.kopf }}</span>
        <span v-html="m.html" />
      </div>
      <div v-if="tippt" class="kf-msg bot kf-tippt" aria-label="Berater schreibt"><span /><span /><span /></div>

      <div v-if="aktuell && !tippt" class="kf-opts">
        <button v-for="[label, val] in aktuell.opts" :key="val" type="button" class="kf-opt" @click="antwort(aktuell!, label, val)">
          <i v-if="(aktuell as any).swatch" :class="'sw-' + val" />{{ label }}
        </button>
      </div>

      <section v-if="fertig" class="kf-karte">
        <h2>Euer Ringpaar</h2>
        <p class="kf-nr">Konfiguration {{ konfigNr }}</p>
        <dl><template v-for="[k, w] in zeilen" :key="k"><dt>{{ k }}</dt><dd>{{ w }}</dd></template></dl>
        <p class="kf-garantie">Bei Vollgold inklusive, ein Leben lang: <b>Ringgrößen-</b>, <b>Oberflächen-</b> und <b>Fassungs-Garantie</b>.</p>
        <div class="kf-aktion">
          <UiButton href="/termin-buchen">Beratungstermin buchen ({{ standort }})</UiButton>
          <UiButton ghost @click="kopieren">{{ kopiert || 'Zusammenfassung kopieren' }}</UiButton>
          <button type="button" class="kf-neu" @click="neustart()">Neu starten</button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.kf { display: flex; flex-direction: column; height: calc(100dvh - 6.5rem); min-height: 34rem; max-width: 48rem; margin-inline: auto; }
.kf-kopf { height: 3px; background: var(--vg-hairline); border-radius: 3px; overflow: hidden; }
.kf-kopf i { display: block; height: 100%; background: var(--vg-gold-400); transition: width .5s ease; }
.kf-viewer { position: relative; flex: 0 0 48%; min-height: 18rem; margin-top: .75rem; border-radius: 1.25rem; overflow: hidden; background: var(--vg-paper-200); box-shadow: inset 0 0 0 1px var(--vg-hairline); }
.kf-viewer canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: grab; }
.kf-viewer canvas:active { cursor: grabbing; }
.kf-fehler { position: absolute; inset: 0; display: grid; place-items: center; padding: 1.5rem; text-align: center; color: var(--vg-ink-muted); }
.kf-chips { position: absolute; top: .75rem; left: .75rem; right: .75rem; display: flex; flex-wrap: wrap; gap: .375rem; margin: 0; padding: 0; list-style: none; pointer-events: none; }
.kf-chips li { font-size: .75rem; background: rgb(255 255 255 / .82); border: 1px solid var(--vg-hairline); padding: .2rem .6rem; border-radius: 99px; }
.kf-vergleich { position: absolute; top: 3.2rem; left: .9rem; margin: 0; font-family: var(--vg-font-display); font-size: 1.4rem; line-height: 1.1; }
.kf-vergleich small { display: block; font-family: var(--vg-font-sans); font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; color: var(--vg-mauve-500); }
.kf-hinweis { position: absolute; bottom: 3.9rem; left: 50%; translate: -50% 0; margin: 0; font-size: .75rem; color: var(--vg-ink-muted); background: rgb(255 255 255 / .7); padding: .2rem .65rem; border-radius: 99px; white-space: nowrap; transition: opacity .8s; pointer-events: none; }
.kf-hinweis.aus { opacity: 0; }
.kf-tools { position: absolute; left: .6rem; right: .6rem; bottom: .6rem; display: flex; align-items: center; gap: .5rem; padding: .25rem; overflow-x: auto; background: rgb(255 255 255 / .85); border: 1px solid var(--vg-hairline); border-radius: .9rem; scrollbar-width: none; }
.kf-sep { flex: 0 0 1px; align-self: stretch; background: var(--vg-hairline); }
.kf-sw { flex: 0 0 auto; width: 1.9rem; height: 1.9rem; padding: 2px; border-radius: 50%; border: 2px solid transparent; background: none; cursor: pointer; }
.kf-sw.on { border-color: var(--vg-mauve-500); }
.kf-sw i { display: block; width: 100%; height: 100%; border-radius: 50%; }
.kf-tb { flex: 0 0 auto; font: 600 .75rem var(--vg-font-sans); padding: .4rem .6rem; border-radius: .5rem; border: 0; background: none; color: var(--vg-ink); cursor: pointer; white-space: nowrap; }
.kf-tb.on { background: var(--vg-mauve-700); color: var(--vg-on-mauve-700); }
.kf-chat { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: .6rem; padding: 1rem .25rem .5rem; scroll-behavior: smooth; }
.kf-msg { max-width: 86%; padding: .6rem .9rem; border-radius: 1rem; }
.kf-msg.bot { align-self: flex-start; background: #fff; border: 1px solid var(--vg-hairline); border-bottom-left-radius: .3rem; }
.kf-msg.ich { align-self: flex-end; background: var(--vg-mauve-700); color: var(--vg-on-mauve-700); border-bottom-right-radius: .3rem; }
.kf-schritt { display: block; font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; color: var(--vg-gold-700); }
.kf-tippt { display: flex; gap: .25rem; padding: .9rem; }
.kf-tippt span { width: 6px; height: 6px; border-radius: 50%; background: var(--vg-ink-muted); animation: kf-blink 1s infinite; }
.kf-tippt span:nth-child(2) { animation-delay: .15s; } .kf-tippt span:nth-child(3) { animation-delay: .3s; }
@keyframes kf-blink { 0%, 100% { opacity: .25 } 50% { opacity: 1 } }
.kf-opts { display: flex; flex-wrap: wrap; gap: .5rem; }
.kf-opt { display: inline-flex; align-items: center; gap: .5rem; min-height: 2.75rem; padding: .45rem 1rem; border-radius: 99px; border: 1.5px solid var(--vg-mauve-700); background: #fff; color: var(--vg-mauve-700); font: 600 .9rem var(--vg-font-sans); cursor: pointer; transition: background-color .2s, color .2s; }
.kf-opt:hover { background: var(--vg-mauve-700); color: var(--vg-on-mauve-700); }
.kf-opt i { width: 1rem; height: 1rem; border-radius: 50%; box-shadow: 0 0 0 1px rgb(0 0 0 / .1); }
.kf-karte { background: #fff; border: 1px solid var(--vg-hairline); border-top: 3px solid var(--vg-gold-400); border-radius: 1rem; padding: 1.1rem 1.2rem; }
.kf-karte h2 { margin: 0; font-family: var(--vg-font-display); font-weight: 400; font-size: 1.8rem; }
.kf-nr { margin: 0; font: .75rem var(--vg-font-mono); color: var(--vg-ink-muted); }
.kf-karte dl { display: grid; grid-template-columns: auto 1fr; gap: .25rem 1rem; margin: .9rem 0; font-size: .9rem; }
.kf-karte dt { color: var(--vg-ink-muted); } .kf-karte dd { margin: 0; font-weight: 600; }
.kf-garantie { font-size: .85rem; background: var(--vg-paper-100); border-radius: .6rem; padding: .6rem .8rem; margin: 0 0 1rem; }
.kf-garantie b { color: var(--vg-gold-700); }
.kf-aktion { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }
.kf-neu { border: 0; background: none; color: var(--vg-ink-muted); font: 600 .9rem var(--vg-font-sans); cursor: pointer; padding: .5rem; }
.sw-gelb { background: linear-gradient(135deg, #fbe3a6, #d9a441 60%, #b98428); }
.sw-weiss { background: linear-gradient(135deg, #fff, #d9d9d6 60%, #b9b9b5); }
.sw-rose { background: linear-gradient(135deg, #fbd9c8, #e3a285 60%, #c27d62); }
.sw-platin { background: linear-gradient(135deg, #f4f5f7, #c7cace 60%, #9ea2a8); }
.sw-bicolor { background: linear-gradient(90deg, #d9a441 0 33%, #e2e2df 33% 67%, #d9a441 67%); }
.sw-tricolor { background: linear-gradient(90deg, #e3a285 0 33%, #e2e2df 33% 67%, #d9a441 67%); }
.sw-offen { background: conic-gradient(#d9a441, #e2e2df, #e3a285, #c7cace, #d9a441); }
@media (prefers-reduced-motion: reduce) { .kf-chat { scroll-behavior: auto; } }
</style>
