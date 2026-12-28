import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { renderPage, renderProjects } from '../scripts/render.mjs';

const project = (extra = {}) => ({
  name: 'exceljs',
  url: 'https://github.com/HardCodeVibes/exceljs',
  description: 'Reads and writes Excel files.',
  fork: false,
  forkOf: null,
  archived: false,
  marketplace: null,
  page: null,
  ...extra,
});

test('links each project to its repository', () => {
  const html = renderProjects([project()]);
  assert.ok(html.includes('href="https://github.com/HardCodeVibes/exceljs"'));
  assert.ok(html.includes('Reads and writes Excel files.'));
});

test('names the card link like its visible button', () => {
  const link = renderProjects([project()]).match(/<h3[^>]*><a[^>]*>(.*?)<\/a>/)[1].replace(/<[^>]+>/g, '');
  assert.equal(link, 'exceljs, View on GitHub');
});

test('escapes text from GitHub', () => {
  const html = renderProjects([project({ description: '<img src=x onerror="a">&' })]);
  assert.ok(html.includes('&lt;img src=x onerror=&quot;a&quot;&gt;&amp;'));
  assert.ok(!html.includes('<img'));
});

test('keeps dollar signs in descriptions', () => {
  const page = renderPage('<ul><!-- projects --></ul>', [
    project({ description: 'costs $& and $1' }),
  ]);
  assert.ok(page.includes('costs $&amp; and $1'));
  assert.ok(!page.includes('<!-- projects -->'));
});

test('labels forks and archived projects', () => {
  const html = renderProjects([
    project({ fork: true, forkOf: 'exceljs/exceljs', archived: true }),
  ]);
  assert.ok(html.includes('Fork of exceljs/exceljs'));
  assert.ok(html.includes('Archived'));
});

test('marks archived projects', () => {
  assert.ok(renderProjects([project({ archived: true })]).includes('project-archived'));
  assert.ok(!renderProjects([project()]).includes('project-archived'));
});

test('shows the number of projects only for a longer list', () => {
  const page = (count) =>
    renderPage('<!-- count --><!-- projects -->', Array.from({ length: count }, () => project()));
  assert.ok(page(4).includes('(4)'));
  assert.ok(!page(1).includes('(1)'));
});

test('labels a fork without original as Fork', () => {
  assert.ok(renderProjects([project({ fork: true })]).includes('>Fork<'));
});

test('shows no label for a normal project', () => {
  assert.ok(!renderProjects([project()]).includes('project-label'));
});

test('links to the VS Code Marketplace only when there is an address', () => {
  const html = renderProjects([project({ marketplace: 'https://marketplace.visualstudio.com/items?a=1&b=2' })]);
  assert.ok(html.includes('href="https://marketplace.visualstudio.com/items?a=1&amp;b=2"'));
  assert.ok(html.includes('VS Code Marketplace'));
  assert.ok(!renderProjects([project()]).includes('Marketplace'));
});

test('opens the page of a project that has one', () => {
  const html = renderProjects([
    project({
      page: 'https://hardcodevibes.github.io/exceljs/',
      marketplace: 'https://marketplace.visualstudio.com/x',
    }),
  ]);
  assert.match(html, /<h3[^>]*><a href="https:\/\/hardcodevibes\.github\.io\/exceljs\/">/);
  assert.ok(html.includes(', Visit website</span>'));
  assert.ok(html.includes('aria-hidden="true">Visit website</p>'));
  assert.ok(html.includes('<a class="external" href="https://github.com/HardCodeVibes/exceljs">GitHub</a>'));
  assert.ok(html.includes('VS Code Marketplace'));
  assert.ok(!html.includes('View on GitHub'));
});

test('shows no second GitHub link without a page', () => {
  assert.ok(!renderProjects([project()]).includes('>GitHub</a>'));
});

test('shows the product name of a project that has one', () => {
  const html = renderProjects([project({ name: 'vscode-aitoolbelt' }), project()]);
  assert.ok(html.includes('>AI ToolBelt<span'));
  assert.ok(html.includes('>exceljs<span'));
});

test('leaves out the text element when there is no description', () => {
  assert.ok(!renderProjects([project({ description: '' })]).includes('project-text'));
});

test('keeps color and icon of a project when others are added', () => {
  const look = (html, name) => {
    const card = html.split('<li ').find((part) => part.includes(`>${name}<span`));
    return [card.match(/style="([^"]+)"/)[1], card.match(/<svg.*?<\/svg>/s)[0]];
  };
  const alone = renderProjects([project({ name: 'some-tool' })]);
  const later = renderProjects([project({ name: 'a-tool' }), project({ name: 'some-tool' })]);
  assert.deepEqual(look(alone, 'some-tool'), look(later, 'some-tool'));
  assert.notEqual(look(later, 'a-tool')[1], look(later, 'some-tool')[1]);
});

test('fails when the template has no placeholder', () => {
  assert.throws(() => renderPage('<html></html>', [project()]), /<!-- projects -->/);
});

test('the real template has the agreed copy and loads nothing from other servers', async () => {
  const template = await readFile(new URL('../site/template.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../site/styles.css', import.meta.url), 'utf8');
  const text = template.replace(/<[^>]+>/g, '');
  assert.ok(text.includes('We build new tools and fix old ones.'));
  assert.ok(text.includes('AI agents write our code. We take over packages that people still use but nobody maintains.'));
  assert.ok(text.includes('Know a project that needs a fix, or a tool that is missing? Tell us.'));
  assert.ok(text.includes('In exceljs, we fixed the high and critical findings of npm audit.'));
  assert.ok(text.includes('AI ToolBelt runs Claude Code, opencode and pi in Docker, inside VS Code.'));
  assert.ok(text.includes('EmuStation Builder makes a retro gaming image for the Raspberry Pi 4.'));
  assert.ok(text.includes('In forks, AI agents write our changes. In our own tools, they write the code.'));
  assert.ok(text.includes('Our first one is exceljs. We plan to maintain each fork for the long term.'));
  // Safari drops the list role from lists without bullets.
  assert.match(template, /<ul class="projects" role="list">/);
  assert.doesNotMatch(template, /<script|[–—]/);
  assert.doesNotMatch(template, /(?:src|<link[^>]*href)="https?:/);
  assert.doesNotMatch(css, /https?:/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('shows es-builder with its product name, icon and color', () => {
  const html = renderProjects([
    project({ name: 'es-builder', page: 'https://hardcodevibes.github.io/es-builder/' }),
  ]);
  assert.ok(html.includes('>EmuStation Builder<span'));
  assert.ok(html.includes('--color:#e5484d'));
  assert.ok(html.includes('href="https://hardcodevibes.github.io/es-builder/"'));
});
