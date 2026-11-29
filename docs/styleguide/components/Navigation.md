# Navigation

Kopfzeile mit Logo, Hauptnavigation, einem Mauve-CTA und **Skip-Link** – von Anfang an tastaturbedienbar.

- **Skip-Link** „Zum Inhalt springen“ ist das erste Tab-Ziel, erscheint nur bei Fokus.
- Logo als Bild-Link zur Startseite, `alt="Vollgold Schmiede – Startseite"`.
- Aktive Seite: `aria-current="page"` → Goldlinie bleibt stehen.
- Mobil: Menü-Button mit `aria-expanded`/`aria-controls`; `Esc` schließt und gibt den Fokus an den Button zurück; offenes Menü hält den Fokus.
- Landmark `<header>` + `<nav aria-label="Hauptnavigation">`.
