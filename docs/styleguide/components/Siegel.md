# Siegel

Rundes Text-Badge „Wir leben Schmuck · seit 1955 ·“ um einen Mauve-Kern – dreht sich **mit dem Scrollen** (GSAP ScrollTrigger `scrub`), nicht von allein. Dadurch kein Dauer-Loop, kein Pause-Button nötig, und wer nicht scrollt, sieht ein ruhiges Siegel.

- Text per SVG `<textPath>`, Mono-Versalien; Kern mit „1955“ in Display-Kursive.
- Platzierung: an der Kante des Hero-Bilds oder neben „Über uns“, überlappt Bild und Papier.
- Dekorativ: `aria-hidden="true"`; als Link nur mit sichtbarem Ziel („Unsere Geschichte“).
- Im Vorschaufenster: im Kasten scrollen.
