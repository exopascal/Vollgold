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
  const waehlen = (neu: LieblingsringId) => { id.value = neu }
  return { id, ring, waehlen }
}
