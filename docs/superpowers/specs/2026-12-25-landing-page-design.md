# Design: Startseite für HardCodeVibes

Stand: 2026-12-25 · Status: freigegeben

## Ziel und Warum

https://hardcodevibes.github.io erklärt kurz, was HardCodeVibes macht, und listet alle Projekte auf.
HardCodeVibes veröffentlicht Software und Fixes, die mit KI-Agenten entstanden sind, auch für Software, die niemand mehr pflegt.

**Vom Nutzer entschieden**

- Überblick und vollständige Projektliste mit kurzer Erläuterung, keine Projektdetails (die stehen in den Repos)
- Stil (Design, Simple English) nach https://getartcraft.com/
- die Texte klingen nicht nach Chatbot
- die Liste entsteht automatisch per GitHub Action
- Aufbau der Seite wie unten

**Nicht in diesem Schritt**

- Install-Befehle, Fix-Listen, Versionen, Statistiken
- Blog, Suche, Tracking, Cookies

**Darf nicht passieren**

- Werbesprache oder Chatbot-Muster: keine Slogans wie "X, not Y", keine Gedankenstriche, keine Emojis
- Aussagen ohne Beleg, etwa "secure" oder "production ready"
- eine Kopie von ArtCraft: Logo, Bilder und Texte übernehmen wir nicht

## Ansätze

1. **Liste per GitHub Action (gewählt).** Vollständig ohne Handarbeit, lesbar ohne JavaScript. GitHub schaltet den Zeitplan nach 60 Tagen ohne Aktivität im Repo ab, dann muss er wieder eingeschaltet werden.
2. Liste von Hand. Volle Kontrolle über die Texte, veraltet aber schnell.
3. Liste live im Browser. Kein Build, aber leer ohne JavaScript oder bei erreichtem API-Limit.

## Aufbau und Texte

1. **Kopf:** HARDCODEVIBES, Links zu Projects, Discussions, GitHub
2. **Einstieg:** "Software written with AI agents." Darunter: "We build new tools and fix old ones. The code is written with Claude Code, Codex, OpenCode, pi and others." Buttons: See projects, GitHub
3. **01 / What we do**
   - New software: Tools we build from scratch.
   - Fixes: Security holes and bugs in existing software.
   - Old projects: Software that people still use, but nobody maintains.
4. **02 / Projects:** eine Zeile pro Projekt mit Name, Kurztext und Link zum Repo. Forks zeigen "Fork of owner/name", archivierte Projekte "Archived".
5. **03 / Talk to us:** "Know a project that needs a fix? Tell us." Button zu https://github.com/HardCodeVibes/discussions/discussions
6. **Fuß:** Link zur GitHub-Organisation

## Aussehen

- Hell: Hintergrund #f2f1ee, Schrift #101014, Akzent #2d81ff, Akzentschrift #1659c4
- Dunkel je nach Systemeinstellung: Hintergrund #121316, Schrift #f2f1ee, Akzentschrift #74aaff
- Archivo für Überschriften, Inter für Text, Geist Mono für Labels und Buttons. Die Schriften liegen auf der eigenen Seite, es geht keine Anfrage an Google.
- dünne Linien, nummerierte Abschnitte, eckige Buttons, große Überschriften
- funktioniert auf dem Handy und mit der Tastatur, mit gut lesbarem Kontrast

**Überarbeitet am 2026-12-25, vom Nutzer freigegeben:** Der erste Entwurf war zu weit weg von ArtCraft. Jetzt: zentrierter Einstieg mit breitem Schriftzug, Spirallinien und Icon-Kacheln, Projekte als Karten mit Nummer, Farbe, Icon und Labels, breite Archivo-Variante, Lineal am Rand, Kopfleiste mit Feldern, dezente Bewegung (aus bei `prefers-reduced-motion`). Farbe und Icon ergeben sich aus dem Projektnamen, eigene Icons stehen in `scripts/look.mjs`.

**Ergänzt am 2026-12-25 nach der Design-Kritik:** Der Stil nach ArtCraft bleibt. Neu ist das Logo, ein Reparatur-Anhänger mit H. Alte Projekte und Fixes stehen vor neuer Software, der Button heißt "Suggest a project", ein einzelnes Projekt füllt die ganze Reihe, die Bewegung endet nach fünf Sekunden, und es gibt ein Vorschaubild für geteilte Links.

**Ergänzt am 2026-12-25 nach der zweiten Design-Kritik, vom Nutzer freigegeben:** Der Einstieg nennt zuerst die gepflegten Forks und direkt darunter die KI-Agenten. Die Projekte stehen vor "What we do". Neue Software wird erst wieder genannt, wenn es ein eigenes Tool gibt, an ihrer Stelle steht "Open about AI". Projekt- und Themennummern entfallen, die Abschnittsnummern bleiben. Ab 13 Projekten werden die Karten kompakt. Es gibt eine eigene 404-Seite.

**Ergänzt am 2026-12-25 nach der dritten Design-Kritik, vom Nutzer freigegeben:** Unter der Hauptzeile steht "AI agents write our changes.", weil die Agenten die Änderungen schreiben und nicht das ganze Paket. Der Einstieg ist niedriger, damit der Projektname auf üblichen Größen sofort zu sehen ist. Die ganze Projektkarte ist klickbar. "Suggest a project" führt an beiden Stellen direkt zum Formular auf GitHub.

**Ergänzt am 2026-12-25, AI ToolBelt ist das erste eigene Tool:** Die Hauptzeile heißt "We build new tools and fix old ones.", Seitentitel, Meta-Texte und Vorschaubild passen dazu. "What we do" bekommt den Punkt "Our own tools". AI ToolBelt bekommt ein eigenes Icon. Die Karte zeigt zusätzlich einen Link "VS Code Marketplace", wenn die Homepage des Repos auf GitHub dorthin zeigt. Andere Homepages erscheinen nicht, weil die von exceljs zum Original führt.
Ansätze für die Hauptzeile: Forks zuerst (nah am alten Profil, länger), beides gleichwertig (kurz, vom Nutzer gewählt), Hauptzeile behalten (passt nicht zum zweiten Projekt). Die langfristige Pflege der Forks steht weiter unter "What we do".

**Ergänzt am 2026-12-25 nach der vierten Design-Kritik, vom Nutzer freigegeben:** Die Karte zeigt den Produktnamen "AI ToolBelt" (`title` in `scripts/look.mjs`). "Maintained forks" sagt, dass wir Software übernehmen, die niemand mehr pflegt. "Open about AI" trennt Forks (Agenten schreiben unsere Änderungen) und eigene Tools (Agenten schreiben den Code). Die Farbflächen der Karten sind niedriger, damit der Projektname auf dem Desktop sofort zu sehen ist. Zwei Projekte teilen sich die Reihe. "What we do" steht auf breiten Fenstern im Menü.

**Ergänzt am 2026-12-25 nach der fünften Design-Kritik, vom Nutzer freigegeben:** Unter der Hauptzeile steht das Problem der Besucher statt der Liste der KI-Werkzeuge. "Security first" nennt das Ergebnis bei exceljs. "Our own tools" sagt, was AI ToolBelt tut. "What we do" steht ab 48rem im Menü. Im Fuß steht kein Name (Entscheidung des Nutzers).

**Ergänzt am 2026-12-25 nach der sechsten Design-Kritik, vom Nutzer freigegeben:** "Maintained forks" nennt exceljs. Der Titel ist im Kontrastmodus lesbar. Der Button "Suggest a project" und das Menü auf dem Handy bleiben, wie sie sind.

## Projektliste

- Quelle: alle öffentlichen Repos der Organisation, über alle Ergebnisseiten, nach Name sortiert
- ausgenommen: `.github`, `discussions`, `hardcodevibes.github.io`
- Kurztext ist die Repo-Beschreibung auf GitHub. Fehlt sie, erscheint das Projekt ohne Text, und der Build gibt eine Warnung aus.
- pro Fork eine weitere Abfrage für den Namen des Originals
- alle Texte von GitHub werden vor dem Einsetzen in das HTML escaped
- bei einem API-Fehler bricht der Build ab, und die bisherige Seite bleibt online

## Build und Veröffentlichung

- ein Node.js-Skript ohne npm-Abhängigkeiten füllt eine HTML-Vorlage
- ein Workflow läuft bei Push auf `main`, einmal täglich und auf Knopfdruck: testen, bauen, auf GitHub Pages veröffentlichen
- veröffentlicht wird nur das Build-Ergebnis, nicht `docs/`
- alle GitHub Actions sind auf den vollen Commit-SHA gepinnt, wie bei exceljs
- Tests mit dem Test-Runner von Node.js: Ausnahmen, Sortierung, mehrere Ergebnisseiten, Forks, fehlende Beschreibung, Escaping, API-Fehler

## Org-Profil

Das Repo `.github` bekommt `profile/README.md` mit dem Einstiegstext und einem Link zur Seite.

## Macht der Nutzer selbst

- öffentliches Repo `hardcodevibes.github.io` anlegen, committen und pushen (alle schreibenden Git-Befehle)
- Settings > Pages > Source auf "GitHub Actions" stellen
- Beschreibung von exceljs auf GitHub ersetzen (heute "Excel Workbook Manager")
- entscheiden, ob die Seite ein Impressum braucht

## Offen für die Umsetzung

Genaue Abstände und Schriftgrößen, Dateinamen, Uhrzeit des täglichen Laufs.
