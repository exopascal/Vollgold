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
