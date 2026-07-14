# Vollgold — Arbeitsrichtlinie

## Design-Prinzip: Mobile First
- JEDE Komponente wird zuerst für die kleinste Bildschirmbreite gestaltet, danach für größere Breakpoints erweitert
- Tailwind-Klassen ohne Prefix = Mobile-Basis, sm:/md:/lg:/xl: fügen NUR Anpassungen für größere Screens hinzu
- Bei jeder neuen Komponente: zuerst Mobile-Layout fertigstellen und via Playwright-MCP auf kleinem Viewport verifizieren, erst danach größere Breakpoints ergänzen
- Touch-Targets mindestens 44x44px auf Mobile

## Component-Architektur
- Sections (components/sections/) und UI-Atome (components/ui/) bekommen AUSSCHLIESSLICH Props, niemals hartcodierte Texte/Inhalte
- Drei verfügbare Ebenen für neue UI-Elemente, Auswahl im Einzelfall (bei Unklarheit nachfragen):
  1. Eigene Komponente in components/ui/
  2. Nuxt UI Komponente direkt (z.B. `<UButton>`) - via Nuxt-UI-MCP prüfen, ob passende Komponente existiert, bevor etwas Eigenes gebaut wird
  3. Reka UI direkt (unstyled Primitives) für Custom-Design mit vorgefertigter Accessibility/Interaktionslogik
- Vor jeder neuen eigenen Komponente prüfen, ob components/ui/ oder Nuxt UI bereits etwas Passendes bietet - keine Duplizierung

## CSS-Konventionen
- Tailwind-Utility-Klassen sind Standard, Mobile-First-Reihenfolge zwingend
- Alle Farb-/Spacing-/Typografie-Werte kommen aus dem @theme-Mapping in main.css (verweist auf tokens.css) - keine Magic Numbers, keine rohen Hex-Werte
- Neue wiederkehrende Design-Werte zuerst in tokens.css ergänzen, dann im @theme-Block mappen
- Scoped CSS nur für komplexe Animationen/Pseudo-Elemente, dann BEM-Namensschema (.block__element--modifier) mit var(--...)

## Content-Architektur
- Neue Collections nur nach Rücksprache anlegen
- Frontmatter-Felder müssen exakt dem Zod-Schema in content.config.ts entsprechen
- type 'page' für Collections mit eigenen Routen, type 'data' für strukturierte Einzel-Objekte

## MCP-Nutzung
- Nuxt-MCP und Nuxt-UI-MCP für aktuelle API-/Component-Doku nutzen statt aus Trainingsdaten zu raten
- Playwright-MCP für visuelle Verifikation, IMMER zuerst im Mobile-Viewport (375px), erst danach Desktop
- Vercel-MCP für Build-/Deployment-Debugging nutzen, bevor der User nach Logs gefragt wird
- GitHub-MCP für PR-/Issue-Management nutzen, sobald Repo verbunden ist

## Allgemein
- Keine Design-/Branding-Entscheidungen eigenmächtig treffen - bei Unklarheit nachfragen
- Vor größeren strukturellen Änderungen kurz Plan vorschlagen statt direkt umzusetzen
