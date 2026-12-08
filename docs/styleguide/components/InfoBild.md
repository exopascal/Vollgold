# Info-Text mit Bild

Template-Section für erzählende Inhalte (`app/components/sections/InfoBildSection.vue`, Inhalte unter `abschnitte.info`).

- **Block 1:** große Headline aus kurzen Sätzen untereinander (Zeilenumbrüche aus dem CMS), ein Wort kursiv in Mauve. Darunter Fließtext in Granit, Kernaussagen mit `**fett**` in Schiefer.
- **Großes Bild:** in Spalte 4–10 des Rahmens (Hochformat: 6–10), natürliches Seitenverhältnis (nie beschnitten). Bis zu zwei Handschrift-Notizen mit gezeichnetem Pfeil, ab `lg` links/rechts neben dem Bild, darunter als Bildunterschrift.
- **Stimmen (optional):** bis zu zwei Zitate nebeneinander (Instrument Serif, Anführungszeichen in Pyrit-Gold), Name als Werkstattnotiz. Nur echte, wörtliche Aussagen.
- **Block 2 (optional):** Bild links, rechts Werkstattnotiz (Mono, Gold), Text und ein kleines Bild mit Notiz.
- Handschrift: Caveat in Mauve, 1.75rem. Max. zwei Notizen, weit auseinander, damit pro Ansicht nur eine sichtbar ist.
- Ausnahme Freisteller (Startseite „Wir“): bis zu drei Notizen als ein Block unter dem Text – nur die erste mit Pfeil zum Bild, die weiteren eng darunter (z. B. „Familienbetrieb seit drei Generationen“ · „2 Goldschmieden“ · „3 Garantien“).
- Bewegung: Elemente steigen beim Hereinscrollen einmal auf (CSS `.auf`, Scroll-Timeline). Kein Pin, kein JS. Bei „Bewegung reduzieren“ steht alles sofort.
- **Ring-Bühne (`ring-buehne`, Startseite):** Die Section hat keine eigene Ebene und keinen Hintergrund, damit der 3D-Ring der Ring-Reise durch sie wandert. Text, Personen und Stimmen liegen über dem Ring, die quarzgraue Fläche darunter: Der Ring läuft vor der Fläche und hinter Sarah & Sascha durch.
- **Freisteller (`bild.freigestellt: true`):** PNG mit transparentem Hintergrund (z. B. Sarah & Sascha). Ab `lg` steht der Text in Spalte 1–5, das Bild in Spalte 6–12. Das Bild beginnt neben dem zweiten Absatz, die Köpfe stehen auf dessen Höhe. Die Personen stehen auf einer Fläche in Quarzgrau (`paper-200`), die die unteren 68 % des Bildes abdeckt; Köpfe und Schultern ragen heraus. Die Bildunterkante liegt bündig auf der Unterkante der Fläche. Die Notiz steht links unter dem Text, der Pfeil zeigt zum Bild. Mobil: Text, Bild (Fläche bis an den Rand), Notiz mit Pfeil nach oben.
- **Werkstattnotizen (`fakten`, nur mit Freisteller):** bis zu drei Fakten unter der Handschrift-Notiz. Jeder Fakt besteht aus einer Zahl in Instrument Serif (Schiefer) und einer Zeile als Eyebrow in Gold, darunter eine feine Linie (auf ihr rollt auf der Startseite der Ring). Ab `lg` stehen sie in drei Spalten nebeneinander, bündig mit der Unterkante des Bildes; darunter untereinander, links mit einer freien Spur (3,75rem), in der der Ring an ihnen vorbeifährt. Bewusst keine Handschrift, die gibt es nur einmal pro Ansicht. Nur belegte Fakten.
