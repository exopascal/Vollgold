/**
 * Klaro – Einwilligungs-Konfiguration (https://klaro.org/docs).
 * Neuer Dienst: Eintrag unter `services` ergänzen (name = Schlüssel, über den Komponenten die Einwilligung abfragen).
 * Skripte, die erst nach Einwilligung laden dürfen, als <script type="text/plain" data-type="text/javascript" data-name="<name>"> einbinden
 * oder – wie die Karte – per useConsent('<name>') in Vue steuern.
 */
export const klaroConfig = {
  version: 1,
  elementID: 'klaro',
  storageMethod: 'cookie',
  cookieName: 'vollgold-consent',
  cookieExpiresAfterDays: 365,
  default: false,             // nichts ist vorab erlaubt
  mustConsent: false,         // Banner statt blockierendem Modal
  acceptAll: true,
  hideDeclineAll: false,      // „Ablehnen“ gleichwertig neben „Alle akzeptieren“
  hideLearnMore: false,
  noticeAsModal: false,
  htmlTexts: false,
  groupByPurpose: true,
  privacyPolicy: '/datenschutz',
  lang: 'de',
  translations: {
    de: {
      privacyPolicyUrl: '/datenschutz',
      consentNotice: {
        title: 'Cookies & externe Inhalte',
        description: 'Wir verwenden nur, was die Seite braucht. Externe Inhalte wie Karten laden wir erst, wenn du zustimmst. Deine Wahl kannst du jederzeit unten auf der Seite unter „Cookie-Einstellungen“ ändern.',
        learnMore: 'Einstellungen'
      },
      consentModal: {
        title: 'Cookie-Einstellungen',
        description: 'Hier entscheidest du, welche Dienste wir verwenden dürfen.'
      },
      privacyPolicy: { name: 'Datenschutzerklärung', text: 'Mehr dazu in unserer {privacyPolicy}.' },
      ok: 'Alle akzeptieren',
      acceptAll: 'Alle akzeptieren',
      acceptSelected: 'Auswahl speichern',
      decline: 'Ablehnen',
      close: 'Schließen',
      purposes: {
        maps: { title: 'Karten', description: 'Zeigt unsere Standorte in Burgdorf und Burgwedel auf einer Karte.' },
        statistik: { title: 'Statistik', description: 'Hilft uns zu verstehen, welche Seiten gelesen werden – ohne Weitergabe an Dritte.' }
      },
      matomo: {
        title: 'Matomo',
        description: 'Besucherstatistik, selbst betrieben auf einem Server in Deutschland (Hetzner). IP-Adressen werden gekürzt, es gibt keine Weitergabe an Dritte.'
      },
      'google-maps': {
        title: 'Google Maps',
        description: 'Kartendienst der Google Ireland Ltd. Beim Laden der Karte wird u. a. deine IP-Adresse an Google übertragen, ggf. auch in die USA.'
      }
    }
  },
  services: [
    {
      name: 'google-maps',
      purposes: ['maps'],
      default: false,
      required: false,
      optOut: false,
      onlyOnce: false,
      cookies: []
    },
    {
      name: 'matomo',
      purposes: ['statistik'],
      default: false,
      required: false,
      optOut: false,
      onlyOnce: false,
      cookies: [/^_pk_.*$/]       // bei Widerruf löscht Klaro die Matomo-Cookies
    }
    // Weitere Dienste hier ergänzen.
  ]
}
