# Navigation

Kopfzeile mit Logo, Hauptnavigation, einem Mauve-CTA und **Skip-Link** – von Anfang an tastaturbedienbar.

- **Skip-Link** „Zum Inhalt springen“ ist das erste Tab-Ziel, erscheint nur bei Fokus.
- Logo als Bild-Link zur Startseite, `alt="Vollgold Schmiede – Startseite"`.
- Aktive Seite: `aria-current="page"` → Goldlinie bleibt stehen.
- Mobil: Menü-Button mit `aria-expanded`/`aria-controls`; `Esc` schließt und gibt den Fokus an den Button zurück; offenes Menü hält den Fokus.
- **Mobiles Menü (`MobilMenue.vue`):** Icon aus zwei Strichen (kein Wort „Menü“, Name per `aria-label`), geöffnet wölben sie sich (oberer nach oben, unterer nach unten) zu einem Ring, darin zeichnet sich das ×.
  Das Menü ist eine dunkle „Schatulle“ (`werktisch`) und öffnet sich bildschirmfüllend als Kreis aus dem Ring-Button heraus (`clip-path`, 1 s, mit leichtem Ausholen wie `cubic-bezier(.04,-.1,.29,.98)`). Die Trennlinien zeichnen sich von links, die Menüpunkte steigen nacheinander aus einer Maske (wie der Headline-Reveal), die Nummern folgen. Beim Schließen fallen die Punkte nach oben weg und der Kreis zieht sich zügig (~0,3 s) in den Button zurück. Dabei rieseln Blattgold-Flocken, bleiben kurz liegen und verblassen (Zierde, `aria-hidden`). Die Menüpunkte stehen groß in der Display-Schrift mit Nummer, unten „Termin buchen“.
  Offen ist der Rest der Seite `inert` (auch der Skip-Link), und die Seite scrollt nicht. Ein Linkklick schließt das Menü. Bei „Bewegung reduzieren“ ist es sofort offen bzw. zu, ohne Flocken.
- **Lieblingsring** (vor „Termin buchen“, alle Breiten): Icon des gewählten Rings, öffnet das Mega-Menü mit allen Ringen und dem Anhänger – siehe Komponente `Lieblingsring`.
- Landmark `<header>` + `<nav aria-label="Hauptnavigation">`.
