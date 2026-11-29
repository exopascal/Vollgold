# Entwurfsskizze

Eine technische Ringskizze zeichnet sich Strich für Strich selbst – erst Hilfslinien, dann Ring und Profil, zuletzt Goldschraffur und handschriftliche Notizen. Zeigt Kreativität *und* Handwerk in einem Bild.

- **Technik:** inline-SVG + GSAP **DrawSVGPlugin** (`drawSVG: "0%" → "100%"`, Stagger) – gestochen scharf, skaliert, für Screenreader per `<title>` beschreibbar. Kein `<canvas>` nötig.
- **Skizzen generieren:** Echte Entwürfe von Sarah & Sascha scannen und als SVG nachspuren (Illustrator „Bildnachzeichner“, Inkscape „Bitmap nachzeichnen“) oder aus dem CAD als Linienexport (DXF → SVG) – dann animiert dieselbe Komponente jeden Entwurf.
- Striche `ink-muted` 1.25px, Hilfslinien gestrichelt `gold-400`, Schraffur `gold-400`, Notizen in der Handschrift (`--font-hand`).
- Einsatz: Hero „Eheringe“, Eigenwillich, Prozess „Entwurf“. Einmal beim Erscheinen.
