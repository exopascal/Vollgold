// Prüfregeln des Admin-Backends an einer Stelle. Status: ok · warn (verbessern) · err (fehlt/kaputt).
export type Status = 'ok' | 'warn' | 'err'
export type Befund = { status: Status, text: string }

export const vscode = (abs: string, zeile = 1) => `vscode://file${abs}:${zeile}`
export const kb = (b: number) => b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'
export const schlimmster = (b: Befund[]): Status => b.some(x => x.status === 'err') ? 'err' : b.some(x => x.status === 'warn') ? 'warn' : 'ok'

// ---------- SEO ----------
// Gleiche Rückfall-Logik wie app/composables/useSeiteSeo.ts – zeigt, was Google wirklich ausgeliefert bekommt
export function effektivSeo(d: any) {
  return {
    title: d?.seo?.title || d?.title || '',
    titleQuelle: d?.seo?.title ? 'seo.title' : 'title',
    description: d?.seo?.description || d?.description || '',
    descriptionQuelle: d?.seo?.description ? 'seo.description' : 'description',
    bild: d?.seo?.bild || d?.hero?.src || '',
    keyword: d?.seo?.keyword || '',
    nebenkeywords: (d?.seo?.nebenkeywords || []) as string[],
    noindex: !!d?.seo?.noindex,
    kernaussage: d?.seo?.geo?.kernaussage || '',
    faq: (d?.seo?.geo?.faq || []) as Array<{ frage: string, antwort: string }>
  }
}

export function seoBefunde(s: ReturnType<typeof effektivSeo>, doppelt: { title: boolean, keyword: boolean }): Befund[] {
  const b: Befund[] = []
  const tl = s.title.length, dl = s.description.length
  if (!tl) b.push({ status: 'err', text: 'Title fehlt' })
  else if (tl > 60) b.push({ status: 'warn', text: `Title zu lang (${tl}/60) – wird in Google abgeschnitten` })
  else if (tl < 30) b.push({ status: 'warn', text: `Title kurz (${tl}) – Platz für Keyword/Ort nutzen` })
  if (doppelt.title) b.push({ status: 'err', text: 'Title doppelt vergeben' })
  if (!dl) b.push({ status: 'err', text: 'Description fehlt' })
  else if (dl > 160) b.push({ status: 'warn', text: `Description zu lang (${dl}/155)` })
  else if (dl < 110) b.push({ status: 'warn', text: `Description kurz (${dl}) – ideal 120–155` })
  if (s.noindex) return b                                          // ausgeschlossene Seiten brauchen kein Keyword/GEO
  if (!s.keyword) b.push({ status: 'warn', text: 'Kein Hauptkeyword' })
  else {
    if (doppelt.keyword) b.push({ status: 'err', text: 'Keyword auf mehreren Seiten (Kannibalisierung)' })
    const kw = s.keyword.toLowerCase()
    if (!s.title.toLowerCase().includes(kw.split(' ')[0])) b.push({ status: 'warn', text: 'Keyword nicht im Title' })
  }
  if (!s.bild) b.push({ status: 'warn', text: 'Kein Vorschaubild (og:image)' })
  if (!s.kernaussage) b.push({ status: 'warn', text: 'GEO: keine Kernaussage' })
  return b
}

// ---------- Medien ----------
export type Datei = {
  pfad: string, abs: string, name: string, ordner: string, format: string, art: 'bild' | 'datei',
  bytes: number, breite: number | null, hoehe: number | null, geaendert: string,
  verwendungen: Array<{ seite: string, abschnitt: string, url: string | null, datei: string, abs: string, zeile: number, alt: string | null, art: string }>
}

export function medienBefunde(d: Datei, eintrag: any): Befund[] {
  const b: Befund[] = []
  const echte = d.verwendungen.filter(v => v.art === 'verwendet')
  if (d.art !== 'bild') { if (!d.verwendungen.length) b.push({ status: 'warn', text: 'Nicht verwendet' }); return b }
  if (!echte.length) b.push({ status: 'warn', text: 'Nicht verwendet' })
  const ohneAlt = echte.filter(v => v.datei.endsWith('.md') && !v.alt)   // im Code ist alt="" bewusst dekorativ – nur Inhalte prüfen
  if (ohneAlt.length && !eintrag?.alt) b.push({ status: 'err', text: `Alt-Text fehlt (${ohneAlt.length}×)` })
  if (!eintrag) b.push({ status: 'warn', text: 'Kein Eintrag in der Medienbibliothek' })
  else if (!eintrag.beschreibung) b.push({ status: 'warn', text: 'Keine Bildbeschreibung' })
  if (d.bytes > 600 * 1024) b.push({ status: 'warn', text: `Groß (${kb(d.bytes)}) – Original verkleinern` })
  if (d.breite && d.breite > 2600) b.push({ status: 'warn', text: `Sehr breit (${d.breite} px) – max. ~2560 px` })
  if (/[A-ZÄÖÜäöüß ]/.test(d.name)) b.push({ status: 'warn', text: 'Dateiname: nur Kleinbuchstaben, Bindestriche' })
  else if (/^(img|dsc|image|bild|foto)?[-_]?\d+/i.test(d.name)) b.push({ status: 'warn', text: 'Dateiname nicht sprechend' })
  return b
}

// Welche Breiten @nuxt/image aus dem Original vorrechnet (nie größer als das Original)
export function varianten(breite: number | null, screens: Record<string, number>) {
  if (!breite) return []
  const geraet = (w: number) => w <= 640 ? 'Mobil' : w <= 1024 ? 'Tablet' : 'Desktop'
  return Object.entries(screens).filter(([, w]) => w <= breite).map(([name, w]) => ({ name, w, geraet: geraet(w) }))
}

// ---------- Bewertungen ----------
// Live ist nur, was auf Google nachprüfbar ist (Link). Der Auszug muss wörtlich im Text stehen ([…] = Auslassung).
export function bewertungBefunde(b: any): Befund[] {
  const r: Befund[] = []
  if (!b.link) r.push({ status: 'err', text: 'Kein Google-Link – nur lokal sichtbar' })
  const norm = (t: string) => (t || '').replace(/\s+/g, ' ').trim().toLowerCase()
  const teile = norm(b.auszug).split(/\s*\[…\]\s*|\s*\[\.\.\.\]\s*/).filter(Boolean)
  if (teile.some(t => !norm(b.text).includes(t.replace(/^…|…$/g, '').trim()))) r.push({ status: 'err', text: 'Auszug steht so nicht im Text – nur kürzen, nie umformulieren' })
  if ((b.auszug || '').length > 180) r.push({ status: 'warn', text: `Auszug lang (${b.auszug.length} Zeichen) – markanter kürzen` })
  if (/dummy|name folgt/i.test(b.name + ' ' + b.auszug)) r.push({ status: 'err', text: 'Platzhalter – durch echte Bewertung ersetzen' })
  return r
}
