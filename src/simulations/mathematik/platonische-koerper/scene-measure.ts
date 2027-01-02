/** Ansicht „Maße“: Oberfläche, Volumen, In- und Umkugel bei gleicher Kante oder gleichem Volumen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, stack, titleRow, veilCard, type Message, type View } from './common';
import { edgeForVolume, measures, PLATONIC_IDS, platonic, sphereSurface, type Measures, type PlatonicId, type V3 } from './model';
import { NAMES } from './names';
import { drawSolid, line, type Projector } from './render';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface MeasureState {
  id: PlatonicId;
  a: number;
  same: 'kante' | 'volumen';
  spheres: boolean;
}

/** Maße eines Körpers in der gewählten Vergleichsart. */
export function measured(s: Pick<MeasureState, 'a' | 'same'>, id: PlatonicId): Measures {
  return measures(id, s.same === 'kante' ? s.a : edgeForVolume(id, s.a ** 3));
}

export function measureMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: MeasureState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Rechne zuerst selbst und decke dann auf.', 'Work it out yourself first, then reveal.') };
  if (s.same === 'kante') return { tone: 'info', text: v.say('Gleiche Kante: Das Dodekaeder ist mit Abstand am größten, das Tetraeder am kleinsten.', 'Same edge: the dodecahedron is by far the largest, the tetrahedron the smallest.') };
  const volume = s.a ** 3;
  return { tone: 'ok', text: v.say(`Gleiches Volumen ${v.fmt.num(volume, 2)} cm³: Das Ikosaeder braucht die kleinste Oberfläche; eine Kugel braucht noch weniger (${v.fmt.fixed(sphereSurface(volume), 2)} cm²).`, `Same volume ${v.fmt.num(volume, 2)} cm³: the icosahedron needs the least surface; a sphere needs even less (${v.fmt.fixed(sphereSurface(volume), 2)} cm²).`) };
}
export function measureResult(v: Pick<View, 'say' | 'fmt'>, s: MeasureState): string {
  const m = measured(s, s.id);
  return `V = ${v.fmt.fixed(m.volume, 2)} cm³, O = ${v.fmt.fixed(m.surface, 2)} cm²`;
}

const FORMULA: Record<PlatonicId, [string, string]> = {
  tetra: ['$O = \\r{3}·a^2$', '$V = \\f{\\r{2}}{12}·a^3$'],
  hexa: ['$O = 6·a^2$', '$V = a^3$'],
  okta: ['$O = 2\\r{3}·a^2$', '$V = \\f{\\r{2}}{3}·a^3$'],
  dodeka: ['$O = 3\\r{25 + 10\\r{5}}·a^2$', '$V = \\f{15 + 7\\r{5}}{4}·a^3$'],
  ikosa: ['$O = 5\\r{3}·a^2$', '$V = \\f{5(3 + \\r{5})}{12}·a^3$'],
};

/** Kreis als Umriss einer Kugel mit dem Radius `r` samt Äquator. */
function sphere(g: CanvasRenderingContext2D, pr: Projector, r: number, color: string, dash: number[]): void {
  const c = pr.px([0, 0, 0]);
  g.save();
  g.beginPath();
  g.arc(c[0], c[1], r * pr.scale, 0, Math.PI * 2);
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.setLineDash(dash);
  g.stroke();
  g.fillStyle = withAlpha(color, 0.07);
  g.fill();
  g.restore();
  let prev: readonly number[] | null = null;
  for (let i = 0; i <= 48; i++) {
    const w = (i / 48) * Math.PI * 2;
    const q = pr.px([r * Math.cos(w), r * Math.sin(w), 0] as V3);
    if (prev) line(g, prev, q, withAlpha(color, 0.7), 1.2, dash);
    prev = q;
  }
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): void {
  const edge = `a = ${v.fmt.fixed(measured(s, s.id).a, s.same === 'kante' ? 1 : 2)} cm`;
  const what = s.same === 'kante' ? v.say('gleiche Kante', 'same edge') : v.say('gleiches Volumen', 'same volume');
  // Schmal hat die Titelzeile keinen Platz rechts: die Kante steht dann im Titel
  titleRow(v, v.compact ? `${NAMES[s.id][v.lang]}: ${edge}` : `${NAMES[s.id][v.lang]}: ${what}`, r.w, v.compact ? '' : edge);
  const bottom = footer(v, r, measureMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['orange', s.id === 'hexa' ? 'kupferwuerfel' : 'dose']);
  const [upper, table] = stack(main, tableHeight(5) + 2, v.compact ? 0.3 : 0.36);
  const lines = v.veiled ? [...FORMULA[s.id]] : [FORMULA[s.id].join('   '), `${v.say('Flächenwinkel', 'dihedral angle')} ${v.fmt.fixed(measured(s, s.id).angle, 2)}°`];
  const fh = formulaHeight(v, upper.w, lines, 15);
  const fig: Rect = { x: upper.x, y: upper.y, w: upper.w, h: upper.h - fh - 6 };
  formulaBox(v, upper.x, fig.y + fig.h + 6, upper.w, lines, 15);
  const p = platonic(s.id);
  const unit = measures(s.id, 1);
  v.three(fig, unit.ru * 1.06, (pr, g) => {
    if (s.spheres) sphere(g, pr, unit.ru, v.th.series[2]!, [6, 5]);
    drawSolid(g, pr, p, v.th, { alpha: 0.18 });
    if (s.spheres) sphere(g, pr, unit.ri, v.th.series[1]!, []);
  });
  if (v.veiled) return veilCard(v, table);
  const all = PLATONIC_IDS.map((id) => measured(s, id));
  const col = (f: (m: Measures) => number) => all.map((m) => v.fmt.fixed(f(m), 2));
  const o = col((m) => m.surface);
  const vol = col((m) => m.volume);
  const ru = col((m) => m.ru);
  const ri = col((m) => m.ri);
  const a = col((m) => m.a);
  const withEdge = s.same === 'volumen';
  drawTable(v, table, {
    head: [v.say('Körper', 'Solid'), ...(withEdge ? ['a'] : []), 'O', 'V', 'r_u', 'r_i'],
    rows: PLATONIC_IDS.map((id, i) => [NAMES[id][v.lang], ...(withEdge ? [a[i]!] : []), o[i]!, vol[i]!, ru[i]!, ri[i]!]),
    active: PLATONIC_IDS.indexOf(s.id),
    widths: [1.7, ...(withEdge ? [0.8] : []), 1.1, 1.1, 0.8, 0.8],
    size: v.compact ? 11.5 : 12.5,
  });
}
