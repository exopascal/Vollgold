# Ringwissen & Häufige Fragen

Abschluss der Startseite vor dem Footer (`WissenSection.vue`, `FaqSection.vue`, Inhalte unter `abschnitte.wissen` und `abschnitte.faq`). Aufbau aus Train Hybrid („Kostenlose Einstiege“, „FAQs“).

- **Ringwissen:** Einstiege ins Journal. Die Karten-Titel sind die Fragen aus den Ehering-Keyword-Clustern (Sistrix): Kosten, Material, rechts/links, Verlobungsring vs. Ehering. Jede Karte ist ein Link: Bild vollflächig mit Verlauf aus Schiefer, Goldlinie, Titel in Instrument Serif, ein Satz, Knopf. 2 Spalten ab `md`, gerade Anzahl.
- **Häufige Fragen:** natives `<details>`-Akkordeon, immer nur eine Antwort offen, Fläche in Quarzgrau (`paper-200`). Antworten in 2–4 Sätzen. Dieselben Fragen gehen als FAQPage (JSON-LD) an Google. Deshalb nur Fragen, die auch sichtbar sind.
- **Ring-Bühne (`ring-buehne`, Startseite):** Der 3D-Ring umschließt den Kopf (Eyebrow bis Satz), deshalb gibt es keine Trennlinie unter dem Satz. Der Satz ist schmaler gesetzt (30 rem), damit der Ring kleiner bleiben kann. Reicht der Platz über oder unter dem Kopf nicht, setzt die Ring-Reise Innenabstand. Unter dem Satz erscheint, sobald der Ring angekommen ist, die Lieblingsring-Wahl **Ehering · Mit Steinen · Verlobungsring · Kordelring · Memoire** (Eyebrow-Buttons mit Goldlinie, `aria-pressed`, voller Name als `aria-label`). Ein Klick setzt den Lieblingsring: Der Ring gießt sich um, Kopfzeile und Seitenübergang ziehen mit. Ohne WebGL bleibt der Schalter verborgen.
- Mauve nur im kursiven Headline-Wort von „Ringwissen“. Die FAQ-Headline hat kein Mauve-Wort.
