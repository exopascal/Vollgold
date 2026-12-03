# Button

Handlung, nie Dekoration. **Primär = Schiefer** (`ink`, Schrift `paper-100`) – höchstens einmal pro Ansicht, meist „Beratung vereinbaren“. Hover: Fläche leuchtet in `mauve-300` auf (Schrift `on-mauve`), Pfeil rückt vor. Mauve ist Highlight, nicht Grundfläche.

- **Sekundär:** Kontur in `ink`.
- **Goldlinie / Feilenstrich (Textlink):** Unterlinie in `gold-400` wächst bei Hover *und* Tastaturfokus von links und läuft nach rechts aus – reines CSS (`vg-link`).
  Im Ruhezustand keine Linie: Ein Winkel „>“ hinter dem Text macht den Link erkennbar (bei Hover/Fokus rückt er leicht nach rechts). Externe Links (neues Fenster) tragen „↗“ statt „>“. Komponente: `UiTextLink` (`extern` für ↗). Für Navigation ein `<a>`, kein Button ohne Hintergrund.
- Mindesthöhe 2.75rem (44 px), `<button>` für Aktionen, `<a>` für Ziele. Fokus: Doppelring `paper-100` + `ink`.
- Verb zuerst, Du/ihr-Form: „Termin finden“, „Ringe entdecken“.
