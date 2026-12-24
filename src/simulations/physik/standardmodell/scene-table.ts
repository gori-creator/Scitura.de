/** Ansicht „Teilchentafel“: alle Elementarteilchen mit Antiteilchen und Steckbrief. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, say, table, text, title, type Message, type Tv, type View } from './common';
import { classColor } from './draw';
import { page, tail, type Shot } from './layout';
import { charge3Text, massText, particle, PARTICLES, type Particle } from './model';
import type { ImageKey } from './tiles';

export type Show = 'm' | 'q' | 'f';
export interface TableState {
  id: string;
  anti: boolean;
  show: Show;
}

/** Platz in der Tafel: [Spalte, Zeile]. */
export const GRID: Record<string, readonly [number, number]> = {
  u: [0, 0], c: [1, 0], t: [2, 0],
  d: [0, 1], s: [1, 1], b: [2, 1],
  e: [0, 2], mu: [1, 2], tau: [2, 2],
  ve: [0, 3], vmu: [1, 3], vtau: [2, 3],
  g: [3, 0], gamma: [3, 1], Z: [3, 2], W: [3, 3],
  H: [4, 0],
};

const PHOTO_OF: Record<string, readonly [ImageKey, string, string][]> = {
  u: [['wasser', 'Wasser: voller u- und d-Quarks', 'water: full of u and d quarks'], ['tunnel', 'Beschleunigertunnel', 'accelerator tunnel']],
  d: [['wasser', 'Wasser: voller u- und d-Quarks', 'water: full of u and d quarks'], ['uranerz', 'Atomkerne: u und d', 'nuclei: u and d']],
  c: [['tunnel', 'Beschleunigertunnel', 'accelerator tunnel'], ['detektor', 'Teilchendetektor', 'particle detector']],
  s: [['atmosphaere', 'Höhenstrahlung', 'cosmic rays'], ['nebelkammer', 'Nebelkammer', 'cloud chamber']],
  t: [['detektor', 'Teilchendetektor', 'particle detector'], ['tunnel', 'Beschleunigertunnel', 'accelerator tunnel']],
  b: [['silizium', 'Spurdetektor aus Silicium', 'silicon tracker'], ['detektor', 'Teilchendetektor', 'particle detector']],
  e: [['oszilloskop', 'Elektronik: Elektronen', 'electronics: electrons'], ['fadenstrahl', 'Elektronenstrahl', 'electron beam']],
  mu: [['berg', 'auf dem Berg mehr Myonen', 'more muons on a mountain'], ['flugzeug', 'noch mehr im Flugzeug', 'even more in a plane']],
  tau: [['detektor', 'Teilchendetektor', 'particle detector'], ['silizium', 'Spurdetektor aus Silicium', 'silicon tracker']],
  ve: [['sonne', 'Sonne: Neutrinoquelle', 'the Sun emits neutrinos'], ['reaktor', 'Reaktor: Antineutrinos', 'reactor: antineutrinos'], ['neutrinotank', 'Neutrinodetektor', 'neutrino detector']],
  vmu: [['neutrinotank', 'Neutrinodetektor', 'neutrino detector'], ['atmosphaere', 'aus der Höhenstrahlung', 'from cosmic rays']],
  vtau: [['neutrinotank', 'Neutrinodetektor', 'neutrino detector'], ['tunnel', 'Beschleuniger', 'accelerator']],
  g: [['tunnel', 'Beschleunigertunnel', 'accelerator tunnel'], ['lupe', 'nur indirekt sichtbar', 'only seen indirectly']],
  gamma: [['gluehlampe', 'Licht besteht aus Photonen', 'light consists of photons'], ['laser', 'Laser: viele gleiche Photonen', 'laser: many identical photons']],
  Z: [['tunnel', 'Beschleunigertunnel', 'accelerator tunnel'], ['dipol', 'Dipolmagnet', 'dipole magnet']],
  W: [['banane', 'Kalium-40 in der Banane: Zerfall über W', 'potassium-40 in bananas decays via W'], ['sonne', 'Fusion in der Sonne', 'fusion in the Sun']],
  H: [['detektor', 'so ein Detektor fand es', 'found with a detector like this'], ['kristall', 'Kristall fürs Photonensignal', 'crystal for the photon signal']],
};

export function tableShots(v: Pick<View, 'lang'>, id: string): Shot[] {
  const own = (PHOTO_OF[id] ?? PHOTO_OF.e!).map(([key, de, en]) => ({ key, caption: say(v, de, en) }));
  const extra: Shot[] = [
    { key: 'goldfolie', caption: say(v, 'Streuversuch: Atomkern', 'scattering finds the nucleus') },
    { key: 'blasenkammer', caption: say(v, 'Spuren neuer Teilchen', 'tracks of new particles') },
    { key: 'waage', caption: say(v, 'Masse vergleichen', 'compare masses') },
  ];
  const seen = new Set<ImageKey>();
  return [...own, ...extra].filter((s) => !seen.has(s.key) && !!seen.add(s.key));
}

export const symbolOf = (p: Particle, anti: boolean): string => (anti ? p.asym : p.sym);
export const chargeOf = (p: Particle, anti: boolean): number => (anti ? -p.q3 || 0 : p.q3);
export const nameOf = (v: Pick<Tv, 'lang'>, p: Particle, anti: boolean): string => (anti && !p.self ? (p.id === 'W' ? say(v, 'W⁻-Boson', 'W⁻ boson') : p.id === 'e' ? say(v, 'Positron', 'positron') : `Anti-${p.name[v.lang]}`) : p.name[v.lang]);

const FORCE_WORD: Record<string, [string, string]> = { st: ['stark', 'strong'], em: ['elektromagn.', 'electromagn.'], sw: ['schwach', 'weak'] };
export const forceWords = (v: Pick<Tv, 'lang'>, p: Particle): string => p.forces.map((f) => say(v, ...FORCE_WORD[f]!)).join(', ');

export function lifeText(v: Pick<Tv, 'lang' | 'fmt'>, life: number | null, stable: string): string {
  if (life === null) return stable;
  const e = Math.floor(Math.log10(life));
  const m = life / 10 ** e;
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `≈ ${v.fmt.num(m, 1)}·10${sup} s`;
}

export function tableMessage(v: Tv, s: TableState): Message {
  const p = particle(s.id);
  const name = nameOf(v, p, s.anti);
  const anti = p.self ? say(v, ' Es ist sein eigenes Antiteilchen.', ' It is its own antiparticle.') : '';
  return { tone: 'info', text: `${name}: ${p.role[v.lang]}. ${p.found[v.lang]}.${anti}` };
}

const shortMass = (v: View, m: number): string => massText(m, (x, d) => v.fmt.num(x, d)).replace('/c²', '');

function cellValue(v: View, p: Particle, s: TableState): string {
  if (s.show === 'q') return charge3Text(chargeOf(p, s.anti));
  if (s.show === 'f') return p.forces.map((f) => (f === 'st' ? say(v, 's', 's') : f === 'em' ? 'e' : say(v, 'w', 'w'))).join(' ');
  return shortMass(v, p.mass);
}

function drawGrid(v: View, r: Rect, s: TableState): number {
  const gap = 5;
  const cw = Math.min(92, (r.w - gap * 4) / 5);
  const head = 20;
  const ch = Math.max(48, Math.min(72, (r.h - head - gap * 3) / 4));
  const x0 = r.x + (r.w - cw * 5 - gap * 4) / 2;
  const X = (c: number): number => x0 + c * (cw + gap);
  const Y = (row: number): number => r.y + head + row * (ch + gap);
  const heads = ['I', 'II', 'III', say(v, 'Austausch', 'carriers'), 'Higgs'];
  heads.forEach((h, i) => line(v, h, X(i) + cw / 2, r.y + 13, cw + 4, { size: 12, weight: 700, color: v.th.muted, align: 'center' }));
  for (const p of PARTICLES) {
    const [c, row] = GRID[p.id]!;
    const x = X(c);
    const y = Y(row);
    const col = classColor(v, p.cls);
    const sel = p.id === s.id;
    box(v, { x, y, w: cw, h: ch }, { fill: withAlpha(col, sel ? 0.36 : v.th.dark ? 0.18 : 0.12), stroke: sel ? v.th.text : col, width: sel ? 2.5 : 1.2 });
    subText(v.g, symbolOf(p, s.anti), x + cw / 2, y + ch * 0.4, { size: Math.min(24, cw * 0.36), family: v.th.mathFont, weight: 700, color: v.th.text, align: 'center', baseline: 'middle' });
    line(v, cellValue(v, p, s), x + cw / 2, y + ch - 7, cw - 4, { size: 12, color: v.th.muted, align: 'center' });
    v.hit(`teil-${p.id}`, { x, y, w: cw, h: ch }, `${nameOf(v, p, s.anti)}, ${say(v, 'Ladung', 'charge')} ${charge3Text(chargeOf(p, s.anti))}`);
  }
  const bottom = Y(4) - gap;
  // Legende unter Spalte 5 (frei in den Zeilen 2 bis 4)
  const lx = X(4);
  const legend: [string, string, string][] = [
    ['Quarks', 'quarks', v.th.series[0]!],
    ['Leptonen', 'leptons', v.th.series[2]!],
    ['Bosonen', 'bosons', v.th.series[3]!],
  ];
  legend.forEach(([de, en, col], i) => {
    const y = Y(1) + i * 20 + 4;
    v.g.save();
    v.g.fillStyle = col;
    v.g.fillRect(lx + 2, y, 9, 9);
    v.g.restore();
    line(v, say(v, de, en), lx + 14, y + 9, cw - 14, { size: 12, color: v.th.muted });
  });
  if (s.show === 'f') {
    const lines = [say(v, 's stark', 's strong'), say(v, 'e elektr.', 'e electr.'), say(v, 'w schwach', 'w weak')];
    lines.forEach((ln, i) => line(v, ln, lx + 2, Y(2) + 34 + i * 15, cw - 2, { size: 12, color: v.th.muted }));
  }
  return bottom - r.y;
}

/** Massen auf logarithmischer Leiste von 0,1 eV bis 1 TeV (in MeV). */
function massBar(v: View, r: Rect, p: Particle): number {
  const lo = -7;
  const hi = 6;
  const X = (m: number): number => r.x + 6 + ((Math.log10(Math.max(m, 1e-7)) - lo) / (hi - lo)) * (r.w - 12);
  line(v, say(v, 'Masse im Vergleich (jeder Strich: Faktor 10)', 'mass compared (each tick: factor 10)'), r.x, r.y + 12, r.w, { size: 12, color: v.th.muted });
  const y = r.y + 30;
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x + 6, y);
  g.lineTo(r.x + r.w - 6, y);
  for (let e = lo; e <= hi; e++) {
    g.moveTo(X(10 ** e), y - 3);
    g.lineTo(X(10 ** e), y + 3);
  }
  g.stroke();
  for (const q of PARTICLES) {
    if (q.mass <= 0) continue;
    g.fillStyle = q.id === p.id ? v.th.text : withAlpha(classColor(v, q.cls), 0.85);
    g.beginPath();
    g.arc(X(q.mass), y, q.id === p.id ? 6 : 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  for (const [e, lab] of [[-6, '1 eV'], [-3, '1 keV'], [0, '1 MeV'], [3, '1 GeV']] as const) text(v, lab, X(10 ** e), y + 18, { size: 12, color: v.th.muted, align: 'center' });
  if (p.mass === 0) line(v, say(v, `${p.name.de}: masselos`, `${p.name.en}: massless`), r.x, r.y + 64, r.w, { size: 12, weight: 700 });
  return p.mass === 0 ? 68 : 52;
}

export function drawTable(v: View, r: Rect, s: TableState): void {
  title(v, say(v, 'Die Elementarteilchen', 'The elementary particles'), r.w, v.compact ? '' : say(v, s.anti ? 'Antiteilchen' : 'Teilchen', s.anti ? 'antiparticles' : 'particles'));
  const y = r.y + 30;
  const top = page(v, r, y);
  const col = top.left;
  const ch = chips(
    v,
    col.x,
    y,
    col.w,
    [
      { id: 'anti-toggle', label: s.anti ? say(v, 'Antiteilchen ✓', 'antiparticles ✓') : say(v, 'Antiteilchen', 'antiparticles'), active: s.anti },
      { id: 'show-m', label: say(v, 'Masse', 'mass'), active: s.show === 'm' },
      { id: 'show-q', label: say(v, 'Ladung', 'charge'), active: s.show === 'q' },
      { id: 'show-f', label: say(v, 'Kräfte', 'forces'), active: s.show === 'f' },
    ],
    4,
    32,
  );
  const gridH = drawGrid(v, { x: col.x, y: y + ch + 8, w: col.w, h: top.wide ? Math.min(330, top.bottom - y - ch - 90) : 250 }, s);
  let ly = y + ch + 8 + gridH + 10;
  const p = particle(s.id);
  if (top.wide && ly + 70 < top.bottom) ly += massBar(v, { x: col.x, y: ly, w: col.w, h: 60 }, p) + 8;
  const right = top.wide ? top.right : { x: col.x, y: ly, w: col.w, h: top.bottom - ly };
  const rows: string[][] = [
    [say(v, 'Ladung (in e)', 'charge (in e)'), charge3Text(chargeOf(p, s.anti))],
    [say(v, 'Masse', 'mass'), massText(p.mass, (x, d) => v.fmt.num(x, d))],
    [say(v, 'Spin', 'spin'), p.spin],
    [say(v, 'Kräfte', 'forces'), forceWords(v, p)],
    [say(v, 'Lebensdauer', 'mean life'), lifeText(v, p.life, p.cls === 'quark' ? say(v, 'nicht frei', 'not free') : say(v, 'stabil', 'stable'))],
  ];
  let ry = right.y;
  line(v, `${symbolOf(p, s.anti)}  ${nameOf(v, p, s.anti)}`, right.x, ry + 16, right.w, { size: 15, weight: 700, color: mainColor(v) });
  ry += 22;
  ry += table(v, right.x, ry, right.w, [say(v, 'Eigenschaft', 'property'), say(v, 'Wert', 'value')], rows, { widths: [1, 1.5], rowH: v.compact ? 20 : 23 }) + 8;
  if (p.cls === 'quark' && ry + 16 < right.y + right.h) {
    line(v, say(v, 'Quarkmassen: gerundet, je nach Rechenschema', 'quark masses: rounded, scheme dependent'), right.x, ry + 11, right.w, { size: 12, color: v.th.muted });
    ry += 20;
  }
  tail(v, { ...top, limit: top.limit }, ry, tableMessage(v, s), tableShots(v, s.id));
}
