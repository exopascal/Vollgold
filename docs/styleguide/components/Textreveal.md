# Textreveal

Headlines steigen zeilenweise aus einer Maske auf – GSAP **SplitText** (`type: "lines", mask: "lines"`), `yPercent: 110 → 0`, 0.9 s, Stagger 0.08, `power3.out`. Im Web per ScrollTrigger `start: "top 80%"`, `once: true`.

- Nur H1/H2, einmal pro Element. Nie auf Fließtext.
- `aria: "auto"`: Screenreader lesen den ganzen Satz, nicht die Zeilen-Fragmente.
- `autoSplit: true` teilt nach Font-Laden/Resize neu – kein Zeilensalat.
- Code: **Bewegung & Details → Headline-Reveal**.
