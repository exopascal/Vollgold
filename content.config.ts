// Inhaltsschema für Nuxt Content + Nuxt Studio.
// Studio erzeugt aus diesem Schema die Formulare (Frontmatter-Editor); Pflichtfelder = Pflicht in Studio.
import { defineCollection, defineContentConfig, property, z } from '@nuxt/content'

// Bild mit Pflicht-Alt-Text – wiederverwendbar für Hero, Teaser, Sektionen
const bild = z.object({
  src: property(z.string()).editor({ input: 'media' }),
  alt: z.string().min(10).describe('Was ist zu sehen? Beschreiben, nicht mit Keywords füllen.'),
  position: z.string().default('50% 50%').describe('Fokuspunkt für den Zuschnitt (object-position), z. B. "50% 35%"'),
  credit: z.string().optional().describe('Bildnachweis, z. B. "Foto: Name"')
})

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        hero: bild.optional(),
        ticker: z.array(z.string().max(40)).optional().describe('Laufband unter dem Hero: echte Kundenstimmen (ohne Anführungszeichen – die setzt das Design), laufen endlos durch')
      })
    })
  }
})
