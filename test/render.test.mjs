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
  assert.equal(html.match(/class="project-labels"/g)?.length, 1);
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

test('fails when the template has no placeholder', () => {
  assert.throws(() => renderPage('<html></html>', [project()]), /<!-- projects -->/);
});

test('the real template has the agreed copy and loads nothing from other servers', async () => {
  const template = await readFile(new URL('../site/template.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../site/styles.css', import.meta.url), 'utf8');
  assert.ok(template.includes('Software written with AI agents.'));
  assert.ok(template.includes('Know a project that needs a fix? Tell us.'));
  // Safari drops the list role from lists without bullets.
  assert.match(template, /<ul class="projects" role="list">/);
  assert.doesNotMatch(template, /<script|[–—]/);
  assert.doesNotMatch(template, /(?:src|<link[^>]*href)="https?:/);
  assert.doesNotMatch(css, /https?:/);
});
