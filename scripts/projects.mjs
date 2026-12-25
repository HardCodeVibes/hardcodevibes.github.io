const API = 'https://api.github.com';
const PAGE_SIZE = 100;

/**
 * @typedef {object} Project
 * @property {string} name
 * @property {string} url
 * @property {string} description empty when the repository has none
 * @property {boolean} fork
 * @property {string | null} forkOf "owner/name" of the original, null if unknown
 * @property {boolean} archived
 * @property {string | null} marketplace page in the VS Code Marketplace, null if there is none
 * @property {string | null} page its own page on GitHub Pages, null if there is none
 */

// Other homepages stay out: the one of a fork can lead to the original project.
function marketplaceOf(homepage) {
  const url = URL.parse(homepage ?? '');
  return url?.protocol === 'https:' && url.host === 'marketplace.visualstudio.com' ? url.href : null;
}

/**
 * Reads all public repositories of an organization, sorted by name, archived ones last.
 * Throws on any API error, so that a broken list never gets published.
 *
 * @returns {Promise<Project[]>}
 */
export async function fetchProjects({
  org,
  exclude = [],
  token,
  fetch = globalThis.fetch,
  warn = console.warn,
}) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'hardcodevibes-site',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };

  const getJson = async (url) => {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status} for ${url}`);
    }
    return response.json();
  };

  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await getJson(
      `${API}/orgs/${org}/repos?type=public&per_page=${PAGE_SIZE}&page=${page}`,
    );
    repos.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  const excluded = new Set(exclude.map((name) => name.toLowerCase()));
  const listed = repos
    .filter((repo) => !excluded.has(repo.name.toLowerCase()))
    .sort(
      (a, b) =>
        Number(Boolean(a.archived)) - Number(Boolean(b.archived)) ||
        a.name.localeCompare(b.name, 'en'),
    );

  if (listed.length === 0) {
    throw new Error(`No projects found for ${org}`);
  }

  const projects = [];
  for (const repo of listed) {
    if (!repo.description) {
      warn(`${repo.name} has no description on GitHub`);
    }
    // The list does not say where a fork comes from, only the single repository does.
    const details = repo.fork ? await getJson(`${API}/repos/${repo.full_name}`) : null;
    projects.push({
      name: repo.name,
      url: repo.html_url,
      description: repo.description ?? '',
      fork: repo.fork,
      forkOf: details?.parent?.full_name ?? null,
      archived: repo.archived,
      marketplace: marketplaceOf(repo.homepage),
      page: repo.has_pages ? `https://${org.toLowerCase()}.github.io/${repo.name}/` : null,
    });
  }
  return projects;
}
