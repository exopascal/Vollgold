# Lieblingsring

Jeder Besucher hat ein Lieblingsstück – einen der fünf Ringe oder den Kettenanhänger aus „Unikate“. Es erscheint als Icon in der Kopfzeile und dreht sich im Seitenübergang (`RingUebergang`). Ist es ein Ring, ist es auch der Ring im zweiten Auftritt der Ring-Reise (unter „Gold erinnert sich an *alles*.“ bis „Gut zu *wissen*.“). Der Anhänger kann dort nicht rollen und keinen Text umschließen: Ist er gewählt, bleibt der Ring in der zuletzt gewählten Ringform (Standard: Ehering).

| ID | Name | 3D-Form (lib/ringReise.js) |
|---|---|---|
| `ehering` | Ehering klassisch (Standard) | A – bombiert, Gravur „Seit 1955 ♥“ |
| `steine` | Ehering mit Steinen | A2 – Partnerring, Brillanten im Kanal |
| `verlobung` | Verlobungsring | FK – Messerschliff, Solitär in 6 Krappen |
| `kordel` | Kordelring | FB – zwei gekordelte Drähte, Solitär in 4 Krappen |
| `memoire` | Memoire-Ring | FC – Farbsteine in Zargen, Goldlinsen |
| `anhaenger` | Kettenanhänger | D – Schiebeanhänger: Blattgold-Scheibe, Sichel mit 7 Pavé-Brillanten, Ankerkette |

- **Zustand:** `useLieblingsring()` (composables/useLieblingsring.ts). Gespeichert im `localStorage` (`vg-lieblingsring`), rein funktional, keine Einwilligung nötig. Zum Testen: `?ring=memoire`.
- **Icon (`UiRingIcon`):** eigene Linienzeichnung wie die Ringprofile. Schiene `gold-400`, Kontur `ink`, Steine hell mit Kontur, Memoire bunt. Dekorativ, der Name steht am Button (`aria-label`, `title`). Ein Wechsel wird für Screenreader angesagt (`aria-live`).
- **Auswahl – Mega-Menü (`LieblingsringMenue.vue`):** Klick aufs Icon öffnet ein Paneel über die volle Breite unter der Kopfzeile (Quarz, Haarlinie, `shadow-lift`). Eyebrow „Dein Lieblingsstück“ und ein Satz, darunter (ab 90 rem links daneben) alle sechs Stücke nebeneinander (ab `xl`, darunter zwei Dreierreihen) (großes Icon + Name). Der gewählte steht in `ink` mit Goldlinie, Hover in `mauve-100`. Ein Klick wählt den Ring und schließt das Menü. Mobil (bis `xl`) stehen die sechs Stücke in zwei Dreierreihen übereinander – alle ohne Scrollen sichtbar.
- **Barrierefreiheit:** Disclosure, kein Dialog. Button mit `aria-expanded`/`aria-controls`, beim Öffnen springt der Fokus auf den gewählten Ring, Ringe sind Buttons mit `aria-pressed`. `Esc` schließt und gibt den Fokus ans Icon zurück, ein Klick daneben, ein Fokuswechsel aus dem Menü oder ein Seitenwechsel schließt ebenfalls. Bei „Bewegung reduzieren“ öffnet es ohne Einblenden.
- Auch der Schalter im Wissen-Kopf der Startseite setzt den Lieblingsring (nur die fünf Ringe).
