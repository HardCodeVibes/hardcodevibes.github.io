const MARKER = '<!-- projects -->';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

function renderProject(project) {
  const labels = [];
  if (project.fork) labels.push(project.forkOf ? `Fork of ${project.forkOf}` : 'Fork');
  if (project.archived) labels.push('Archived');

  return [
    '<li class="project">',
    `  <h3 class="project-name"><a href="${escapeHtml(project.url)}">${escapeHtml(project.name)}</a></h3>`,
    ...(project.description
      ? [`  <p class="project-text">${escapeHtml(project.description)}</p>`]
      : []),
    ...(labels.length > 0
      ? [
          '  <div class="project-labels">',
          ...labels.map((label) => `    <p class="project-label">${escapeHtml(label)}</p>`),
          '  </div>',
        ]
      : []),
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
  return template.replace(MARKER, () => renderProjects(projects));
}
