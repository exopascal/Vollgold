// Inhaltsschema für Nuxt Content + Nuxt Studio.
// Studio erzeugt aus diesem Schema die Formulare (Frontmatter-Editor); Pflichtfelder = Pflicht in Studio.
// Das lokale Admin-Backend (/admin, nur `npm run dev`) liest dieselben Felder – Längen werden dort geprüft, nicht hier (kein Build-Abbruch).
import { defineCollection, defineContentConfig, property, z } from '@nuxt/content'

// Bild mit Pflicht-Alt-Text – wiederverwendbar für Hero, Teaser, Sektionen
const bild = z.object({
  src: property(z.string()).editor({ input: 'media' }),
  alt: z.string().min(10).describe('Was ist zu sehen? Beschreiben, nicht mit Keywords füllen.'),
  position: z.string().default('50% 50%').describe('Fokuspunkt für den Zuschnitt (object-position), z. B. "50% 35%"'),
  credit: z.string().optional().describe('Bildnachweis, z. B. "Foto: Name"')
})

// SEO & GEO je Seite. Leere Felder fallen auf title/description der Seite zurück.
const seo = z.object({
  title: z.string().optional().describe('Title-Tag für Google, ideal 50–60 Zeichen. Leer = Seitentitel'),
  description: z.string().optional().describe('Meta-Description, ideal 120–155 Zeichen. Leer = Beschreibung der Seite'),
  keyword: z.string().optional().describe('Hauptkeyword dieser Seite (eins pro Seite, keine Doppelungen)'),
  nebenkeywords: z.array(z.string()).optional().describe('Weitere Suchbegriffe aus demselben Cluster'),
  bild: property(z.string()).editor({ input: 'media' }).optional().describe('Vorschaubild für Social Media (og:image). Leer = Hero-Bild'),
  noindex: z.boolean().default(false).describe('Seite nicht in Google aufnehmen'),
  geo: z.object({
    kernaussage: z.string().optional().describe('Ein Satz, den eine KI-Antwort wörtlich übernehmen kann: Wer, was, wo'),
    faq: z.array(z.object({ frage: z.string(), antwort: z.string() })).optional().describe('Fragen & Antworten für strukturierte Daten (FAQPage)')
  }).optional()
}).optional()

// Texte der Startseiten-Abschnitte. Ein Wort in *Sternchen* wird kursiv in Mauve (Styleguide: ein Wort pro Headline).
// Bild mit Maßen (gegen Layout-Shift) für Template-Sections
const bildMass = bild.extend({
  breite: z.number().optional().describe('Breite der Bilddatei in px'),
  hoehe: z.number().optional().describe('Höhe der Bilddatei in px')
})
const notiz = z.object({
  text: z.string().max(60).describe('Handschrift-Notiz am Bild, kurz (Zeilenumbruch erlaubt)'),
  seite: z.enum(['links', 'rechts']).default('links').describe('Ab Desktop links oder rechts neben dem Bild'),
  stil: z.enum(['hand', 'gross']).default('hand').describe('hand = Handschrift (Mauve) · gross = Display-Schrift in Schiefer, z. B. Namen')
})

const abschnitt = z.object({
  eyebrow: z.string().optional(),
  headline: z.string().describe('Ein Wort in *Sternchen* = kursiv/Mauve'),
  text: z.string().optional(),
  link: z.string().optional().describe('Linktext')
})

const fakten = z.array(z.object({
  zahl: z.string().max(6).describe('Zahl oder kurzes Stichwort, z. B. "1955"'),
  text: z.string().max(40).describe('Eine Zeile dazu')
})).max(3).optional()
const stimmen = z.array(z.object({
  zitat: z.string().describe('Wörtlich, in der eigenen Sprache der Person – ohne Anführungszeichen (die setzt das Design)'),
  name: z.string(),
  rolle: z.string().optional().describe('z. B. "Goldschmiedemeisterin"')
})).max(2).optional()

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'page',
      // journal/** hat eine eigene Sammlung (s. u.)
      source: { include: '**/*.md', exclude: ['journal/**'] },
      schema: z.object({
        hero: bild.extend({
          srcMobil: property(z.string().optional()).editor({ input: 'media' }).describe('Optionales Hochformat-Bild für Smartphones unter 720 px (Standbild zum Mobil-Video). Leer = Hauptbild'),
          video: property(z.string().optional()).editor({ input: 'media' }).describe('Optionales Hintergrundvideo (MP4, stumm, läuft einmal, Play/Pause-Button). Das Bild bleibt Standbild/Fallback – z. B. bei „Bewegung reduzieren“.'),
          videoMobil: property(z.string().optional()).editor({ input: 'media' }).describe('Optionales Hochkant-Video (9:16) für Smartphones unter 720 px. Leer = das normale Video.')
        }).optional(),
        ticker: z.array(z.string().max(40)).optional().describe('Laufband unter dem Hero: echte Kundenstimmen (ohne Anführungszeichen – die setzt das Design), laufen endlos durch'),
        abschnitte: z.object({
          hero: abschnitt.optional(),
          claim: abschnitt.extend({
            links: z.array(z.object({ text: z.string(), href: z.string() })).max(2).optional().describe('Bis zu zwei Textlinks unter dem Absatz (z. B. Eheringe ansehen, Termin buchen). Linktext muss allein verständlich sein')
          }).optional(),
          sortiment: z.array(abschnitt.extend({
            konfigurator: z.string().optional().describe('Linktext zum Ring-Konfigurator, z. B. „Meinen Ring konfigurieren“ – leer = kein Link')
          })).optional().describe('Drei Stationen: Eheringe, Verlobungsringe, Unikatschmuck – Reihenfolge ist Teil der Animation'),
          unikate: abschnitt.optional(),
          statement: abschnitt.extend({
            bild: bild.optional().describe('Vollflächiges Hintergrundbild, eher dunkel – die Schrift steht hell darauf')
          }).optional().describe('Cinematic Statement unter „Unikate“: großer Satz auf Hintergrundbild'),
          lieblingsstueck: abschnitt.optional().describe('Auswahl des Lieblingsstücks direkt unter dem Statement (Ringe + Kettenanhänger)'),
          info: abschnitt.extend({
            headline: z.string().describe('Zeilenumbrüche bleiben stehen (kurze Sätze untereinander). Ein Wort in *Sternchen* = kursiv/Mauve'),
            text: z.string().optional().describe('**Fett** = Kernaussage, dunkler gesetzt. Leerzeile = neuer Absatz'),
            bild: bildMass.extend({ freigestellt: z.boolean().optional().describe('PNG mit transparentem Hintergrund: steht neben dem Text auf einer Fläche, Köpfe ragen heraus'), notizen: z.array(notiz).max(3).optional().describe('Höchstens drei – Handschrift ist ein Highlight. Beim Freisteller trägt nur die erste den Pfeil, die weiteren stehen darunter') }).optional(),
            fakten: fakten.describe('Bis zu drei Werkstattnotizen unter der Handschrift-Notiz (nur bei freigestelltem Bild)'),
            collage: z.array(z.object({
              notiz: z.string().max(60).describe('Notiz mit Pfeil zum Bild (Zeilenumbruch erlaubt)'),
              stil: z.enum(['hand', 'gross']).default('hand').describe('hand = Handschrift (Mauve) · gross = Display-Schrift, z. B. „Seit 1955“'),
              bild: bildMass.extend({ src: property(z.string().optional()).editor({ input: 'media' }).describe('Leer = Platzhalter, bis das Foto da ist') })
            })).max(3).optional().describe('Collage unter Sarah & Sascha (nur mit Freisteller): 1 Familie · 2 Archiv · 3 Werkstatt – Positionen fest nach Entwurf'),
            stimmen: stimmen.describe('Statements, z. B. von Sarah und Sascha'),
            detail: z.object({
              notiz: z.string().optional().describe('Werkstattnotiz über dem Text (Mono, Gold), z. B. "CAD · Modell · Anprobe"'),
              text: z.string().optional().describe('**Fett** = Kernaussage. Leerzeile = neuer Absatz'),
              bild: bildMass.optional().describe('Großes Bild links'),
              bildKlein: bildMass.extend({ notiz: z.string().max(60).optional().describe('Handschrift-Notiz unter dem kleinen Bild') }).optional()
            }).optional().describe('Zweiter Block: Bild links, Text rechts')
          }).optional().describe('Info-Text mit Bild (unter dem Statement)'),
          stimmen: z.object({
            fakten: fakten.describe('Bis zu drei Kennzahlen'),
            stimmen: stimmen.describe('Statements, z. B. von Sarah und Sascha')
          }).optional().describe('Kennzahlen und Statements (Seite Familie Vollgold)'),
          highlights: abschnitt.extend({
            items: z.array(z.object({
              text: z.string().describe('Kurzer Satz auf der Karte (2–3 Zeilen). *Wort* = kursiv/Mauve – sparsam, max. 1× pro Ansicht'),
              bild: bild,
              link: z.object({ text: z.string(), href: z.string() }).optional().describe('Optionaler Link, z. B. zum passenden Journal-Artikel')
            })).min(2).max(6).describe('Karten im Slider, Reihenfolge = Reihenfolge im Slider')
          }).optional().describe('Highlights-Slider (Eheringe-Seite)'),
          garantien: abschnitt.extend({
            woerter: z.array(z.string()).max(6).optional().describe('Wortspiel: Wörter, die nach „Voll“ durchlaufen. Das letzte schließt ohne Leerzeichen an („gold“ → „Vollgold“)'),
            headline: z.string().describe('Satz unter dem Wortspiel'),
            items: z.array(z.object({
              titel: z.string().describe('Name der Garantie – Wortlaut nicht kürzen'),
              kurz: z.string().max(14).optional().describe('Kurzname auf dem Knopf unter dem Ring (Startseite), z. B. "Ringgröße"'),
              text: z.string().describe('Versprechen – Wortlaut laut Styleguide nicht kürzen'),
              bild: bild,
              video: property(z.string().optional()).editor({ input: 'media' }).describe('Optionales kurzes Video (MP4, stumm), läuft bei Hover')
            })).length(3).describe('Die drei Vollgold-Garantien')
          }).optional().describe('Die drei Garantien mit VollGold-Wortspiel'),
          wissen: abschnitt.extend({
            items: z.array(z.object({
              titel: z.string().describe('Die Frage, wie sie gesucht wird (Keyword-Cluster), z. B. "Was sollten Eheringe kosten?"'),
              text: z.string().max(110).describe('Ein Satz: was man im Artikel erfährt'),
              bild: bild,
              href: z.string().describe('Ziel, meist ein Journal-Artikel'),
              cta: z.string().optional().describe('Text im Knopf, leer = "Weiterlesen"')
            })).min(2).max(6).describe('Karten im 2er-Raster (gerade Anzahl sieht am besten aus)')
          }).optional().describe('Ringwissen: Einstiege ins Journal (ganz unten auf der Seite)'),
          faq: abschnitt.extend({
            items: z.array(z.object({
              frage: z.string(),
              antwort: z.string().describe('Kurz und konkret, 2–4 Sätze. Wird auch als FAQPage für Google ausgegeben')
            })).min(1),
            href: z.string().optional().describe('Optional: Ziel des Knopfs unter den Fragen (Linktext = link)')
          }).optional().describe('Häufige Fragen (Akkordeon, ganz unten)'),
          lebensphasen: abschnitt.extend({
            items: z.array(z.object({
              jahr: z.string().max(14).optional().describe('Zeitmarke als Werkstattnotiz, z. B. "Jahr 0" oder "nach 25 Jahren"'),
              titel: z.string().describe('Name der Lebensphase, z. B. "Der Antrag". *Wort* = kursiv/Mauve'),
              text: z.string().describe('Zwei, drei Sätze: was der Ring in dieser Phase erlebt'),
              ring: z.string().max(60).optional().describe('Was am Ring passiert, als Werkstattnotiz, z. B. "Gravur · 12.06.2027"'),
              bild: bild.optional()
            })).min(3).max(8).describe('Kapitel der Lebensreise, Reihenfolge = Reihenfolge auf der Seite')
          }).optional().describe('Lebensbegleiter: Kapitel eines Lebens mit dem Ring')
        }).optional(),
        seo
      })
    }),
    // Journal (Blog) – Aufbau/Rendering übernommen aus dem Vitesse-Webshop, Felder an Vollgold angepasst
    journal: defineCollection({
      type: 'page',
      source: 'journal/**/*.md',
      schema: z.object({
        subhead: z.string().optional().describe('Kleine Zeile über dem Titel (Versalien), z. B. "Ratgeber Eheringe"'),
        category: z.string().optional().describe('Kategorie, z. B. Eheringe, Verlobungsringe, Pflege'),
        date: z.date().describe('Veröffentlichungsdatum'),
        hero: bild.optional(),
        headerHighlight: z.string().optional().describe('Optionaler fett gesetzter Kernsatz unter der Beschreibung'),
        tags: z.array(z.string()).optional(),
        seo
      })
    }),
    // Medienbibliothek: eine Datei pro Bild (content/medien/<name>.yml). Hält, was zum Bild selbst gehört.
    // Wo ein Bild verwendet wird, ermittelt das Admin-Backend automatisch – nicht hier pflegen.
    medien: defineCollection({
      type: 'data',
      source: 'medien/**/*.yml',
      schema: z.object({
        datei: property(z.string()).editor({ input: 'media' }).describe('Pfad in public/, z. B. /img/werktisch.jpg'),
        titel: z.string().optional().describe('Kurzer Bildtitel (Bildersuche, Bild-Sitemap)'),
        beschreibung: z.string().optional().describe('Meta-Beschreibung des Bildes: was, wo, wer – 1–2 Sätze'),
        alt: z.string().optional().describe('Standard-Alt-Text. Ein Alt-Text direkt an der Verwendung hat Vorrang'),
        credit: z.string().optional().describe('Bildnachweis / Fotograf:in'),
        mobil: property(z.string()).editor({ input: 'media' }).optional().describe('Eigener Bildausschnitt für Smartphones (Hochformat). Leer = Hauptbild, automatisch verkleinert'),
        tablet: property(z.string()).editor({ input: 'media' }).optional().describe('Eigener Bildausschnitt für Tablets. Leer = Hauptbild, automatisch verkleinert'),
        notiz: z.string().optional().describe('Interne Notiz, z. B. "Platzhalter – ersetzen"')
      })
    }),
    // Google-Bewertungen: eine Datei pro Bewertung (content/bewertungen/<name>.yml).
    // Heute von Hand gepflegt, später aus der Google Business Profile API befüllt – die Felder bleiben dieselben.
    // Regel: Ohne `link` (echte Bewertung auf Google) erscheint ein Eintrag nur lokal (npm run dev) – außer er ist per `freigabe: true` ausdrücklich freigegeben.
    bewertungen: defineCollection({
      type: 'data',
      source: 'bewertungen/*.yml',
      schema: z.object({
        auszug: z.string().describe('Markanter Satz – wörtlich aus dem Text, nur kürzen (Auslassung als […]), nie umformulieren'),
        text: z.string().describe('Vollständige Bewertung, wie sie auf Google steht'),
        name: z.string().describe('So, wie er auf Google steht, oder gekürzt: Vorname + Initial, z. B. "Laura K."'),
        standort: z.enum(['burgdorf', 'burgwedel']),
        sterne: z.number().min(1).max(5).default(5),
        datum: z.date().describe('Datum der Bewertung auf Google'),
        thema: z.enum(['eheringe', 'verlobungsring', 'unikat', 'umarbeitung', 'beratung']).optional().describe('Wofür die Bewertung steht – für die passende Platzierung auf der Seite'),
        link: z.string().optional().describe('Link zur Bewertung auf Google (in Maps: Bewertung → Teilen → Link kopieren). Leer = nur lokal sichtbar'),
        freigabe: z.boolean().default(false).describe('Übergang: echte Bewertung auch ohne Google-Link live zeigen (Name, Ort, Datum werden dann ausgeblendet)'),
        startseite: z.boolean().default(false).describe('Auf der Startseite zeigen (max. 3)'),
        reihenfolge: z.number().default(10).describe('Kleiner = weiter vorn'),
        notiz: z.string().optional().describe('Interne Notiz, z. B. "Dummy – ersetzen"')
      })
    }),
    // Kennzahlen der beiden Google-Profile. Später automatisch aus der API, bis dahin von Hand (Stand mitpflegen).
    google: defineCollection({
      type: 'data',
      source: 'google.yml',
      schema: z.object({
        stand: z.date().describe('Wann die Zahlen zuletzt übernommen wurden'),
        standorte: z.array(z.object({
          id: z.enum(['burgdorf', 'burgwedel']),
          name: z.string(),
          anzahl: z.number().describe('Anzahl der Google-Bewertungen'),
          schnitt: z.number().min(1).max(5).describe('Durchschnitt, z. B. 4.9'),
          url: z.string().optional().describe('Link zum Google-Profil mit allen Bewertungen')
        }))
      })
    })
  }
})
