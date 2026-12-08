# Garantien

Die drei Vollgold-Garantien – das Alleinstellungsmerkmal gegenüber Händlern und Onlineshops. Helles Band in Mauve-Tönung (`mauve-100`), Goldlinie über jeder Garantie, ein Mauve-Akzent im Titel.

- **Ringgrößen-Garantie** · **Oberflächen-Garantie** · **Fassungs-Garantie** – Wortlaut nicht kürzen.
- Einsatz: Startseite, Eheringe-Pillar, jede Kollektionsseite (über dem Produktraster).
- Kurzform in der `Produktkarte` als Badge.
- Als `<ul>`-Liste ausgezeichnet; Icons `aria-hidden`.

## Startseite: Garantien am 3D-Ring (`GarantienRingSection`)

Idee nach Apples Produkt-Hotspots. Der Inhalt ist so hoch wie der sichtbare Bildschirm minus Kopfzeile (`100svh – --kopf`) und bleibt stehen (sticky), während man weitere ~70svh scrollt.

- **Auftritt:** Erst kommt der Ring in der Mitte an, dann erscheint die Headline, zuletzt die drei Knöpfe nacheinander. Beim Zurückscrollen verschwinden beide sofort wieder.


- Oben die Eyebrow „Unsere Familientradition“ (Mono, Gold) und darunter die Headline (oben in der Section, nicht mittig gestapelt) „3 Garantien für *lebenslange* Freude an euren Ringen.“, mittig der Ring (Ende der Ring-Reise, Form = Lieblingsring), unten drei Knöpfe **Ringgröße · Fassung · Oberfläche**: immer alle sichtbar, auch mobil (dort Symbol über dem Wort).
- Knopf wählen → Ring fährt in die Nahansicht, darüber eine Karte mit Garantie-Titel + Versprechen (Wortlaut ungekürzt). ✕, Esc oder derselbe Knopf → zurück zur Übersicht.
  - **Ringgröße:** frontal, Blick durch den Ring; Innenmaß zeichnet sich in Gold (Kreis + Durchmesser), darüber `Ø` in Mono. Der Ring wird langsam etwas größer und wieder kleiner (±7 %, 3,6 s), Kreis und Linie gehen mit – darum keine konkrete Zahl. Mobil steht der Ring dabei über der Karte (nicht dahinter), damit das Versprechen lesbar bleibt.
  - **Fassung:** schräg von oben, Fassung genau mittig zwischen Headline und Karte (bei Ringen ohne Stein: auf den Ringkopf, die Garantie wird trotzdem beschrieben).
  - **Oberfläche:** Ring liegt fast flach, nah an der Schiene; er dreht sich langsam, das Licht läuft über das polierte Gold. Detailaufnahme: Er füllt die Höhe zwischen Headline und Karte (ragt nicht in die Headline, nicht in die Karte) und steht senkrecht mittig dazwischen; die Breite zählt nicht – links und rechts läuft er über den Bildrand, auf schmalen Formaten deutlich. Auf allen Formaten (Desktop, iPad, mobil) gleich geregelt.
  - Der Ring ragt nie in die Headline (Solitäre: Fassung zählt mit, auch beim gekordelten).
- Knöpfe: Quarz mit Gneis-Kontur, gewählt Schiefer; Plus-Symbol in `gold-400`, wird offen zum ✕. Karte: Quarz (leicht transparent), `shadow-lift`.
- Ohne WebGL: Foto der Garantie statt Ring. „Bewegung reduzieren“: Ansicht wechselt ohne Fahrt.
