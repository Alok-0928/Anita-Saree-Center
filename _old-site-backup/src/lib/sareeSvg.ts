import type { Motif, SareeArt } from '../data/sarees';

/* Drawn sarees ported from the prototype. They stand in until real photos arrive. */

export type SareeView = 'folded' | 'pallu' | 'drape' | 'border';

const shapes: Record<Motif, (x: number, y: number, c: string) => string> = {
  butta: (x, y, c) => `<path d="M${x} ${y - 5}c3 2 3 6 0 8c-3-2-3-6 0-8Z" fill="${c}"/>`,
  dot: (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`,
  temple: (x, y, c) => `<path d="M${x - 5} ${y + 4}l5-8 5 8z" fill="${c}"/>`,
  peacock: (x, y, c) =>
    `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.2" fill="${c}"/>`,
  bandhani: (x, y) =>
    [[0, 0], [5, 3], [-4, 4]]
      .map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.6" fill="#fff" fill-opacity=".53"/>`)
      .join(''),
  floral: (x, y, c) =>
    `<g fill="${c}" opacity=".85">${[[0, -3], [3, 0], [0, 3], [-3, 0]]
      .map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.4"/>`)
      .join('')}</g>`,
  sequin: (x, y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`,
  patola: (x, y, c) => `<path d="M${x} ${y - 5}l5 5-5 5-5-5z" fill="none" stroke="${c}" stroke-width="1.3"/>`,
  kantha: (x, y, c) => `<path d="M${x - 6} ${y}h12" stroke="${c}" stroke-dasharray="2 2"/>`,
  check: () => '',
  stripe: () => '',
};

function pattern(id: string, { motif, border }: SareeArt) {
  if (motif === 'check')
    return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h16v16" fill="none" stroke="${border}" opacity=".55"/></pattern>`;
  if (motif === 'stripe')
    return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 0v22" stroke="${border}" stroke-width="3" opacity=".5"/></pattern>`;
  return `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse">${shapes[motif](13, 13, border)}</pattern>`;
}

function folded(id: string, { base, border }: SareeArt) {
  const cloth = 'M40 120 Q150 70 260 120 L262 320 Q150 300 38 320Z';
  return `<rect width="300" height="400" fill="#f4e9dc"/><ellipse cx="150" cy="352" rx="118" ry="12" fill="#000" fill-opacity=".13"/>
<path d="${cloth}" fill="${base}"/><path d="${cloth}" fill="url(#${id})"/>
<path d="M38 300 Q150 282 262 300 L262 332 Q150 314 38 332Z" fill="${border}"/><path d="M38 312 Q150 295 262 312" stroke="${base}" stroke-width="2" fill="none" opacity=".6"/>
<path d="M40 120 Q150 70 260 120 L256 150 Q150 104 44 150Z" fill="${border}" opacity=".95"/>
<path d="M150 92 L120 300 M150 92 L180 300 M150 92 L95 305 M150 92 L205 305" stroke="#000" stroke-opacity=".07" stroke-width="10"/>
<path d="M60 330 Q150 316 240 330 L240 344 Q150 330 60 344Z" fill="${base}"/><path d="M60 344 Q150 330 240 344 L240 352 Q150 338 60 352Z" fill="${border}"/>`;
}

function pallu(id: string, { base, border, motif }: SareeArt) {
  const edge = (x: number) =>
    `<rect x="${x}" width="26" height="400" fill="${border}"/><rect x="${x + 12}" width="2" height="400" fill="${base}" opacity=".5"/>`;
  const waves = [0, 1, 2, 3]
    .map((i) => `<path d="M40 ${250 + i * 36} Q150 ${228 + i * 36} 260 ${250 + i * 36}"/>`)
    .join('');
  const accent = shapes[motif === 'check' || motif === 'stripe' ? 'butta' : motif];
  const accents = [60, 110, 150, 190, 240].map((x, i) => accent(x, 330 + (i % 2) * 20, border)).join('');
  return `<rect width="300" height="400" fill="${base}"/><rect width="300" height="400" fill="url(#${id})"/><rect y="230" width="300" height="170" fill="${border}" opacity=".18"/>${edge(0)}${edge(274)}<g stroke="${border}" stroke-width="2" fill="none" opacity=".9">${waves}</g>${accents}`;
}

function drape(id: string, { base, border }: SareeArt) {
  const cloth = 'M92 44 L70 360 Q110 372 150 360 Q190 372 230 360 L208 44Z';
  return `<rect width="300" height="400" fill="#f4e9dc"/><path d="M90 40h120" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/><path d="M150 18v22" stroke="#8a6a3a" stroke-width="3"/>
<path d="${cloth}" fill="${base}"/><path d="${cloth}" fill="url(#${id})"/>
<path d="M70 340 Q110 352 150 340 Q190 352 230 340 L230 360 Q190 372 150 360 Q110 372 70 360Z" fill="${border}"/>
<path d="M120 44 L110 350 M180 44 L190 350" stroke="#000" stroke-opacity=".13" stroke-width="12"/><path d="M92 44 L74 330" stroke="${border}" stroke-width="10"/>`;
}

const views = { folded, pallu, drape, border: pallu };
let count = 0;

/** Pass a label when the drawing carries meaning; leave it out when nearby text already does. */
export function sareeSvg(art: SareeArt, view: SareeView, label?: string) {
  const id = `weave-${count++}`;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg viewBox="${view === 'border' ? '0 215 105 140' : '0 0 300 400'}" preserveAspectRatio="xMidYMid slice" ${a11y}><defs>${pattern(id, art)}</defs>${views[view](id, art)}</svg>`;
}
