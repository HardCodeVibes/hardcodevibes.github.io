# Startseite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** https://hardcodevibes.github.io zeigt, was HardCodeVibes macht, und listet automatisch alle Projekte der Organisation.

**Architecture:** `projects.mjs` holt die Repos von der GitHub-API, `render.mjs` macht daraus HTML, `build.mjs` verbindet beides und schreibt `dist/`. Ein Workflow testet, baut und veröffentlicht `dist/` auf GitHub Pages.

**Tech Stack:** Node 24 (ESM, `node:test`, eingebautes `fetch`), HTML, CSS, GitHub Actions, GitHub Pages

**Spec:** `docs/superpowers/specs/2026-12-25-landing-page-design.md`

## Global Constraints

- Arbeitsordner ist `/workspace/hardcodevibes.github.io`, außer in Task 4.
- **Keine schreibenden Git-Befehle.** Der Nutzer committet und pusht selbst. Die Tasks enden deshalb mit einer Prüfung statt mit einem Commit.
- Keine npm-Abhängigkeiten, kein JavaScript auf der Seite, keine Anfragen an fremde Server beim Laden.
- Texte wörtlich aus dem Abschnitt "Aufbau und Texte" der Spec. Seitentext auf Englisch, ohne Gedankenstriche und Emojis.
- Farben hell: `#f2f1ee`, `#101014`, Akzent `#2d81ff`, Akzentschrift `#1659c4`. Dunkel: `#121316`, `#f2f1ee`, Akzentschrift `#74aaff`.
- Ausgenommene Repos: `.github`, `discussions`, `hardcodevibes.github.io`.
- Actions per Commit-SHA fixiert:
  - `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`
  - `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0`
  - `actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d # v6.0.0`
  - `actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1`
  - `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1`

## Review Focus

1. Beschreibung enthält `$&` oder `$1`: erscheint unverändert, weil `String.replace` solche Zeichen sonst ersetzt (Task 2).
2. GitHub liefert eine leere Liste: Build bricht ab, statt eine Seite ohne Projekte zu veröffentlichen (Task 1).
3. Original eines Forks ist gelöscht (`parent` fehlt): Projekt bleibt in der Liste und zeigt nur "Fork" (Task 1 und 2).
4. Ausgenommenes Repo ist anders geschrieben, etwa `HardCodeVibes.github.io`: bleibt trotzdem draußen (Task 1).
5. Sehr langer Name oder Text ohne Leerzeichen: bricht um, die Seite scrollt auf dem Handy nicht seitlich (Task 2).

---

### Task 1: Projekte von GitHub holen

**Files:**
- Create: `package.json`, `.gitignore`, `scripts/projects.mjs`
- Test: `test/projects.test.mjs`

**Interfaces:**
- Produces: `fetchProjects({ org, exclude, token, fetch, warn }): Promise<Project[]>`
- `Project = { name: string, url: string, description: string, fork: boolean, forkOf: string | null, archived: boolean }`
- `token` ist optional, `fetch` ist standardmäßig `globalThis.fetch`, `warn` ist `console.warn`.

- [ ] **Step 1: Grundgerüst anlegen**

`package.json`: `"private": true`, `"type": "module"`, `"engines": { "node": ">=24" }`, Skripte `"test": "node --test"` und `"build": "node scripts/build.mjs"`. `.gitignore`: `dist/`.

- [ ] **Step 2: Fehlschlagende Tests schreiben**

Ein Fake-`fetch` ordnet URLs vorbereiteten Antworten zu und merkt sich die Aufrufe. `repo(name, extra)` liefert ein Repo-Objekt der API.

```javascript
test('leaves out excluded repos, ignoring case, and sorts by name', ...)
// Eingabe: zeta, .github, Alpha, discussions, HardCodeVibes.github.io
assert.deepEqual(names, ['Alpha', 'zeta']);

test('reads every result page', ...)
// Seite 1: 100 Repos, Seite 2: 1 Repo
assert.equal(projects.length, 101);

test('adds the original name to forks', ...)
assert.equal(projects[0].forkOf, 'exceljs/exceljs');

test('keeps a fork whose original is gone', ...)
assert.equal(projects[0].fork, true);
assert.equal(projects[0].forkOf, null);

test('keeps a project without description and warns', ...)
assert.equal(projects[0].description, '');
assert.match(warnings[0], /no-text/);

test('fails on an API error', ...)
await assert.rejects(run(), /403/);

test('fails when no project is left', ...)
await assert.rejects(run(), /No projects/);

test('sends the token only when there is one', ...)
assert.equal(calls[0].headers.authorization, 'Bearer abc');
assert.equal('authorization' in callsWithoutToken[0].headers, false);
```

- [ ] **Step 3: Tests laufen lassen**

Run: `npm test`
Expected: FAIL, `scripts/projects.mjs` fehlt

- [ ] **Step 4: `fetchProjects` schreiben**

Liste: `https://api.github.com/orgs/{org}/repos?type=public&per_page=100&page={n}`, weiter bis eine Seite weniger als 100 Einträge hat. Fork-Original: `https://api.github.com/repos/{full_name}`, Feld `parent.full_name`. Header `accept: application/vnd.github+json` und `user-agent: hardcodevibes-site`. Jede Anfrage bekommt `AbortSignal.timeout(30_000)`. Fehler nennen Status und URL.

- [ ] **Step 5: Tests laufen lassen**

Run: `npm test`
Expected: PASS

### Task 2: Seite bauen

**Files:**
- Create: `scripts/render.mjs`, `scripts/build.mjs`, `site/template.html`, `site/styles.css`, `site/fonts/`
- Test: `test/render.test.mjs`

**Interfaces:**
- Consumes: `fetchProjects` und `Project` aus Task 1
- Produces: `escapeHtml(text: string): string`, `renderProjects(projects: Project[]): string`, `renderPage(template: string, projects: Project[]): string`
- `npm run build` schreibt `dist/index.html`, `dist/styles.css` und `dist/fonts/`

- [ ] **Step 1: Fehlschlagende Tests schreiben**

```javascript
test('escapes text from GitHub', ...)
// description: '<img src=x onerror="a">&'
assert.ok(html.includes('&lt;img src=x onerror=&quot;a&quot;&gt;&amp;'));
assert.ok(!html.includes('<img'));

test('keeps dollar signs in descriptions', ...)
// description: 'costs $& and $1'
assert.ok(page.includes('costs $&amp; and $1'));

test('labels forks and archived projects', ...)
assert.ok(html.includes('Fork of exceljs/exceljs'));
assert.ok(html.includes('Archived'));

test('labels a fork without original as Fork', ...)
assert.ok(html.includes('>Fork<'));

test('leaves out the text element when there is no description', ...)
assert.ok(!html.includes('project-text'));

test('fails when the template has no placeholder', ...)
assert.throws(() => renderPage('<html></html>', projects), /<!-- projects -->/);

test('the real template has the agreed copy and loads nothing from other servers', ...)
// site/template.html und site/styles.css einlesen
assert.ok(template.includes('Software written with AI agents.'));
assert.ok(template.includes('Know a project that needs a fix? Tell us.'));
assert.doesNotMatch(template, /<script|[–—]/);
assert.doesNotMatch(template, /(?:src|<link[^>]*href)="https?:/);
assert.doesNotMatch(css, /https?:/);
```

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test`
Expected: FAIL, `scripts/render.mjs` fehlt

- [ ] **Step 3: `render.mjs` schreiben**

Der Platzhalter ist `<!-- projects -->`. Eine Zeile ist `<li class="project">` mit Link auf das Repo, Labels (`project-label`) und Text (`project-text`). Beim Ersetzen eine Funktion übergeben: `template.replace(marker, () => html)`.

- [ ] **Step 4: Schriften holen**

Aus den npm-Paketen `@fontsource-variable/archivo`, `@fontsource-variable/inter` und `@fontsource-variable/geist-mono`, jeweils Version `6.0.0`: `files/<name>-latin-wght-normal.woff2` und `LICENSE`. Ablage als `site/fonts/<name>.woff2` und `site/fonts/<name>-LICENSE.txt`. Lizenz ist OFL-1.1.

- [ ] **Step 5: Vorlage und CSS schreiben**

`template.html`: `lang="en"`, Titel `HardCodeVibes`, Meta-Beschreibung aus dem Einstiegstext, Skip-Link, `header`, `main`, `footer`, Sprungziele `#what-we-do`, `#projects`, `#talk`. Links: `https://github.com/HardCodeVibes` und `https://github.com/HardCodeVibes/discussions/discussions`. Überschriften: "What we do", "Projects", "Talk to us".

`styles.css`: Farben als Variablen, dunkel über `prefers-color-scheme`, Inhalt höchstens 1280px breit mit dünnen Linien links und rechts, Buttons ohne Rundung in Geist Mono und Großbuchstaben, sichtbarer Fokusrahmen, `overflow-wrap: anywhere` in Projektzeilen, `font-display: swap`. Kleine Schrift nie schwächer als 60 Prozent Deckkraft.

- [ ] **Step 6: `build.mjs` schreiben**

Org `HardCodeVibes`, Ausnahmen aus den Global Constraints, Token aus `GITHUB_TOKEN`. Erst Projekte holen und rendern, dann `dist/` neu anlegen. Bei Fehlern Exit-Code 1.

- [ ] **Step 7: Testen und bauen**

Run: `npm test && npm run build && grep -c 'class="project"' dist/index.html`
Expected: PASS, danach `1` (heute gibt es nur exceljs)

- [ ] **Step 8: Ansehen**

Screenshots bei 1400px und 375px Breite, hell und dunkel, dazu einmal mit einem 200 Zeichen langen Projektnamen. Erwartet: kein seitliches Scrollen, alles lesbar. Ohne verfügbaren Browser prüft der Nutzer die Seite selbst, und das wird im Ergebnis so gesagt.

### Task 3: Workflow und README

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md`

**Interfaces:**
- Consumes: `npm test` und `npm run build`, Ergebnis in `dist/`

- [ ] **Step 1: Workflow schreiben**

- Auslöser: `push` auf `main`, `schedule` mit `cron: '17 4 * * *'`, `workflow_dispatch`
- `concurrency` mit Gruppe `pages` und `cancel-in-progress: false`
- Job `build` (10 Minuten Limit): `permissions` sind `contents: read` und `pages: read`. Schritte: checkout mit `persist-credentials: false`, setup-node mit Node 24 und `package-manager-cache: false`, `npm test`, `npm run build` mit `GITHUB_TOKEN: ${{ github.token }}`, configure-pages, upload-pages-artifact mit `path: dist`
- Job `deploy` (10 Minuten Limit): `needs: build`, `permissions` sind `pages: write` und `id-token: write`, Environment `github-pages` mit `url: ${{ steps.deployment.outputs.page_url }}`, deploy-pages mit `id: deployment`

- [ ] **Step 2: README schreiben**

Kurz und auf Englisch: wofür das Repo da ist, dass die Liste aus den Repo-Beschreibungen kommt, `npm test`, `npm run build`, wo die Ausnahmen stehen, und dass GitHub den Zeitplan nach 60 Tagen ohne Aktivität abschaltet.

- [ ] **Step 3: Prüfen**

Run: `grep -nE 'uses: ' .github/workflows/pages.yml`
Expected: fünf Zeilen, jede mit 40-stelligem SHA und Versionskommentar aus den Global Constraints. Die YAML-Datei lässt sich mit einem YAML-Parser fehlerfrei lesen.

Der erste echte Lauf ist erst nach dem Push des Nutzers möglich.

### Task 4: Org-Profil

**Files:**
- Create: `/workspace/.github/profile/README.md`

- [ ] **Step 1: Profil schreiben**

```markdown
# HardCodeVibes

Software written with AI agents.

We build new tools and fix old ones. The code is written with Claude Code, Codex, OpenCode, pi and others.

[See all projects](https://hardcodevibes.github.io)
```

- [ ] **Step 2: Übergabe**

Dem Nutzer die Git-Befehle für beide Repos nennen und an die Punkte aus "Macht der Nutzer selbst" in der Spec erinnern.
