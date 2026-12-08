// Lieblingsring („Lieblingsstück“ im Text, da auch der Anhänger wählbar ist): welches Schmuckstück „deins“ ist. Steuert das Icon in der Kopfzeile, den Ring im Seitenübergang (lib/ringDreh.js)
// und den Ring unter „Gold erinnert sich an alles“ (zweiter Auftritt in lib/ringReise.js).
// Gewählt wird im Mega-Menü der Kopfzeile (LieblingsringMenue.vue) und – wo „Gut zu wissen“ als Ring-Bühne läuft – über dessen Schalter (Startseite derzeit nicht).
// Gespeichert im localStorage (rein funktional, kein Tracking → keine Einwilligung nötig). Gelesen erst nach der Hydration, sonst passt das Server-HTML nicht.
export const LIEBLINGSRINGE = [
  { id: 'ehering', name: 'Ehering klassisch', kurz: 'Ehering', ring: true },
  { id: 'steine', name: 'Ehering mit Steinen', kurz: 'Mit Steinen', ring: true },
  { id: 'verlobung', name: 'Verlobungsring', kurz: 'Verlobungsring', ring: true },
  { id: 'kordel', name: 'Kordelring', kurz: 'Kordelring', ring: true },
  { id: 'memoire', name: 'Memoire-Ring', kurz: 'Memoire', ring: true },
  // Der Schiebeanhänger aus „Unikate“: im Seitenübergang und im zweiten Auftritt der Ring-Reise (Scheibe ohne Kette, rollt wie eine Münze).
  // ring: false = kann keinen Kopf umschließen (Wissen-Schalter bietet ihn darum nicht an).
  { id: 'anhaenger', name: 'Kettenanhänger', kurz: 'Anhänger', ring: false }
] as const

export type LieblingsringId = typeof LIEBLINGSRINGE[number]['id']

const SPEICHER = 'vg-lieblingsring'
const gueltig = (v: unknown): v is LieblingsringId => LIEBLINGSRINGE.some(r => r.id === v)

// Ziel des Links „Meinen Ring konfigurieren“ (Mega-Menü, Lieblingsstück-Section, Sortiment, Mobilmenü, Eheringe, Footer).
// Der Konfigurator liest das gewählte Stück selbst aus dem Speicher (lieblingsringGewaehlt) – kein Parameter in der URL nötig.
export const KONFIGURATOR_PFAD = '/ringe-konfigurieren'

// Das ausdrücklich gewählte Stück (aus ?ring= oder dem Speicher), sonst null. Synchron lesbar, z. B. beim Start des Konfigurators –
// useLieblingsring() übernimmt den Speicher erst bei onNuxtReady. Steht nichts im Speicher, hat noch niemand gewählt (Standard „ehering“ zählt nicht).
export function lieblingsringGewaehlt(): LieblingsringId | null {
  if (!import.meta.client) return null
  const ausUrl = new URLSearchParams(location.search).get('ring')
  if (gueltig(ausUrl)) return ausUrl
  let gespeichert: string | null = null
  try { gespeichert = localStorage.getItem(SPEICHER) } catch {}
  return gueltig(gespeichert) ? gespeichert : null
}
let geladen = false

export function useLieblingsring() {
  const id = useState<LieblingsringId>('lieblingsring', () => 'ehering')

  if (import.meta.client && !geladen) {
    geladen = true
    onNuxtReady(() => {
      // Zum Testen: ?ring=memoire setzt den Favoriten
      const ausUrl = new URLSearchParams(location.search).get('ring')
      let gespeichert: string | null = null
      try { gespeichert = localStorage.getItem(SPEICHER) } catch {}
      const start = gueltig(ausUrl) ? ausUrl : gespeichert
      if (gueltig(start)) id.value = start
      watch(id, (v) => { try { localStorage.setItem(SPEICHER, v) } catch {} }, { immediate: gueltig(ausUrl) })
    })
  }

  const ring = computed(() => LIEBLINGSRINGE.find(r => r.id === id.value) ?? LIEBLINGSRINGE[0])
  const wahl = useState('lieblingsring-wahl', () => 0)   // zählt ausdrückliche Wahlen (auch dasselbe Stück noch einmal)
  const waehlen = (neu: LieblingsringId) => {
    id.value = neu; wahl.value++
    try { localStorage.setItem(SPEICHER, neu) } catch {}   // auch das Standard-Stück gilt ab jetzt als gewählt
  }
  return { id, ring, wahl, waehlen }
}
