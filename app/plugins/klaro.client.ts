// Klaro (Cookie-Consent) – läuft nur im Browser. Stellt `$consent` bereit: show() öffnet die Einstellungen, get()/watch() für Dienste.
import * as Klaro from 'klaro/dist/klaro-no-css'
import 'klaro/dist/klaro.min.css'
import { klaroConfig } from '~/utils/klaroConfig'

export default defineNuxtPlugin(() => {
  const klaro = (Klaro as any).default ?? Klaro
  ;(window as any).klaro = klaro
  ;(window as any).klaroConfig = klaroConfig
  klaro.setup(klaroConfig)
  const manager = klaro.getManager(klaroConfig)

  // Barrierefreiheit: Der Hinweis ist ein role="dialog" mit aria-labelledby="id-cookie-title" – den Titel rendert Klaro im Banner-Modus
  // aber nicht. Ohne Namen kündigen Screenreader nur „Dialog“ an → Namen ergänzen, sobald der Hinweis erscheint.
  // Nach der Entscheidung verwendet Klaro das Element weiter (ohne id und role) → den Namen dann wieder entfernen, sonst unzulässiges aria-label.
  const titel = klaroConfig.translations.de.consentNotice.title
  const benennen = () => {
    document.querySelectorAll('.klaro [aria-label]:not([role])').forEach(e => { if (e.getAttribute('aria-label') === titel) e.removeAttribute('aria-label') })
    const n = document.getElementById('klaro-cookie-notice')
    if (!n || document.getElementById('id-cookie-title')) return
    n.removeAttribute('aria-labelledby'); n.setAttribute('aria-label', titel)
  }
  benennen()
  new MutationObserver(benennen).observe(document.body, { childList: true, subtree: true })

  // Reaktiver Stand je Dienst, damit Komponenten (z. B. die Karte) direkt reagieren
  const state = useState<Record<string, boolean>>('consent', () => ({}))
  const sync = () => { state.value = { ...manager.consents } }
  sync()
  manager.watch({ update: (_m: unknown, name: string) => { if (name === 'consents' || name === 'applyConsents' || name === 'saveConsents') sync() } })

  return {
    provide: {
      consent: {
        show: () => klaro.show(klaroConfig, true),
        get: (service: string) => !!manager.getConsent(service),
        allow: (service: string) => { manager.updateConsent(service, true); manager.saveAndApplyConsents(); sync() }
      }
    }
  }
})
