import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { fetchProjects } from './projects.mjs';
import { renderPage } from './render.mjs';

const ORG = 'HardCodeVibes';

// Repositories that are not projects. Everything else public gets listed.
const EXCLUDE = ['.github', 'awesome-vscode', 'discussions', 'hardcodevibes.github.io'];

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));

const template = await readFile(path('site/template.html'), 'utf8');
const projects = await fetchProjects({
  org: ORG,
  exclude: EXCLUDE,
  token: process.env.GITHUB_TOKEN,
});
const html = renderPage(template, projects);

await rm(path('dist'), { recursive: true, force: true });
await mkdir(path('dist'), { recursive: true });
await writeFile(path('dist/index.html'), html);
await cp(path('site/404.html'), path('dist/404.html'));
await cp(path('site/styles.css'), path('dist/styles.css'));
await cp(path('site/icon.svg'), path('dist/icon.svg'));
await cp(path('site/preview.png'), path('dist/preview.png'));
await cp(path('site/fonts'), path('dist/fonts'), { recursive: true });

console.log(`Built dist/ with ${projects.length} project(s)`);
