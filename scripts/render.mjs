import { lookOf } from './look.mjs';

const MARKER = '<!-- projects -->';
const COUNT_MARKER = '<!-- count -->';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

function renderProject(project) {
  const { title, color, angle, rings, svg } = lookOf(project.name);
  const labels = [];
  if (project.fork) labels.push(project.forkOf ? `Fork of ${project.forkOf}` : 'Fork');

  return [
    `<li class="project${project.archived ? ' project-archived' : ''}" style="--color:${color};--angle:${angle}deg;--x:${rings.x}%;--y:${rings.y}%;--gap:${rings.gap}rem">`,
    '  <div class="project-cover" aria-hidden="true"></div>',
    `  <div class="tile">${svg}</div>`,
    `  <h3 class="project-name"><a href="${escapeHtml(project.url)}">${escapeHtml(title)}<span class="hidden">, View on GitHub</span></a></h3>`,
    ...(project.description
      ? [`  <p class="project-text">${escapeHtml(project.description)}</p>`]
      : []),
    ...(labels.length > 0 || project.archived
      ? [
          '  <div class="project-labels">',
          ...(project.archived ? ['    <p class="project-label project-label-archived">Archived</p>'] : []),
          ...labels.map((label) => `    <p class="project-label">${escapeHtml(label)}</p>`),
          '  </div>',
        ]
      : []),
    ...(project.marketplace
      ? [`  <p class="project-store"><a class="external" href="${escapeHtml(project.marketplace)}">VS Code Marketplace</a></p>`]
      : []),
    '  <p class="project-more" aria-hidden="true">View on GitHub</p>',
    '</li>',
  ].join('\n');
}

/** @param {import('./projects.mjs').Project[]} projects */
export function renderProjects(projects) {
  return projects.map(renderProject).join('\n');
}

/**
 * @param {string} template
 * @param {import('./projects.mjs').Project[]} projects
 */
export function renderPage(template, projects) {
  if (!template.includes(MARKER)) {
    throw new Error(`The template has no ${MARKER} placeholder`);
  }
  // A function, because replace() would treat "$&" in a description as a pattern.
  return template
    .replace(COUNT_MARKER, () =>
      projects.length > 3 ? ` <span class="number">(${projects.length})</span>` : '',
    )
    .replace(MARKER, () => renderProjects(projects));
}
