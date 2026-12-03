# Vollgold – Startseite (Ring-Reise) · Nuxt 4

Landingpage der Goldschmiede Vollgold bis zur Section **Unikate**, inkl. Styleguide.
Stack: **Nuxt 4 / Vue 3**, **Tailwind CSS 4**, **Three.js** (3D-Ringe), **GSAP** (Scroll-Intro). Statisch generierbar für **Cloudflare Pages**.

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

## Admin-Backend (lokal)

- `npm run dev` → **`/admin`**. Nur lokal: `modules/admin.ts` hängt Seiten und API nur im Dev-Modus ein, im Build existiert `/admin` nicht.
- **Übersicht:** Kennzahlen + alle offenen Punkte (Fehler/Hinweise). **Medien:** alle Dateien aus `public/` mit Format, Maßen, Größe, automatisch erzeugten Breiten, Metadaten und *wo sie verwendet werden* (Seite › Abschnitt › Datei:Zeile, Alt-Text an der Stelle). **Seiten & SEO:** Title/Description wie Google sie bekommt, Längen, Keywords, Doppelungen, GEO-Felder, Google-Vorschau.
- Liest live aus dem Projekt, keine eigene Datenhaltung. Bearbeitet wird in VS Code („✎“-Links öffnen Datei und Zeile).
- **Medienbibliothek:** `content/medien/<name>.yml` (Titel, Beschreibung, Standard-Alt, Credit, eigene Ausschnitte `mobil`/`tablet`). Anlegen per Button im Backend. Verwendungen werden nicht gepflegt, sondern ermittelt.
- **SEO/GEO je Seite:** `seo`-Block im Frontmatter (`title`, `description`, `keyword`, `nebenkeywords`, `bild`, `noindex`, `geo.kernaussage`, `geo.faq`). Leere Felder fallen auf `title`/`description` der Seite zurück (`app/composables/useSeiteSeo.ts`).
- **Startseiten-Texte:** `content/index.md` → `abschnitte` (hero, claim, sortiment[3], unikate). `*Wort*` = kursiv/Mauve (`UiBetont`).
- Code: `modules/admin.ts`, `admin/` (pages, components, server, utils.ts mit allen Prüfregeln). Keywords/Cluster folgen mit der Sistrix-Anbindung.

## Aufbau

```
app/
  app.vue
  pages/
    index.vue                 Startseite: Hero → Claim → Sortiment → Unikate
    styleguide.vue            Tokens, Typo, Bausteine (live aus assets/tokens.json)
  components/
    AppHeader.vue / AppFooter.vue
    RingReise.client.vue      3D-Ebene (nur Browser), lädt lib/ringReise.js nach
    sections/                 HeroSection, ClaimSection, SortimentSection, UnikateSection
    ui/                       Button, TextLink (Goldlinie), StationText, MetalSwitch (Gelbgold · Roségold · Weißgold · Platin)
  lib/ringReise.js            Engine: Szene, Ringe, Steine, Gravur, Choreografie, Drehen per Ziehen
  assets/
    tokens.json               Design-Tokens (Quelle: Design System „Vollgold“)
    css/tokens.css            CSS-Variablen --vg-* (aus tokens.json)
    css/main.css              Tailwind: Theme (aus den --vg-*-Tokens), Basis-Styles, eigene Utilities
    css/ringreise.css         nur Styles für Elemente, die lib/ringReise.js zur Laufzeit erzeugt
    css/klaro.css             Cookie-Hinweis (fremdes HTML, daher normales CSS)
public/
  hdri/studio.exr             Studio-Lichtumgebung (CC0, Poly Haven) für realistisches Gold
  img/werktisch.jpg           Hintergrund Typo-Section (Platzhalter, s. u.)
docs/styleguide/              Markenleitfaden: README (Haltung, Sprache, Farbe, Typo, Bildsprache, Bewegung, Logo, Barrierefreiheit),
                              Bewegung.md (GSAP-Regeln), tokens.json, Komponenten-Beschreibungen
```

## Styling (Tailwind CSS 4)

- Einbindung über `@tailwindcss/vite` in `nuxt.config.ts`, Konfiguration in `app/assets/css/main.css` (keine `tailwind.config`).
- **Nur Markenwerte:** Die Standardfarben, -schriftgrößen und -radien von Tailwind sind abgeschaltet. Es gibt z. B. `bg-paper-100`, `text-mauve-700`, `font-display`, `text-h2`, `rounded`, `p-vg-m`.
- **Farbrollen** `ink`, `muted`, `mauve`, `gold` wechseln mit der Umgebung: In der Utility `werktisch` (dunkle Section) werden sie hell.
- **Eigene Utilities:** `eyebrow` (Mono), `kicker` (Manrope), `goldlinie`, `werktisch` und `artikel` (Markdown-Text im Journal). Variante `on:` = Zustände, die die Engine setzt (`.is-on`, `.on`).
- **Breakpoints in px** (xs 380, sm 641, md 720, lg 900, xl 1024). `md` muss zur 720-px-Grenze in `lib/ringReise.js` passen.
- **Links** sind standardmäßig unterstrichen, sonst `no-underline` setzen.
- **Browser:** Tailwind 4 setzt Safari 16.4, Chrome 111 oder Firefox 128 voraus.

## Wie die Ring-Reise an der Seite hängt

`pages/index.vue` übergibt den Seiten-Container an `<RingReise :root>`. Die Engine findet ihre Bühnen über Klassen/IDs. Diese Klassen haben keine eigenen Styles, sind aber **Hooks – nicht entfernen**:

| Element | Rolle |
|---|---|
| `.rr-pin.calm` (1.) = ClaimSection | Typo-Satz: Funken bauen den Text scroll-gesteuert, Blattgold → Ring wird gegossen |
| `#sortiment` `.hs__track` `.hs__panel .txt` | horizontaler Scroll, 3 Stationen, Text wird vom Ring freigelegt |
| `.metal [data-m]` | Materialwahl |
| `.rr-pin.calm` (2.) = UnikateSection | Kettenanhänger schwingt als Pendel herein |
| `.top` (Header) | Höhe der Kopfzeile für das mobile Layout |
| `#rr-canvas`, `.rr-drag` | 3D-Ebene, Hinweis „zum Drehen ziehen“ |

Reihenfolge der Sections nicht ändern, ohne `target()` / `pendTarget()` in `lib/ringReise.js` anzupassen.
`startRingReise()` gibt eine Aufräumfunktion zurück (wird beim Verlassen der Seite aufgerufen).

## Offene Punkte

- **Echte Ringe:** Die Geometrie ist im Prototyp nachgebaut. Vom Goldschmied: je Ring ein CAD-Modell (GLB/OBJ/FBX), Schiene/Fassung/Steine als eigene Objekte, Ringmitte im Nullpunkt, mm. Einbau: `GLTFLoader` + Draco in `lib/ringReise.js` (Formen FA, F2, FB, FK, FC).
- **Werktisch-Foto:** echtes Foto vom Vollgold-Werktisch (ohne Ringe, volle Auflösung) statt `public/img/werktisch.jpg`.
- **Logo:** als SVG (hell/dunkel) – aktuell Wortmarke in Instrument Serif.
- **Scroll-Steuerung:** Die Choreografie berechnet den Scroll-Fortschritt selbst, der Text-Intro ist eine gescrubbte GSAP-Timeline. Umbau auf GSAP ScrollTrigger möglich.
- **Fallback:** Ohne WebGL oder bei „Bewegung reduzieren“ statische Bilder je Station ergänzen.
- Sections nach Unikate (Familiengold, Garantien, Beratung, Produktraster für SEO) folgen.
