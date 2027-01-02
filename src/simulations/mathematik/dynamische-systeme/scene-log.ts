/** Ansicht „Logistische Folge“: Spinnwebdiagramm, Zeitverlauf und Wertetabelle. */
import type { Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, legend, titleRow, type Message, type View } from './common';
import { drawChart, sample, type Pt } from './chart';
import { dot } from './scene-lv';
import { classify, fixedPoint, logistic, logisticStep, slopeAt, type Behaviour } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface LogState {
  r: number;
  x0: number;
  n: number;
}

const memo = new Map<number, Behaviour>();
export function behaviour(r: number): Behaviour {
  let b = memo.get(r);
  if (!b) {
    b = classify(r);
    memo.set(r, b);
    if (memo.size > 200) memo.delete(memo.keys().next().value!);
  }
  return b;
}

export function behaviourText(v: Pick<View, 'say' | 'fmt'>, r: number): string {
  const b = behaviour(r);
  const n = (x: number, d = 4) => v.fmt.num(x, d);
  switch (b.kind) {
    case 'fixed':
      return b.value === 0 ? v.say('Die Folge strebt gegen 0.', 'The sequence tends to 0.') : v.say(`Die Folge strebt gegen ${n(b.value)}.`, `The sequence tends to ${n(b.value)}.`);
    case 'period':
      return v.say(`Die Folge pendelt auf lange Sicht zwischen ${b.period} Werten (Periode ${b.period}).`, `In the long run the sequence cycles through ${b.period} values (period ${b.period}).`);
    case 'chaos':
      return v.say(`Chaos: kein Muster, Lyapunov-Exponent ≈ ${n(b.lyapunov, 2)} > 0.`, `Chaos: no pattern, Lyapunov exponent ≈ ${n(b.lyapunov, 2)} > 0.`);
    case 'diverges':
      return v.say('Die Folge verlässt das Intervall und wächst unbegrenzt ins Negative.', 'The sequence leaves the interval and runs off to minus infinity.');
    default:
      return v.say('Nicht entschieden: Nahe einer Verzweigung nähert sich die Folge sehr langsam.', 'Not decided: close to a bifurcation the sequence settles very slowly.');
  }
}

export function logMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: LogState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Gehe Schritt für Schritt weiter: Wohin laufen die Stufen des Spinnwebs?', 'Go on step by step: where do the steps of the cobweb lead?') };
  const b = behaviour(s.r);
  return { tone: b.kind === 'chaos' ? 'no' : b.kind === 'fixed' ? 'ok' : 'info', text: behaviourText(v, s.r) };
}

export function logResult(v: Pick<View, 'say' | 'fmt'>, s: LogState): string {
  const x = logistic(s.r, s.x0, s.n)[s.n]!;
  const star = s.r > 1 ? `, x* = 1 − 1/r ≈ ${v.fmt.num(fixedPoint(s.r), 4)}, |f′(x*)| = ${v.fmt.num(slopeAt(s.r, fixedPoint(s.r)), 3)}` : '';
  return `x(${s.n}) ≈ ${v.fmt.num(x, 5)}${star}`;
}

export function drawLog(v: View, r: Rect, s: LogState): void {
  titleRow(v, v.say('Logistische Folge', 'Logistic sequence'), r.w, `r = ${v.fmt.num(s.r, 3)},  n = ${s.n}`);
  const bottom = footer(v, r, logMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['petrischale', 'teich']);

  const seq = logistic(s.r, s.x0, Math.max(s.n, 40));
  const formula = [`$x_{n+1} = ${v.fmt.num(s.r, 3)}·x_{n}·(1 − x_{n})$,   $x_{0} = ${v.fmt.num(s.x0, 2)}$`];
  const fh = formulaHeight(v, main.w, formula, 14);
  formulaBox(v, main.x, main.y, main.w, formula, 14);
  const top = main.y + fh + 6;
  const h = main.h - fh - 6;
  const col = v.th.series[0]!;

  const webRect: Rect = v.compact ? { x: main.x, y: top, w: main.w, h: Math.round(h * 0.48) } : { x: main.x, y: top, w: Math.round(main.w * 0.55), h };
  const side: Rect = v.compact ? { x: main.x, y: top + webRect.h + 6, w: main.w, h: h - webRect.h - 6 } : { x: main.x + webRect.w + 8, y: top, w: main.w - webRect.w - 8, h };

  const lh = legend(v, webRect.x, webRect.y, webRect.w, [
    { label: 'y = f(x)', color: col },
    { label: 'y = x', color: v.th.muted, dash: true },
    { label: v.say('Weg der Folge', 'path'), color: v.th.series[1]! },
  ]);
  const web: Pt[] = [[s.x0, 0]];
  for (let i = 0; i < s.n; i++) {
    const a = seq[i]!;
    const b = seq[i + 1]!;
    web.push([a, b], [b, b]);
  }
  const sc = drawChart(v, { x: webRect.x, y: webRect.y + lh, w: webRect.w, h: webRect.h - lh }, {
    x: [0, 1],
    y: [0, 1],
    xLabel: 'x',
    yLabel: 'y',
    series: [
      { pts: [[0, 0], [1, 1]], color: v.th.muted, dash: [6, 4], width: 1.4 },
      { pts: sample((x) => logisticStep(s.r, x), 0, 1, 100), color: col, width: 2.4 },
      { pts: web, color: v.th.series[1]!, width: 1.4 },
    ],
  });
  dot(v, sc.px(s.x0), sc.py(0), v.th.series[1]!);
  if (!v.veiled && s.r > 1) dot(v, sc.px(fixedPoint(s.r)), sc.py(fixedPoint(s.r)), v.th.series[3]!);

  const chartH = Math.round(side.h * (v.compact ? 0.52 : 0.5));
  const series = seq.slice(0, s.n + 1).map((x, i) => [i, x] as Pt);
  drawChart(v, { x: side.x, y: side.y, w: side.w, h: chartH }, {
    x: [0, Math.max(10, s.n)],
    y: [0, 1],
    xLabel: 'n',
    yLabel: v.say('Glied xₙ', 'term xₙ'),
    series: [{ pts: series, color: col, width: 1.2, dots: 2.8 }],
  });

  const table: Rect = { x: side.x, y: side.y + chartH + 6, w: side.w, h: side.h - chartH - 6 };
  const rows = seq.slice(0, s.n + 1).map((x, i) => [String(i), v.veiled && i > 0 ? '?' : v.fmt.fixed(x, 5)]);
  if (table.h >= tableHeight(2)) drawTable(v, table, { head: ['n', 'xₙ'], rows, active: s.n, widths: [1, 2] });
}
