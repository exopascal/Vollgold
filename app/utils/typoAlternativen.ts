// Schrift-Alternativen für den Styleguide (/styleguide) und den Schrift-Test auf der ganzen Seite (plugins/typo-test.client.ts).
// Die Schriften selbst lädt assets/css/typo-alternativen.css – nur dort, wo verglichen wird, nicht auf der Live-Seite.
// Nach der Entscheidung: type.families in docs/styleguide/tokens.json + app/assets/tokens.json umstellen und diese Liste löschen.
export interface TypoAlternative {
  id: string
  name: string
  display: string
  sans: string
  charakter: string
  warum: string
}

export const typoAlternativen: TypoAlternative[] = [
  {
    id: 'a', name: 'Instrument Serif + Manrope',
    display: '"Instrument Serif", Georgia, serif', sans: '"Manrope", system-ui, sans-serif',
    charakter: 'Aktuell · editorial, schmal, modern',
    warum: 'Wirkt elegant, aber eher nach Magazin als nach Werkstatt. Kein Bezug zur Garamond-Wortmarke im Logo.'
  },
  {
    id: 'b', name: 'Cormorant Garamond + Jost',
    display: '"Cormorant Garamond", Georgia, serif', sans: '"Jost", system-ui, sans-serif',
    charakter: 'Logo-nah · klassisch, fein',
    warum: 'Garamond wie die Wortmarke – Website und Logo sprechen eine Sprache. Jost ist geometrisch und ruhig. Feine Haarstriche: Headlines brauchen Größe.'
  },
  {
    id: 'e', name: 'EB Garamond + Bricolage Grotesque',
    display: '"EB Garamond", Georgia, serif', sans: '"Bricolage Grotesque", system-ui, sans-serif',
    charakter: 'Tradition trifft Eigensinn',
    warum: 'Kräftigere Garamond als Cormorant, besser lesbar. Bricolage hat kleine Eigenheiten in den Formen – passt zu „Bunt ist unsere Lieblingsfarbe“ und Eigenwillich.'
  },
  {
    id: 'c', name: 'Fraunces + DM Sans',
    display: '"Fraunces Variable", Georgia, serif', sans: '"DM Sans", system-ui, sans-serif',
    charakter: 'Warm, handgemacht',
    warum: 'Weiche, leicht „geschmiedete“ Serifen mit Charakter im Kursiv – das Mauve-Wort bekommt Gewicht. Am wenigsten Luxus-Klischee.'
  },
  {
    id: 'd', name: 'Newsreader + Hanken Grotesk',
    display: '"Newsreader", Georgia, serif', sans: '"Hanken Grotesk", system-ui, sans-serif',
    charakter: 'Ruhig, Werkstattbuch',
    warum: 'Sehr gut lesbar, auch in langen Journal-Artikeln. Zurückhaltend – die Bilder und das Handwerk stehen im Vordergrund.'
  }
]

export const TYPO_TEST_KEY = 'vg-typo-test'

// Handschrift-Alternativen (kostenpflichtig, MyFonts): im Styleguide als Bilder verglichen, Schriftdateien gibt es erst nach dem Kauf.
// Bilder: public/img/handschrift-test/<id>-<nr>.png – Screenshots aus der MyFonts-Vorschau, zugeschnitten, schwarz mit Transparenz
// (per CSS-Maske einfärbbar). b/h = Pixelmaße; alle Screenshots einer Schrift in derselben Vorschaugröße, daher ein Maßstab für alle.
export const handschriftProben = [
  { text: 'Sarah & Sascha Vollgold', wo: 'Notiz am Freisteller (Wir)' },
  { text: 'Familienbetrieb seit drei Generationen', wo: 'Collage-Notiz' },
  { text: 'Seit 1955', wo: 'Collage-Notiz' },
  { text: '2 Goldschmieden', wo: 'Collage-Notiz' },
  { text: 'zum Drehen ziehen', wo: 'Hinweis Ring-Reise (1.35rem)' },
  { text: 'Lieblingsstück', wo: 'Ein Wort in einer Headline' },
  { text: 'Ringgröße für immer', wo: 'Probe: ß und ü' }
]

export interface HandschriftAlternative {
  id: string
  name: string
  url: string
  preis?: string
  hinweis?: string
  bilder: ({ b: number, h: number } | null)[]   // je Probe, null = Bild fehlt
}

export const handschriftAlternativen: HandschriftAlternative[] = [
  {
    id: 'bickley', name: 'Bickley Script (ITC)', url: 'https://www.myfonts.com/collections/bickley-script-font-itc/', preis: 'ab 32 €',
    hinweis: 'Bild 2 ist in der MyFonts-Vorschau abgeschnitten (endet bei „Gener…“).',
    bilder: [{ b: 1062, h: 132 }, { b: 1160, h: 122 }, { b: 357, h: 100 }, { b: 674, h: 122 }, { b: 760, h: 104 }, { b: 572, h: 128 }, { b: 810, h: 130 }]
  }
]
