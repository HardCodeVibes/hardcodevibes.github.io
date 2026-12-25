import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fetchProjects } from '../scripts/projects.mjs';

const EXCLUDE = ['.github', 'discussions', 'hardcodevibes.github.io'];

function repo(name, extra = {}) {
  return {
    name,
    full_name: `HardCodeVibes/${name}`,
    html_url: `https://github.com/HardCodeVibes/${name}`,
    description: `About ${name}`,
    fork: false,
    archived: false,
    ...extra,
  };
}

const listUrl = (page) =>
  `https://api.github.com/orgs/HardCodeVibes/repos?type=public&per_page=100&page=${page}`;

function setup(responses, options = {}) {
  const calls = [];
  const warnings = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), headers: init.headers });
    const { status = 200, body } = responses[url] ?? { status: 404, body: {} };
    return new Response(JSON.stringify(body), { status });
  };
  const run = () =>
    fetchProjects({
      org: 'HardCodeVibes',
      exclude: EXCLUDE,
      fetch,
      warn: (message) => warnings.push(message),
      ...options,
    });
  return { run, calls, warnings };
}

test('leaves out excluded repos, ignoring case, and sorts by name', async () => {
  const names = ['zeta', '.github', 'Alpha', 'discussions', 'HardCodeVibes.github.io'];
  const { run } = setup({ [listUrl(1)]: { body: names.map((name) => repo(name)) } });
  assert.deepEqual((await run()).map((project) => project.name), ['Alpha', 'zeta']);
});

test('reads every result page', async () => {
  const first = Array.from({ length: 100 }, (_, index) => repo(`project-${index}`));
  const { run } = setup({
    [listUrl(1)]: { body: first },
    [listUrl(2)]: { body: [repo('last-one')] },
  });
  assert.equal((await run()).length, 101);
});

test('adds the original name to forks', async () => {
  const { run } = setup({
    [listUrl(1)]: { body: [repo('exceljs', { fork: true })] },
    'https://api.github.com/repos/HardCodeVibes/exceljs': {
      body: repo('exceljs', { fork: true, parent: { full_name: 'exceljs/exceljs' } }),
    },
  });
  assert.deepEqual(await run(), [
    {
      name: 'exceljs',
      url: 'https://github.com/HardCodeVibes/exceljs',
      description: 'About exceljs',
      fork: true,
      forkOf: 'exceljs/exceljs',
      archived: false,
      marketplace: null,
      page: null,
    },
  ]);
});

test('keeps the homepage only when it is the VS Code Marketplace', async () => {
  const store = 'https://marketplace.visualstudio.com/items?itemName=mkloubert.vscode-aitoolbelt';
  const homepages = [
    store,
    'https://github.com/exceljs/exceljs',
    'http://marketplace.visualstudio.com/items?itemName=a.b',
    'https://marketplace.visualstudio.com.example.org/',
    'not an address',
    '',
    null,
  ];
  const { run } = setup({
    [listUrl(1)]: { body: homepages.map((homepage, index) => repo(`p${index}`, { homepage })) },
  });
  assert.deepEqual(
    (await run()).map((project) => project.marketplace),
    [store, null, null, null, null, null, null],
  );
});

test('knows the page of a project with GitHub Pages', async () => {
  const { run } = setup({
    [listUrl(1)]: { body: [repo('My-Tool', { has_pages: true }), repo('other', { has_pages: false })] },
  });
  assert.deepEqual(
    (await run()).map((project) => project.page),
    ['https://hardcodevibes.github.io/My-Tool/', null],
  );
});

test('keeps a fork whose original is gone', async () => {
  const { run } = setup({
    [listUrl(1)]: { body: [repo('orphan', { fork: true })] },
    'https://api.github.com/repos/HardCodeVibes/orphan': { body: repo('orphan', { fork: true }) },
  });
  const projects = await run();
  assert.equal(projects[0].fork, true);
  assert.equal(projects[0].forkOf, null);
});

test('keeps a project without description and warns', async () => {
  const { run, warnings } = setup({
    [listUrl(1)]: { body: [repo('no-text', { description: null })] },
  });
  assert.equal((await run())[0].description, '');
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /no-text/);
});

test('fails on an API error', async () => {
  const { run } = setup({ [listUrl(1)]: { status: 403, body: { message: 'rate limit' } } });
  await assert.rejects(run(), /403/);
});

test('fails when no project is left', async () => {
  const { run } = setup({ [listUrl(1)]: { body: [repo('.github')] } });
  await assert.rejects(run(), /No projects/);
});

test('sends the token only when there is one', async () => {
  const responses = { [listUrl(1)]: { body: [repo('one')] } };
  const withToken = setup(responses, { token: 'abc' });
  await withToken.run();
  assert.equal(withToken.calls[0].headers.authorization, 'Bearer abc');

  const withoutToken = setup(responses);
  await withoutToken.run();
  assert.equal('authorization' in withoutToken.calls[0].headers, false);
});
