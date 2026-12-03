// Legt für ein Bild einen Eintrag in der Medienbibliothek an (content/medien/<name>.yml), vorbefüllt mit dem Alt-Text der ersten Verwendung.
// Gibt den Dateipfad zurück → das Backend öffnet ihn direkt in VS Code. Bestehende Einträge werden nie überschrieben.
import { writeFile, mkdir, access } from 'node:fs/promises'
import { join, basename, extname } from 'node:path'
import { stringify } from 'yaml'

export default defineEventHandler(async (event) => {
  const { root } = useRuntimeConfig().admin as { root: string }
  const body = await readBody<{ pfad: string, alt?: string }>(event)
  if (!body?.pfad?.startsWith('/') || body.pfad.includes('..')) throw createError({ statusCode: 400, statusMessage: 'Ungültiger Pfad' })
  const name = basename(body.pfad, extname(body.pfad)).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '')
  const dir = join(root, 'content', 'medien')
  const abs = join(dir, name + '.yml')
  try { await access(abs); return { abs, neu: false } } catch { /* gibt es noch nicht */ }
  await mkdir(dir, { recursive: true })
  const daten: Record<string, string> = { datei: body.pfad, titel: '', beschreibung: '' }
  if (body.alt) daten.alt = body.alt
  await writeFile(abs, stringify(daten), 'utf8')
  return { abs, neu: true }
})
