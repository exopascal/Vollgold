# Ring-Übergang „Ring-Dreh“

Seitenübergang zwischen allen Seiten (Startseite, Journal, Artikel): Der Lieblingsring (Komponente `Lieblingsring`) dreht sich einmal.

| Phase | Was passiert | Dauer (Startwert) |
|---|---|---|
| Hinein | Die alte Seite wird kleiner (auf 15 %) und blendet aus – sie verschwindet im Ring. | 0.25 s, beschleunigend |
| Drehen | Der Lieblingsring dreht sich in der Mitte genau einmal um die Hochachse – Ruhelage wie im Produktfoto, Gravur „Seit 1955 ♥“ innen sichtbar. | 0.9 s, `power3.inOut` – zwischen Hinein und Heraus dreht er sich kurz allein |
| Heraus | Noch während der Drehung wächst die neue Seite aus dem Ring auf volle Größe und blendet ein; der Ring blendet aus. | 0.3 s ab 0.6 s, abbremsend |

- **Ring:** `lib/ringDreh.js` – alle fünf Lieblingsringe (Profile, Steine, Fassungen), 585-Gold, Studiolicht (HDR) und Gravur wie in `lib/ringReise.js`. Änderungen an Form, Material oder Licht dort hier mitziehen. Fassung bzw. Steine stehen oben.
- **Leistung:** Eigenes kleines Canvas (max. 30rem), wird im Leerlauf nach dem Laden vorbereitet und zeichnet nur während des Übergangs. Ohne WebGL: nur die Überblendung.
- **Technik:** View Transitions API (`experimental.viewTransition: true` in nuxt.config). Der Browser friert die alte Seite als Bild ein – Kopfzeile und 3D-Canvas bleiben dabei, wo sie sind (ein CSS-`transform` auf der Seite würde fixierte Elemente verschieben). Zoom-Keyframes im `<style>` von `RingUebergang.client.vue`; der Ring hat einen eigenen `view-transition-name` und bleibt live.
- **Rückfall** (Browser ohne View Transitions): `app.vue` gibt `<NuxtPage>` die Vue-Hooks aus `useRingUebergang()` – Quarzfläche blendet über, Ring dreht sich, neue Seite blendet ein.
- **Links:** Greift nur bei Wechseln über den Router. Interne Links (`/…`) in `UiButton`, `UiTextLink` und Karten laufen deshalb über `linkTag()` (utils/linkTag.ts) als `NuxtLink`.
- **Barrierefreiheit:** `aria-hidden`, fängt nur während des Übergangs Klicks ab. Bei „Bewegung reduzieren“ wechselt die Seite sofort. Rückfall-Notbremse: nach 6 s blendet die Fläche in jedem Fall aus.
- **Tempo:** ~0,9 s gesamt. Die Seiten selbst sind schnell (0,25 / 0,3 s), der Ring trägt die Zeit dazwischen. Länger (erste Fassung 2,3 s) wirkt, als wäre die Website langsam.
- **Verworfen:** „Durch den Ring“ (Seite zieht sich als Ring um den Link zusammen) – zu wild. „Ringschiene“ (Seitenfoto als Material einer CSS-3D-Schiene) – sah billig aus. „Goldring“ (gezeichnete Linie) – zu wenig Schmuck.
