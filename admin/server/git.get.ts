// Versionsstand für das Admin-Backend: Branch, nicht committete Änderungen, Commits, die noch nicht auf GitHub sind.
// Nur lokal (modules/admin.ts). `?abgleich=1` holt vorher den Stand von GitHub (git fetch, ändert nichts an den Dateien).
import { execFile } from 'node:child_process'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

export default defineEventHandler(async (event) => {
  const { root } = useRuntimeConfig().admin as { root: string }
  const git = async (...args: string[]) => (await run('git', args, { cwd: root, timeout: 20000 })).stdout.trim()
  const versuch = async (...args: string[]) => { try { return await git(...args) } catch { return '' } }

  let abgleichFehler: string | null = null
  if (getQuery(event).abgleich) {
    try { await git('fetch', '--quiet', '--prune') } catch (e: any) { abgleichFehler = (e.stderr || e.message || 'git fetch fehlgeschlagen').trim() }
  }

  let branch: string
  try { branch = await git('rev-parse', '--abbrev-ref', 'HEAD') } catch { return { ok: false, fehler: 'Kein Git-Repository' } }
  const upstream = await versuch('rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}') || null

  // Nicht committete Änderungen (Arbeitsverzeichnis + Staging)
  // (ungetrimmt lesen: die Statusspalte beginnt oft mit einem Leerzeichen, z. B. " M datei")
  const status = await run('git', ['status', '--porcelain=v1', '--untracked-files=all'], { cwd: root }).then(r => r.stdout, () => '')
  const aenderungen = status ? status.split('\n').filter(Boolean).map((l) => {
    const code = l.slice(0, 2), pfad = l.slice(3).replace(/^.* -> /, '')
    const art = code === '??' ? 'neu' : code.includes('D') ? 'gelöscht' : code.includes('R') ? 'umbenannt' : code.includes('A') ? 'neu' : 'geändert'
    return { pfad, art }
  }) : []

  // Commits lokal vs. GitHub (Stand des letzten Abgleichs)
  const log = (range: string) => versuch('log', '--format=%h%x09%s%x09%cI', range).then(t => t ? t.split('\n').map((z) => { const [hash, titel, datum] = z.split('\t'); return { hash, titel, datum } }) : [])
  const ungepusht = upstream ? await log(`${upstream}..HEAD`) : await log('HEAD')
  const fehlendLokal = upstream ? await log(`HEAD..${upstream}`) : []
  const [hash, titel, datum] = (await versuch('log', '-1', '--format=%h%x09%s%x09%cI')).split('\t')

  // Wann zuletzt mit GitHub abgeglichen (fetch/pull/push aktualisiert FETCH_HEAD bzw. den Remote-Ref)
  let letzterAbgleich: string | null = null
  try { letzterAbgleich = (await stat(join(root, '.git', 'FETCH_HEAD'))).mtime.toISOString() } catch { /* noch nie gefetcht */ }

  return {
    ok: true,
    branch, upstream,
    remote: await versuch('remote', 'get-url', 'origin') || null,
    letzterCommit: hash ? { hash, titel, datum } : null,
    aenderungen, ungepusht, fehlendLokal,
    letzterAbgleich, abgleichFehler
  }
})
