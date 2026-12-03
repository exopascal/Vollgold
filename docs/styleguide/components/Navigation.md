# Navigation

Kopfzeile mit Logo, Hauptnavigation, einem Mauve-CTA und **Skip-Link** – von Anfang an tastaturbedienbar.

- **Skip-Link** „Zum Inhalt springen“ ist das erste Tab-Ziel, erscheint nur bei Fokus.
- Logo als Bild-Link zur Startseite, `alt="Vollgold Schmiede – Startseite"`.
- Aktive Seite: `aria-current="page"` → Goldlinie bleibt stehen.
- Mobil: Menü-Button mit `aria-expanded`/`aria-controls`; `Esc` schließt und gibt den Fokus an den Button zurück; offenes Menü hält den Fokus.
- **Mobiles Menü (`MobilMenue.vue`):** Icon aus zwei Strichen (kein Wort „Menü“, Name per `aria-label`), geöffnet wölben sie sich (oberer nach oben, unterer nach unten) zu einem Ring, darin zeichnet sich das ×.
  Das Menü ist eine dunkle „Schatulle“ (`werktisch`) und klappt am Scharnier unter der Kopfzeile auf, bildschirmfüllend. Dabei rieseln Blattgold-Flocken, bleiben kurz liegen und verblassen (Zierde, `aria-hidden`). Die Menüpunkte stehen groß in der Display-Schrift mit Nummer, unten „Termin buchen“.
  Offen ist der Rest der Seite `inert` (auch der Skip-Link), und die Seite scrollt nicht. Ein Linkklick schließt das Menü. Bei „Bewegung reduzieren“ ist es sofort offen bzw. zu, ohne Flocken.
- **Lieblingsring** (vor „Termin buchen“, alle Breiten): Icon des gewählten Rings, öffnet das Mega-Menü mit allen Ringen und dem Anhänger – siehe Komponente `Lieblingsring`.
- Landmark `<header>` + `<nav aria-label="Hauptnavigation">`.
