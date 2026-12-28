// Gives every project its own color and icon, based only on its name.
// New projects need no manual work, and a project never changes its look.

const COLORS = [
  '#2d81ff',
  '#f2674a',
  '#9b72ff',
  '#f5a623',
  '#00d68f',
  '#f0569a',
  '#1fb0cc',
  '#8cc21f',
];

// Hand-drawn icons for projects that have one. All others get a pattern.
// The title is the product name, if it is not the name of the repository.
const ICONS = {
  exceljs: {
    color: '#1fae62',
    svg: '<path fill="#f2f1ee" d="M12 9h30l10 10v36H12z"/><path fill="none" stroke="#101014" stroke-width="3" d="M12 9h30l10 10v36H12zM42 9v10h10M19 28h26v20H19zM19 35h26M19 41.5h26M28 28v20M37 28v20"/><path fill="#101014" d="M28 35h9v6.5h-9z"/>',
  },
  'vscode-aitoolbelt': {
    title: 'AI ToolBelt',
    color: '#2d81ff',
    svg: '<path fill="#f2f1ee" stroke="#101014" stroke-width="3" stroke-linejoin="round" d="M18 8h8v12h-8zM38 31V21a7.5 7.5 0 0 1-3-12v6h10V9a7.5 7.5 0 0 1-3 12v10z"/><path fill="none" stroke="#101014" stroke-width="3" d="M22 20v11"/><path fill="#101014" d="M4 29h56v9H4z"/><path fill="#f2f1ee" stroke="#101014" stroke-width="3" stroke-linejoin="round" d="M13 31h38v19a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5z"/><path fill="none" stroke="#101014" stroke-width="3" d="m28 37-6 6 6 6M36 37l6 6-6 6"/>',
  },
  'es-builder': {
    title: 'EmuStation Builder',
    color: '#e5484d',
    svg: '<path fill="#f2f1ee" stroke="#101014" stroke-width="3" stroke-linejoin="round" d="M13 7h26l12 12v38H13z"/><path fill="#101014" d="M19 13h4v7h-4zM26 13h4v7h-4zM33 13h4v7h-4zM18 28h28v21H18z"/><path fill="#f2f1ee" d="M24 33h4v3.5h3.5v4H28V44h-4v-3.5h-3.5v-4H24z"/><circle cx="36" cy="41.5" r="3" fill="#e5484d"/><circle cx="41" cy="35" r="3" fill="#e5484d"/>',
  },
};

// FNV-1a with a final mix, so that similar names look different.
function hash(text) {
  let value = 0x811c9dc5;
  for (const char of text) {
    value = Math.imul(value ^ char.codePointAt(0), 0x01000193);
  }
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 12), 0x297a2d39);
  return (value ^ (value >>> 15)) >>> 0;
}

// A mirrored 5x5 pattern: 15 bits decide the left half and the middle column.
function pattern(seed) {
  let path = '';
  for (let bit = 0; bit < 15; bit += 1) {
    if (!((seed >>> bit) & 1)) continue;
    const column = bit % 3;
    const y = 12 + Math.floor(bit / 3) * 8;
    for (const x of new Set([12 + column * 8, 44 - column * 8])) {
      path += `M${x} ${y}h8v8h-8z`;
    }
  }
  return `<path fill="#101014" d="${path || 'M20 20h24v24h-24z'}"/>`;
}

// Mixes a color with white, so that the same base color comes in three shades.
function lighten(hex, share) {
  const parts = hex.match(/[0-9a-f]{2}/g).map((part) => parseInt(part, 16));
  return `#${parts
    .map((part) => Math.round(part + (255 - part) * share).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** @returns {{ title: string, color: string, angle: number, rings: { x: number, y: number, gap: number }, svg: string }} */
export function lookOf(name) {
  const seed = hash(name.toLowerCase());
  const own = Object.hasOwn(ICONS, name) ? ICONS[name] : null;
  return {
    title: own?.title ?? name,
    color: own?.color ?? lighten(COLORS[seed % COLORS.length], ((seed >>> 20) % 3) * 0.16),
    angle: (seed >>> 8) % 180,
    // Center (in percent) and distance (in rem) of the rings on the cover
    rings: { x: (seed >>> 4) % 101, y: seed & 1 ? 120 : -20, gap: 1 + ((seed >>> 12) % 5) / 4 },
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">${own?.svg ?? pattern(seed >>> 16)}</svg>`,
  };
}
