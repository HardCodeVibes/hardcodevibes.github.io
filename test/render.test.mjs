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
  ...extra,
});

test('links each project to its repository', () => {
  const html = renderProjects([project()]);
  assert.ok(html.includes('href="https://github.com/HardCodeVibes/exceljs"'));
  assert.ok(html.includes('Reads and writes Excel files.'));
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

test('shows the kind of a project from its GitHub topic', () => {
  const html = renderProjects([project({ topics: ['excel', 'old-project'] })]);
  assert.ok(html.includes('>Old project<'));
  assert.ok(!html.includes('>excel<'));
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

test('leaves out the text element when there is no description', () => {
  assert.ok(!renderProjects([project({ description: '' })]).includes('project-text'));
});

test('numbers the cards', () => {
  const html = renderProjects([project(), project({ name: 'other' })]);
  assert.ok(html.includes('>01<'));
  assert.ok(html.includes('>02<'));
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
  assert.ok(text.includes('Software written with AI agents.'));
  assert.ok(text.includes('Know a project that needs a fix? Tell us.'));
  // Safari drops the list role from lists without bullets.
  assert.match(template, /<ul class="projects" role="list">/);
  assert.doesNotMatch(template, /<script|[–—]/);
  assert.doesNotMatch(template, /(?:src|<link[^>]*href)="https?:/);
  assert.doesNotMatch(css, /https?:/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
