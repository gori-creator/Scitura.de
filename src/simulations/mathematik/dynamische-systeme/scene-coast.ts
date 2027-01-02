/** Ansicht „Küstenlänge“: mit immer kürzerem Lineal messen (Zirkelverfahren). */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, panel, stack, titleRow, type Message, type View } from './common';
import { drawChart, type Pt } from './chart';
import { dot } from './scene-lv';
import { coastLine, dimensionFromLengths, measureCoast, RULER_STEPS, rulerLength, type CoastId, type Ruler } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface CoastState {
  id: CoastId;
  k: number;
}

export const COAST_NAMES: Record<CoastId, [string, string]> = {
  bogen: ['Halbkreisbogen (glatt)', 'Semicircle (smooth)'],
  kueste: ['Künstliche Küste (zufällig)', 'Artificial coast (random)'],
  koch: ['Koch-Kurve (mathematisch)', 'Koch curve (mathematical)'],
};

const memo = new Map<CoastId, { line: Pt[]; rulers: Ruler[] }>();
export function coastData(id: CoastId): { line: Pt[]; rulers: Ruler[] } {
  let d = memo.get(id);
  if (!d) {
    const line = coastLine(id);
    d = { line, rulers: Array.from({ length: RULER_STEPS + 1 }, (_, k) => measureCoast(id, line, k)) };
    memo.set(id, d);
  }
  return d;
}
export const coastDimension = (id: CoastId): number =>
  dimensionFromLengths(
    coastData(id).rulers.map((_, k) => rulerLength(id, k)),
    coastData(id).rulers.map((m) => m.length),
  );

export function coastMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: CoastState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Mach das Lineal kürzer. Bleibt die gemessene Länge gleich?', 'Make the ruler shorter. Does the measured length stay the same?') };
  if (s.id === 'bogen') return { tone: 'ok', text: v.say('Glatte Linie: Die Messwerte nähern sich π/2 ≈ 1,5708.', 'Smooth line: the measured values approach π/2 ≈ 1.5708.') };
  if (s.id === 'koch') return { tone: 'no', text: v.say('Koch-Kurve: Ein Drittel Lineal gibt 4/3 der Länge. Sie hat keine endliche Länge.', 'Koch curve: a third of the ruler gives 4/3 of the length. It has no finite length.') };
  return { tone: 'no', text: v.say('Zerklüftete Linie: Kürzeres Lineal, größere Länge – aber nur, solange es noch kleinere Buchten gibt.', 'Ragged line: shorter ruler, greater length – but only while there are still smaller bays.') };
}

export function coastResult(v: Pick<View, 'say' | 'fmt'>, s: CoastState): string {
  const L = coastData(s.id).rulers[s.k]!.length;
  return v.say(`Länge ≈ ${v.fmt.num(L, 3)}, geschätzte Dimension ≈ ${v.fmt.fixed(coastDimension(s.id), 1)}`, `length ≈ ${v.fmt.num(L, 3)}, estimated dimension ≈ ${v.fmt.fixed(coastDimension(s.id), 1)}`);
}

export function drawCoast(v: View, r: Rect, s: CoastState): void {
  titleRow(v, v.say('Küstenlänge', 'Coastline length'), r.w, v.say(COAST_NAMES[s.id][0], COAST_NAMES[s.id][1]));
  const bottom = footer(v, r, coastMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.id === 'bogen' ? ['strand', 'abakus'] : ['felsenkueste', 'flussdelta']);

  const { line, rulers } = coastData(s.id);
  const m = rulers[s.k]!;
  const [upper, table] = stack(main, tableHeight(RULER_STEPS + 1) + 2, v.compact ? 0.34 : 0.32);
  const pictureH = Math.round(upper.h * 0.55);
  const pic: Rect = { x: upper.x, y: upper.y, w: upper.w, h: pictureH };
  panel(v, pic, 0.025);

  const ys = line.map((p) => p[1]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const k = Math.min(pic.w - 24, (pic.h - 24) / (hi - lo));
  const M = ([x, y]: Pt): Pt => [pic.x + (pic.w - k) / 2 + x * k, pic.y + (pic.h + (hi - lo) * k) / 2 - (y - lo) * k];
  const g = v.g;
  g.save();
  g.lineJoin = 'round';
  const stroke = (pts: readonly Pt[], color: string, width: number) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    pts.map(M).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  stroke(line, v.th.series[0]!, 1.6);
  stroke(m.points, v.th.series[1]!, 2);
  g.restore();
  if (m.points.length < 70) for (const p of m.points) dot(v, ...M(p), withAlpha(v.th.series[1]!, 1), 3);

  const s1 = (j: number) => rulerLength(s.id, j);
  const top = Math.max(...rulers.map((a) => a.length));
  drawChart(v, { x: upper.x, y: pic.y + pic.h + 6, w: upper.w, h: upper.h - pictureH - 6 }, {
    x: [s1(RULER_STEPS), s1(0)],
    y: [0, top * 1.12],
    logX: true,
    xTicks: [0, 1, 3, 5].map((j) => ({ x: s1(j), label: s.id === 'koch' ? (j === 0 ? '1' : `1/${3 ** j}`) : `1/${2 ** (j + 1)}` })),
    xLabel: v.say('Lineallänge s', 'ruler length s'),
    yLabel: v.say('gemessene Länge L', 'measured length L'),
    series: [{ pts: rulers.map((a, j) => [s1(j), a.length] as Pt), color: v.th.series[2]!, width: 2, dots: 3.5 }],
    vlines: [{ x: s1(s.k), color: v.th.series[1]! }],
  });

  const hide = (x: string) => (v.veiled ? '?' : x);
  drawTable(v, table, {
    head: [v.say('Lineal s', 'ruler s'), v.say('ganze Lineale', 'whole rulers'), v.say('Länge L', 'length L')],
    rows: rulers.map((a, j) => [s.id === 'koch' ? (j === 0 ? '1' : `1/${3 ** j}`) : `1/${2 ** (j + 1)}`, hide(v.fmt.num(a.count, 0)), hide(v.fmt.fixed(a.length, 3))]),
    active: s.k,
  });
}
