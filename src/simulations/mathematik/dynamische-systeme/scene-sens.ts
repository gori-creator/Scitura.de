/** Ansicht „Empfindlichkeit“: zwei fast gleiche Startwerte und ihr Abstand (logarithmisch). */
import type { Rect } from '../../../sim-core';
import { areas, footer, legend, stack, titleRow, type Message, type View } from './common';
import { drawChart, type Pt } from './chart';
import { firstApart, separation } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface SensState {
  r: number;
  x0: number;
  /** Unterschied der Startwerte: 10^(−k) */
  k: number;
  n: number;
}

const data = (s: SensState) => separation(s.r, s.x0, 10 ** -s.k, 80);
const delta = (v: Pick<View, 'say' | 'fmt'>, k: number) => v.fmt.fixed(10 ** -k, k);

export function sensMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: SensState): Message {
  const d = data(s).d;
  const first = firstApart(d.slice(0, s.n + 1));
  if (v.veiled) return { tone: 'info', text: v.say('Ab welchem Schritt laufen die beiden Folgen sichtbar auseinander?', 'From which step on do the two sequences visibly separate?') };
  if (first !== null) return { tone: 'no', text: v.say(`Ab Schritt ${first} ist der Abstand größer als 0,1. Beide Folgen folgen derselben Regel – Zufall ist nicht im Spiel.`, `From step ${first} on the distance exceeds 0.1. Both sequences follow the same rule – no chance is involved.`) };
  return { tone: 'ok', text: v.say(`Bis Schritt ${s.n} bleibt der Abstand unter 0,1.`, `Up to step ${s.n} the distance stays below 0.1.`) };
}

export function sensResult(v: Pick<View, 'say' | 'fmt'>, s: SensState): string {
  const first = firstApart(data(s).d);
  return first === null
    ? v.say('Abstand bleibt in 80 Schritten unter 0,1', 'the distance stays below 0.1 for 80 steps')
    : v.say(`Abstand > 0,1 ab Schritt ${first}`, `distance > 0.1 from step ${first}`);
}

export function drawSens(v: View, r: Rect, s: SensState): void {
  titleRow(v, v.say('Empfindlichkeit', 'Sensitivity'), r.w, `r = ${v.fmt.num(s.r, 3)},  n = ${s.n}`);
  const bottom = footer(v, r, sensMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['thermometer', 'feldstation']);

  const { a, b, d } = data(s);
  const xMax = Math.max(20, s.n);
  const pts = (list: number[]) => list.slice(0, s.n + 1).map((x, i) => [i, x] as Pt);
  const ca = v.th.series[0]!;
  const cb = v.th.series[1]!;
  const [charts, table] = stack(main, tableHeight(4) + 2, v.compact ? 0.24 : 0.26);
  const lh = legend(v, charts.x, charts.y, charts.w, [
    { label: `A: x₀ = ${v.fmt.num(s.x0, 2)}`, color: ca },
    { label: `B: x₀ + ${delta(v, s.k)}`, color: cb, dash: true },
    ...(v.veiled ? [] : [{ label: v.say('Grenze 0,1', 'threshold 0.1'), color: v.th.series[3]!, dash: true }]),
  ]);
  const h = charts.h - lh;
  // Ausgeblendet: Der Abstand (Kurve und Werte von B) würde die Lösung verraten
  const upper = v.veiled ? h : Math.round(h * 0.52);
  drawChart(v, { x: charts.x, y: charts.y + lh, w: charts.w, h: upper }, {
    x: [0, xMax],
    y: [0, 1],
    xLabel: 'n',
    yLabel: v.say('Glieder', 'terms'),
    series: [
      { pts: pts(a), color: ca, width: 1.6, dots: 2.4 },
      { pts: pts(b), color: cb, width: 1.4, dash: [5, 3], dots: 1.6 },
    ],
  });
  if (!v.veiled) drawChart(v, { x: charts.x, y: charts.y + lh + upper + 4, w: charts.w, h: h - upper - 4 }, {
    x: [0, xMax],
    y: [1e-10, 1],
    logY: true,
    xLabel: 'n',
    yLabel: v.say('Abstand |A − B|, logarithmisch', 'distance |A − B|, logarithmic'),
    series: [{ pts: d.slice(0, s.n + 1).map((x, i) => [i, x > 0 ? Math.max(x, 1e-10) : NaN] as Pt), color: v.th.series[2]!, width: 1.8, dots: 2.4 }],
    hlines: [{ y: 0.1, color: v.th.series[3]! }],
  });

  const from = Math.max(0, s.n - 3);
  const rows = Array.from({ length: s.n - from + 1 }, (_, j) => {
    const i = from + j;
    return [String(i), v.fmt.fixed(a[i]!, 5), v.veiled ? '?' : v.fmt.fixed(b[i]!, 5), v.veiled ? '?' : v.fmt.fixed(d[i]!, 5)];
  });
  drawTable(v, table, { head: ['n', 'A', 'B', v.say('Abstand', 'distance')], rows, active: rows.length - 1, widths: [0.6, 1, 1, 1] });
}
