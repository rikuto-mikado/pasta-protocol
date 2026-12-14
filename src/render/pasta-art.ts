/**
 * Self-authored, minimal 1px monochrome line drawings of pasta shapes.
 * Pure geometry (no external artwork); every stroke is non-scaling so it prints as a true hairline.
 * All shapes share a 120 × 60 viewBox.
 */

export type ShapeId =
  | 'strands'
  | 'bucatini'
  | 'nest'
  | 'pappardelle'
  | 'penne'
  | 'rigatoni'
  | 'ziti'
  | 'mezze-maniche'
  | 'paccheri'
  | 'calamarata'
  | 'ditalini'
  | 'orecchiette'
  | 'trofie'
  | 'fusilli'
  | 'busiate'
  | 'mista';

const n = (v: number) => (Math.abs(v) < 1e-9 ? '0' : v.toFixed(2).replace(/\.?0+$/, ''));
const g = (x: number, y: number, rot: number, body: string, extra = '') =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})${extra}">${body}</g>`;
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' L')}`;

/** Horizontal tube seen slightly from the front: origin = centre of the open front end. */
function tube(len: number, r: number, ridges = 0): string {
  const ex = r * 0.38;
  const body = `<path class="occ" d="M0,${n(-r)} L${n(len)},${n(-r)} A${n(ex)},${n(r)} 0 0 1 ${n(len)},${n(r)} L0,${n(r)} Z"/>`;
  let lines = '';
  for (let k = 1; k <= ridges; k++) {
    const y = -r + (2 * r * k) / (ridges + 1);
    const dx = ex * Math.sqrt(1 - (y / r) ** 2);
    lines += `<path d="M${n(dx)},${n(y)} L${n(len + dx)},${n(y)}"/>`;
  }
  const front = `<ellipse class="occ" cx="0" cy="0" rx="${n(ex)}" ry="${n(r)}"/>`;
  const hole = `<ellipse cx="${n(ex * 0.08)}" cy="0" rx="${n(ex * 0.55)}" ry="${n(r * 0.58)}"/>`;
  return body + lines + front + hole;
}

/** Thin, wavy strand pair helper for twisted shapes. */
function twist(len: number, amp: (t: number) => number, turns: number, phases: number[]): string {
  return phases
    .map((ph) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        pts.push([t * len, amp(t) * Math.cos(ph + t * turns * 2 * Math.PI)]);
      }
      return `<path d="${poly(pts)}"/>`;
    })
    .join('');
}

const shapes: Record<ShapeId, () => string> = {
  strands: () => {
    let s = '';
    for (let i = -3; i <= 3; i++) s += `<path d="M6,${n(45 + i * 2.2)} L114,${n(17 + i * 3.4)}"/>`;
    return s;
  },

  bucatini: () => {
    let s = '';
    for (let i = -2; i <= 2; i++) {
      const y0 = 44 + i * 3.2;
      const y1 = 16 + i * 4.6;
      const a = Math.atan2(y1 - y0, 108);
      const ox = Math.sin(a) * 1.4;
      const oy = Math.cos(a) * 1.4;
      s += `<path class="occ" d="M${n(6 + ox)},${n(y0 - oy)} L${n(114 + ox)},${n(y1 - oy)} L${n(114 - ox)},${n(y1 + oy)} L${n(6 - ox)},${n(y0 + oy)} Z"/>`;
      s += `<ellipse cx="6" cy="${n(y0)}" rx="0.55" ry="0.9"/>`;
    }
    return s;
  },

  nest: () => {
    const ribbon = (rx: number, ry: number, rot: number) =>
      g(60, 30, rot, `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}"/><ellipse cx="0" cy="0" rx="${rx - 2.6}" ry="${ry - 2.6}"/>`);
    return ribbon(40, 19, -7) + ribbon(33, 15, 11) + ribbon(25, 11, -18);
  },

  pappardelle: () =>
    [9, 25, 41]
      .map((y) => {
        const d = (yy: number) => `M8,${n(yy)} C30,${n(yy - 6)} 48,${n(yy + 6)} 70,${n(yy)} S102,${n(yy - 6)} 112,${n(yy)}`;
        return `<path d="${d(y)}"/><path d="${d(y + 8)}"/><path d="M8,${n(y)} L8,${n(y + 8)}"/><path d="M112,${n(y)} L112,${n(y + 8)}"/>`;
      })
      .join(''),

  penne: () => g(24, 25, -14, tube(44, 6.5, 4), ' skewX(-38)') + g(58, 41, -14, tube(44, 6.5, 4), ' skewX(-38)'),

  rigatoni: () => g(22, 22, -10, tube(36, 9, 6)) + g(62, 39, -10, tube(36, 9, 6)),

  ziti: () => g(12, 22, -7, tube(84, 5)) + g(26, 41, -7, tube(84, 5)),

  'mezze-maniche': () => g(16, 32, -6, tube(20, 9, 5)) + g(50, 20, 4, tube(20, 9, 5)) + g(80, 40, -12, tube(20, 9, 5)),

  paccheri: () => g(18, 28, -8, tube(30, 12.5)) + g(66, 34, 7, tube(30, 12.5)),

  calamarata: () => {
    const ring = `<path class="occ" d="M-14,0 L-14,4.5 A14,7.5 0 0 0 14,4.5 L14,0 Z"/><ellipse class="occ" cx="0" cy="0" rx="14" ry="7.5"/><ellipse cx="0" cy="-0.6" rx="9.5" ry="4.4"/>`;
    return g(28, 27, -6, ring) + g(62, 37, 4, ring) + g(94, 25, -10, ring);
  },

  ditalini: () =>
    [
      [22, 26, -20],
      [44, 40, 15],
      [62, 22, -5],
      [82, 38, 25],
      [100, 24, -30],
    ]
      .map(([x, y, a]) => g(x!, y!, a!, tube(8, 6)))
      .join(''),

  orecchiette: () => {
    const ear = `<ellipse class="occ" cx="0" cy="0" rx="12" ry="8.5"/><ellipse cx="0.6" cy="-0.6" rx="7.6" ry="5.2"/><path d="M-4.5,2.2 Q0.6,5 5.4,1.8"/>`;
    return g(28, 31, -12, ear) + g(60, 23, 8, ear) + g(91, 36, -4, ear);
  },

  trofie: () =>
    [
      [14, 22, 12],
      [46, 40, -8],
      [64, 18, 18],
      [86, 38, -16],
    ]
      .map(([x, y, a]) => g(x!, y!, a!, twist(28, (t) => 4.4 * Math.sin(Math.PI * t), 1.7, [0, Math.PI])))
      .join(''),

  fusilli: () =>
    g(12, 22, -6, twist(54, (t) => 6.5 * Math.min(1, Math.sin(Math.PI * t) * 3), 3, [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3])) +
    g(52, 42, -6, twist(56, (t) => 6.5 * Math.min(1, Math.sin(Math.PI * t) * 3), 3, [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3])),

  busiate: () => {
    const pts: [number, number][] = [];
    const p = 2.25;
    const a = 7.5;
    for (let i = 0; i <= 480; i++) {
      const th = (i / 480) * 13 * Math.PI;
      pts.push([p * th - a * Math.sin(th), -a * 0.62 * Math.cos(th)]);
    }
    return g(12, 33, -8, `<path d="${poly(pts)}"/>`);
  },

  mista: () =>
    g(14, 20, -12, tube(26, 5, 3), ' skewX(-38)') +
    g(56, 22, 10, tube(14, 7.5, 4)) +
    g(88, 22, -20, tube(8, 6)) +
    g(34, 42, 6, tube(30, 4.5)) +
    g(78, 44, -8, `<ellipse class="occ" cx="0" cy="0" rx="9" ry="6.4"/><ellipse cx="0.5" cy="-0.5" rx="5.6" ry="3.8"/>`) +
    '<path d="M96,50 L114,40"/><path d="M98,53 L115,44"/>',
};

/** Map a recipe's `pasta` field (e.g. "Ziti / Rigatoni", "Tagliatelle (egg)") to a drawing. */
export function shapeFor(pasta: string): ShapeId | null {
  const key = pasta.split('/')[0]!.replace(/\(.*?\)/g, '').trim().toLowerCase();
  const table: Record<string, ShapeId> = {
    spaghetti: 'strands',
    linguine: 'strands',
    tonnarelli: 'strands',
    bigoli: 'strands',
    bucatini: 'bucatini',
    tagliatelle: 'nest',
    fettuccine: 'nest',
    pappardelle: 'pappardelle',
    penne: 'penne',
    'penne rigate': 'penne',
    rigatoni: 'rigatoni',
    ziti: 'ziti',
    'mezze maniche': 'mezze-maniche',
    paccheri: 'paccheri',
    calamarata: 'calamarata',
    ditalini: 'ditalini',
    orecchiette: 'orecchiette',
    trofie: 'trofie',
    fusilli: 'fusilli',
    busiate: 'busiate',
    'pasta mista': 'mista',
  };
  return table[key] ?? null;
}

export function pastaArt(pasta: string): string {
  const id = shapeFor(pasta);
  if (!id) return '';
  return `<svg class="pasta-art" viewBox="0 0 120 60" aria-hidden="true" focusable="false" data-shape="${id}">${shapes[id]()}</svg>`;
}

export const allShapes = Object.keys(shapes) as ShapeId[];
export const drawShape = (id: ShapeId) =>
  `<svg class="pasta-art" viewBox="0 0 120 60" aria-hidden="true" data-shape="${id}">${shapes[id]()}</svg>`;
