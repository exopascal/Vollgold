// Alle Dateien in public/ + wo sie im Projekt verwendet werden (Seite › Abschnitt, Datei:Zeile, Alt-Text an der Stelle).
// Nur lokal (modules/admin.ts). Liest bei jedem Aufruf frisch – kein Cache, die Übersicht ist immer auf Stand.
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, relative, extname, basename, sep } from 'node:path'
import sharp from 'sharp'

const BILD = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']
const MEDIEN = [...BILD, '.mp4', '.webm', '.exr', '.pdf']
const QUELLEN = ['.md', '.yml', '.yaml', '.vue', '.ts', '.js', '.css']
// Startseiten-Abschnitte: Komponente bzw. Frontmatter-Schlüssel → sprechender Name
const ABSCHNITT: Record<string, string> = {
  HeroSection: 'Hero', hero: 'Hero', ClaimSection: 'Claim (Werktisch)', claim: 'Claim (Werktisch)',
  SortimentSection: 'Sortiment', sortiment: 'Sortiment', UnikateSection: 'Unikate', unikate: 'Unikate',
  TickerBand: 'Laufband', BewertungenSection: 'Bewertungen', AppHeader: 'Kopfzeile', AppFooter: 'Fußzeile', 'RingReise.client': '3D-Ring-Reise'
}

async function walk(dir: string, ext: string[], skip: string[] = []): Promise<string[]> {
  const out: string[] = []
  let entries
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return out }
  for (const e of entries) {
    if (e.name.startsWith('.') || skip.includes(e.name)) continue
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...await walk(p, ext, skip))
    else if (ext.includes(extname(e.name).toLowerCase())) out.push(p)
  }
  return out
}

// Schlüsselpfad einer Frontmatter-Zeile (z. B. "seo.bild", "hero") über die Einrückung nach oben ermitteln
function schluessel(lines: string[], i: number) {
  const ind = (l: string) => l.length - l.trimStart().length
  const keys: string[] = []
  let cur = ind(lines[i])
  const own = lines[i].trim().replace(/^- /, '').match(/^([\w-]+):/)
  if (own) keys.unshift(own[1])
  for (let j = i - 1; j >= 0 && cur > 0; j--) {
    const l = lines[j]; if (!l.trim() || l.trim() === '---') continue
    if (ind(l) < cur) { const m = l.trim().replace(/^- /, '').match(/^([\w-]+):/); if (m) keys.unshift(m[1]); cur = ind(l) }
  }
  return keys
}
// Alt-Text im selben YAML-Block (Geschwister-Schlüssel `alt:`)
function altImBlock(lines: string[], i: number) {
  const ind = (l: string) => l.length - l.trimStart().length
  const own = ind(lines[i].replace(/^(\s*)- /, '$1  '))
  for (const dir of [-1, 1]) for (let j = i + dir; j >= 0 && j < lines.length; j += dir) {
    const l = lines[j]; if (!l.trim()) continue
    const li = ind(l.replace(/^(\s*)- /, '$1  ')); if (li < own || l.trim() === '---') break
    if (li === own) { const m = l.trim().replace(/^- /, '').match(/^alt:\s*(.*)$/); if (m) return m[1].replace(/^["']|["']$/g, '') }
  }
  return null
}

export default defineEventHandler(async () => {
  const { root, screens, formate } = useRuntimeConfig().admin as { root: string, screens: Record<string, number>, formate: string[] }
  const pub = join(root, 'public')

  // 1 · Dateien
  const dateien = await Promise.all((await walk(pub, MEDIEN)).map(async (abs) => {
    const pfad = '/' + relative(pub, abs).split(sep).join('/')
    const ext = extname(abs).toLowerCase()
    const st = await stat(abs)
    let breite: number | null = null, hoehe: number | null = null
    if (BILD.includes(ext)) { try { const m = await sharp(abs).metadata(); breite = m.width ?? null; hoehe = m.height ?? null } catch { /* defekt/unlesbar */ } }
    return { pfad, abs, name: basename(abs), ordner: pfad.slice(0, pfad.lastIndexOf('/')) || '/', format: ext.slice(1).toUpperCase(), art: BILD.includes(ext) ? 'bild' : 'datei', bytes: st.size, breite, hoehe, geaendert: st.mtime.toISOString(), verwendungen: [] as any[] }
  }))
  const nachPfad = new Map(dateien.map(d => [d.pfad, d]))

  // 2 · Verwendungen: content/ (außer der Medienbibliothek selbst), app/, nuxt.config.ts
  const quellen = [
    ...await walk(join(root, 'content'), QUELLEN, ['medien']),
    ...await walk(join(root, 'app'), QUELLEN),
    join(root, 'nuxt.config.ts')
  ]
  const fehlend: any[] = []
  const RX = /(?<![\w.])\/(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|png|webp|avif|gif|svg|mp4|webm|exr|pdf)\b/gi

  for (const abs of quellen) {
    let text: string
    try { text = await readFile(abs, 'utf8') } catch { continue }
    const rel = relative(root, abs).split(sep).join('/')
    const lines = text.split('\n')
    const istMd = rel.endsWith('.md')
    const fmEnde = istMd && lines[0] === '---' ? lines.indexOf('---', 1) : -1
    const titel = istMd ? (text.match(/^title:\s*["']?(.*?)["']?\s*$/m)?.[1] || '') : ''

    // Seite der Quelle
    let seite = 'Global', url: string | null = null
    if (rel === 'content/index.md') { seite = 'Startseite'; url = '/' }
    else if (rel.startsWith('content/journal/')) { seite = 'Journal › ' + (titel || basename(rel, '.md')); url = '/journal/' + basename(rel, '.md') }
    else if (rel.startsWith('content/')) { const stem = rel.slice(8, -3); seite = titel || stem; url = '/' + stem }
    else if (rel.startsWith('app/components/sections/')) { seite = 'Startseite'; url = '/' }
    else if (rel.startsWith('app/pages/')) { const r = rel.slice(10).replace(/\.vue$/, '').replace(/(^|\/)index$/, ''); seite = 'Seite /' + r; url = '/' + r }
    else if (rel.startsWith('app/components/')) seite = 'Komponente'
    else if (rel.startsWith('app/lib/')) seite = '3D-Ring-Reise'
    else if (rel.startsWith('app/assets/')) seite = 'CSS'
    else if (rel === 'nuxt.config.ts') seite = 'Global (nuxt.config)'
    const komp = rel.endsWith('.vue') ? basename(rel, '.vue') : ''

    let imKommentar = false                               // Beispiele in Kommentaren (<!-- … -->, /* … */, //) sind keine Verwendung
    lines.forEach((line, i) => {
      const t = line.trim(), war = imKommentar
      if (/<!--|\/\*/.test(t) && !/-->|\*\//.test(t.slice(t.search(/<!--|\/\*/)))) imKommentar = true
      if (imKommentar && /-->|\*\//.test(t)) imKommentar = false
      if (war || t.startsWith('<!--') || t.startsWith('//') || t.startsWith('/*') || t.startsWith('*')) return
      for (const m of line.matchAll(RX)) {
        const pfad = m[0]
        let abschnitt = '', alt: string | null = null
        if (istMd && i > 0 && i < fmEnde) {                 // Frontmatter
          const k = schluessel(lines, i)
          abschnitt = (ABSCHNITT[k[0]] && seite === 'Startseite') ? ABSCHNITT[k[0]] : k.filter(x => x !== 'src').join('.') || 'Frontmatter'
          if (k[0] === 'seo') abschnitt = 'SEO-Vorschaubild'
          alt = altImBlock(lines, i)
        } else if (istMd) {                                 // Artikeltext
          abschnitt = 'Artikeltext'
          const md = line.match(new RegExp('!\\[([^\\]]*)\\]\\(' + pfad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
          alt = md ? md[1] : null
        } else {
          abschnitt = ABSCHNITT[komp] || komp || basename(rel)
          const a = line.match(/\balt="([^"]*)"/); alt = a ? a[1] : (/:alt=/.test(line) ? '(dynamisch)' : null)
        }
        const v = { seite, abschnitt, url, datei: rel, abs, zeile: i + 1, alt, art: line.includes('preload') ? 'vorladen' : 'verwendet' }
        const d = nachPfad.get(pfad)
        if (d) d.verwendungen.push(v)
        else fehlend.push({ pfad, ...v })
      }
    })
  }

  return { root, screens, formate, dateien: dateien.sort((a, b) => a.pfad.localeCompare(b.pfad)), fehlend }
})
