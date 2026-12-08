// Schrift-Test: Im Styleguide gewählte Schrift-Alternative auf der ganzen Seite ausprobieren (nur in diesem Browser, localStorage).
// Ohne gesetzten Test passiert hier nichts – Besucher der Live-Seite sehen immer die festgelegte Schrift.
export default defineNuxtPlugin(() => {
  let wahl: string | null = null
  try { wahl = localStorage.getItem(TYPO_TEST_KEY) } catch { return }
  const option = typoAlternativen.find(o => o.id === wahl)
  if (!option) return

  import('~/assets/css/typo-alternativen.css')
  const root = document.documentElement
  root.style.setProperty('--vg-font-display', option.display)
  root.style.setProperty('--vg-font-sans', option.sans)

  // Kleiner Hinweis unten links, damit klar ist, dass gerade getestet wird – mit Knopf zum Zurücksetzen
  const hinweis = document.createElement('div')
  hinweis.setAttribute('role', 'status')
  hinweis.style.cssText = 'position:fixed;left:1rem;bottom:1rem;z-index:9999;display:flex;align-items:center;gap:.75rem;padding:.5rem .5rem .5rem 1rem;background:var(--vg-ink);color:var(--vg-paper-100);font:600 .8125rem/1.3 var(--vg-font-sans);border-radius:var(--vg-radius);box-shadow:var(--vg-shadow-lift)'
  hinweis.textContent = `Schrift-Test: ${option.name}`
  const knopf = document.createElement('button')
  knopf.type = 'button'
  knopf.textContent = 'Zurücksetzen'
  knopf.style.cssText = 'min-height:2.75rem;padding:0 .75rem;background:var(--vg-paper-100);color:var(--vg-ink);border-radius:var(--vg-radius);cursor:pointer'
  knopf.addEventListener('click', () => {
    localStorage.removeItem(TYPO_TEST_KEY)
    location.reload()
  })
  hinweis.append(knopf)
  document.body.append(hinweis)
})
