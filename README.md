# Vollgold – Startseite (Ring-Reise) · Nuxt 4

Landingpage der Goldschmiede Vollgold bis zur Section **Familiengold**, inkl. Styleguide.
Stack: **Nuxt 4 / Vue 3**, **Three.js** (3D-Ringe), **GSAP** (Scroll-Intro). Statisch generierbar für **Cloudflare Pages**.

## Start

```bash
npm install
npm run dev        # http://localhost:3000  ·  Styleguide: /styleguide
npm run generate   # statischer Build → .output/public (Cloudflare Pages: Build-Befehl `npm run generate`, Ausgabe `.output/public`)
```

## Inhalte pflegen (Nuxt Content + Nuxt Studio)

- Inhalte liegen als Markdown in `content/` – Startseite: `content/index.md` (Titel, Description, Hero-Bild mit Alt-Text, Fokuspunkt, Bildnachweis).
- Schema: `content.config.ts`. Daraus baut Studio die Formulare; `alt` ist Pflicht (min. 10 Zeichen), `src` öffnet die Medienbibliothek.
- Bilder liegen in `public/img/` (max. ~2560 px, keine Originale – die gehören nach `_archiv/originale/`, nicht ins Repo). `@nuxt/image` rechnet beim `generate` AVIF/WebP in mehreren Breiten vor.
- **Studio lokal:** `npm run dev` → Button unten links (oder `/_studio`). Änderungen landen direkt in den Dateien, veröffentlicht wird per Git.
- **Studio auf der Live-Seite** (Kunde bearbeitet im Browser, Commit direkt nach GitHub `exopascal/Vollgold`): braucht SSR (`nuxt build`, Nitro-Preset Cloudflare + D1 für Nuxt Content) und eine GitHub-OAuth-App (`STUDIO_GITHUB_CLIENT_ID`, `STUDIO_GITHUB_CLIENT_SECRET`). Solange statisch per `npm run generate` deployt wird, ist Studio nur lokal nutzbar.

## Aufbau

```
app/
  app.vue
  pages/
    index.vue                 Startseite: Hero → Claim → Sortiment → Familiengold
    styleguide.vue            Tokens, Typo, Bausteine (live aus assets/tokens.json)
  components/
    AppHeader.vue / AppFooter.vue
    RingReise.client.vue      3D-Ebene (nur Browser), lädt lib/ringReise.js nach
    sections/                 HeroSection, ClaimSection, SortimentSection, FamiliengoldSection
    ui/MetalSwitch.vue        Gelbgold · Roségold · Weißgold · Platin
  lib/ringReise.js            Engine: Szene, Ringe, Steine, Gravur, Choreografie, Drehen per Ziehen
  assets/
    tokens.json               Design-Tokens (Quelle: Design System „Vollgold“)
    css/tokens.css            CSS-Variablen --vg-* (aus tokens.json)
    css/ringreise.css         Layout + Styles der Startseite
public/
  hdri/studio.exr             Studio-Lichtumgebung (CC0, Poly Haven) für realistisches Gold
  img/werktisch.jpg           Hintergrund Typo-Section (Platzhalter, s. u.)
docs/styleguide/              Markenleitfaden: README (Haltung, Sprache, Farbe, Typo, Bildsprache, Bewegung, Logo, Barrierefreiheit),
                              Bewegung.md (GSAP-Regeln), tokens.json, Komponenten-Beschreibungen
```

## Wie die Ring-Reise an der Seite hängt

`pages/index.vue` übergibt den Seiten-Container an `<RingReise :root>`. Die Engine findet ihre Bühnen über Klassen/IDs:

| Element | Rolle |
|---|---|
| `.rr-pin.calm` (1.) = ClaimSection | Typo-Satz: Funken bauen den Text scroll-gesteuert, Blattgold → Ring wird gegossen |
| `#sortiment` `.hs__track` `.hs__panel .txt` | horizontaler Scroll, 3 Stationen, Text wird vom Ring freigelegt |
| `.metal [data-m]` | Materialwahl |
| `.rr-pin.calm` (2.) = FamiliengoldSection | Kettenanhänger schwingt als Pendel herein |
| `#rr-canvas`, `.rr-drag` | 3D-Ebene, Hinweis „zum Drehen ziehen“ |

Reihenfolge der Sections nicht ändern, ohne `target()` / `pendTarget()` in `lib/ringReise.js` anzupassen.
`startRingReise()` gibt eine Aufräumfunktion zurück (wird beim Verlassen der Seite aufgerufen).

## Offene Punkte

- **Echte Ringe:** Die Geometrie ist im Prototyp nachgebaut. Vom Goldschmied: je Ring ein CAD-Modell (GLB/OBJ/FBX), Schiene/Fassung/Steine als eigene Objekte, Ringmitte im Nullpunkt, mm. Einbau: `GLTFLoader` + Draco in `lib/ringReise.js` (Formen FA, F2, FB, FK, FC).
- **Werktisch-Foto:** echtes Foto vom Vollgold-Werktisch (ohne Ringe, volle Auflösung) statt `public/img/werktisch.jpg`.
- **Logo:** als SVG (hell/dunkel) – aktuell Wortmarke in Instrument Serif.
- **Scroll-Steuerung:** Die Choreografie berechnet den Scroll-Fortschritt selbst, der Text-Intro ist eine gescrubbte GSAP-Timeline. Umbau auf GSAP ScrollTrigger möglich.
- **Fallback:** Ohne WebGL oder bei „Bewegung reduzieren“ statische Bilder je Station ergänzen.
- Sections nach Familiengold (Garantien, Beratung, Produktraster für SEO) folgen.
