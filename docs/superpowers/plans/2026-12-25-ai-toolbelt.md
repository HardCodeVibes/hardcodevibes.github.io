# AI ToolBelt auf der Startseite Implementation Plan

**Goal:** Die Startseite zeigt AI ToolBelt als erstes eigenes Tool und spricht nicht mehr nur von Forks.

**Architecture:** `projects.mjs` liest die Homepage eines Repos und merkt sich nur Links zum VS Code Marketplace. `render.mjs` zeigt sie auf der Karte. Texte stehen in `template.html`, das Icon in `look.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-25-landing-page-design.md`, Absatz "AI ToolBelt ist das erste eigene Tool"

## Global Constraints

- Keine schreibenden Git-Befehle. Der Nutzer committet und pusht selbst.
- Keine npm-Abhängigkeiten, kein JavaScript auf der Seite, einfaches Englisch ohne Gedankenstriche.

## Review Focus

1. Homepage zeigt woanders hin (exceljs: zum Original): kein zusätzlicher Link.
2. Homepage fehlt, ist leer oder keine gültige Adresse: Build läuft weiter, kein Link.
3. Fremder Host, der den Marketplace-Namen nur enthält, oder `http:`: kein Link.

### Task 1: Marketplace-Link

- [x] Tests in `test/projects.test.mjs` (Feld `marketplace: string | null`) und `test/render.test.mjs` (Link vorhanden, escaped, sonst nicht da)
- [x] `scripts/projects.mjs`, `scripts/render.mjs`, Klasse `.project-store` in `site/styles.css`, über der klickbaren Karte
- [x] `npm test` läuft durch

### Task 2: Texte, Icon und Vorschaubild

- [x] Test für die Texte in `test/render.test.mjs` anpassen
- [x] `site/template.html`: Hauptzeile, Meta-Texte, vierter Punkt "Our own tools"; `.topics` als Raster 2 x 2
- [x] Icon `vscode-aitoolbelt` in `scripts/look.mjs`
- [x] `site/preview.png` neu erzeugen (1200 x 630)
- [x] `README.md` und `PRODUCT.md` anpassen
- [x] `npm test`, `npm run build`, Prüfung im Browser: hell, dunkel, Handy, Tastatur
