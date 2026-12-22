/**
 * Ansicht „Aufwand: alle fünf“: gezählte Vergleiche (oder Bewegungen) aller
 * fünf Verfahren über n = 2 … 32 für eine Eingabeart, dazu die Zahlen bei n und
 * bei 1000 Werten. Eine Kurve ist hervorgehoben; für sie kann man erst schätzen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, type View } from './common';
import { ANY_SHORT, FIVE, MAX_N, type FiveAlgo, type Metric } from './model';
import { niceStep, type CostState, type Curve } from './scene-cost';

export const BIG_N = 1000;

export interface CurvesState {
  curves: Record<FiveAlgo, Curve>;
  /** Aufwand bei `BIG_N` Werten. */
  big: Record<FiveAlgo, number>;
  metric: Metric;
  n: number;
  /** Hervorgehobenes Verfahren. */
  main: FiveAlgo;
  /** Eingabeart als Satz, z. B. „zufällig (Mittel)“. */
  input: string;
  predict: boolean;
  revealed: boolean;
  guess: string;
  verdict: CostState['verdict'];
  hidden: boolean;
}

export const ALGO_SERIES: Record<FiveAlgo, number> = { bubblestop: 1, selection: 3, insertion: 2, merge: 0, quick: 4 };
const DASH: Record<FiveAlgo, number[]> = { bubblestop: [2, 3], selection: [10, 4], insertion: [], merge: [], quick: [6, 3, 2, 3] };

/** Kurzer Name; das Sternchen steht für „mit Abbruch“ (Erklärung daneben). */
export const starName = (a: FiveAlgo, lang: 'de' | 'en'): string => (a === 'bubblestop' ? 'Bubble Sort *' : ANY_SHORT[a][lang]);

/** Zeichen je Verfahren, damit die Farbe nicht allein unterscheidet. */
export function algoMark(v: View, algo: FiveAlgo, x: number, y: number, r: number): void {
  const g = v.g;
  g.beginPath();
  if (algo === 'bubblestop') g.arc(x, y, r, 0, Math.PI * 2);
  else if (algo === 'selection') g.rect(x - r, y - r, 2 * r, 2 * r);
  else {
    const pts: [number, number][] =
      algo === 'insertion'
        ? [
            [0, -1.2],
            [1.1, 0.9],
            [-1.1, 0.9],
          ]
        : algo === 'merge'
          ? [
              [0, -1.35],
              [1.35, 0],
              [0, 1.35],
              [-1.35, 0],
            ]
          : [
              [0, 1.2],
              [1.1, -0.9],
              [-1.1, -0.9],
            ];
    pts.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y + b * r) : g.moveTo(x + a * r, y + b * r)));
    g.closePath();
  }
  g.fillStyle = v.th.series[ALGO_SERIES[algo]]!;
  g.fill();
}

const at = (c: Curve, n: number): number => c.find((p) => p.n === n)?.v ?? 0;

export function drawCurves(v: View, r: Rect, s: CurvesState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 10;
  const g = v.g;
  const covered = s.predict && !s.revealed;
  const what = v.tr(s.metric === 'comparisons' ? 'mCmp' : 'mMov');
  text(v, v.tr('curvesTitle'), r.x + pad, r.y + pad + 14, { size: wide ? 16 : 14.5, weight: 700 });
  text(v, v.tr('curvesSub', { what, input: s.input }), r.x + pad, r.y + pad + 33, { size: 12.5, color: v.th.muted });
  const top = r.y + pad + 46;
  const full = r.y + r.h - pad - top;
  const chart: Rect = { x: r.x + pad, y: top, w: wide ? Math.round(r.w * 0.52) : r.w - 2 * pad, h: wide ? full : full - 368 };
  const info: Rect = wide ? { x: chart.x + chart.w + 10, y: top, w: r.w - 2 * pad - chart.w - 10, h: full } : { x: chart.x, y: top + chart.h + 8, w: chart.w, h: 360 };

  // Diagramm
  const plot: Rect = { x: chart.x + 44, y: chart.y + 14, w: chart.w - 60, h: chart.h - 50 };
  const ymax = Math.max(1, ...FIVE.flatMap((a) => s.curves[a].map((p) => p.v)));
  const step = niceStep(ymax);
  const yTop = Math.ceil(ymax / step) * step;
  const X = (n: number) => plot.x + ((n - 2) / (MAX_N - 2)) * plot.w;
  const Y = (val: number) => plot.y + plot.h - (val / yTop) * plot.h;
  for (let val = 0; val <= yTop + 1e-9; val += step) {
    g.save();
    g.strokeStyle = val === 0 ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, Y(val));
    g.lineTo(plot.x + plot.w, Y(val));
    g.stroke();
    g.restore();
    text(v, v.fmt.num(val), plot.x - 6, Y(val), { size: 12, color: v.th.muted, align: 'right', base: 'middle' });
  }
  for (const n of [2, 8, 16, 24, 32]) text(v, String(n), X(n), plot.y + plot.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  text(v, v.tr('axisN'), plot.x + plot.w / 2, plot.y + plot.h + 31, { size: 12, align: 'center' });
  const order = [...FIVE.filter((a) => a !== s.main), s.main];
  for (const a of order) {
    const main = a === s.main;
    const pts = s.curves[a].filter((p) => !(main && covered && p.n >= s.n));
    if (!pts.length) continue;
    g.save();
    g.strokeStyle = v.th.series[ALGO_SERIES[a]]!;
    g.lineWidth = main ? 4 : 2;
    g.setLineDash(DASH[a]);
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(X(p.n), Y(p.v)) : g.moveTo(X(p.n), Y(p.v))));
    g.stroke();
    g.setLineDash([]);
    // Zeichen versetzt, damit sie bei gleichen Kurven nebeneinander stehen
    const shift = FIVE.indexOf(a);
    for (const p of pts) if (p.n > 6 && (p.n + shift * 2) % 10 === 0) algoMark(v, a, X(p.n), Y(p.v), main ? 6 : 4.5);
    g.restore();
  }
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(X(s.n), plot.y);
  g.lineTo(X(s.n), plot.y + plot.h);
  g.stroke();
  g.restore();
  text(v, `n = ${s.n}`, X(s.n), plot.y - 3, { size: 12, weight: 700, align: s.n > 28 ? 'right' : s.n < 5 ? 'left' : 'center' });

  // Zahlen: jede Zeile ist antippbar und hebt ihre Kurve hervor
  text(v, v.tr('star'), info.x + 4, info.y + 13, { size: 12, color: v.th.muted });
  const colBig = info.x + info.w - 10;
  const colN = colBig - 84;
  text(v, `n = ${s.n}`, colN, info.y + 13, { size: 12.5, color: v.th.muted, align: 'right' });
  text(v, `n = ${v.fmt.num(BIG_N)}`, colBig, info.y + 13, { size: 12.5, color: v.th.muted, align: 'right' });
  let y = info.y + 20;
  const rowH = wide ? 44 : 50;
  for (const a of FIVE) {
    const main = a === s.main;
    const row: Rect = { x: info.x, y, w: info.w, h: rowH - 1 };
    card(v, row, main ? v.th.series[ALGO_SERIES[a]]! : undefined);
    algoMark(v, a, row.x + 18, y + rowH / 2, 6);
    text(v, starName(a, v.lang), row.x + 32, y + rowH / 2 + 1, { size: 13.5, weight: main ? 700 : 500, base: 'middle' });
    const hide = s.hidden || (main && covered);
    text(v, hide ? '?' : v.fmt.num(at(s.curves[a], s.n), 0), colN, y + rowH / 2 + 1, { size: 14, weight: 700, mono: true, align: 'right', base: 'middle' });
    text(v, hide ? '?' : v.fmt.num(s.big[a], 0), colBig, y + rowH / 2 + 1, { size: 14, weight: 700, mono: true, align: 'right', base: 'middle' });
    v.hit(`main-${a}`, row, v.tr('curvesPick', { alg: ANY_SHORT[a][v.lang] }));
    y += rowH + 2;
  }
  y += 4;
  if (s.predict) {
    y += paragraph(v, v.tr('curvesGuess', { alg: ANY_SHORT[s.main][v.lang], n: s.n, g: s.guess.trim() || '–' }), info.x + 4, y, info.w - 8, { size: 13, weight: 600, maxLines: 2 }) + 2;
    if (s.verdict) {
      const key = { ok: 'costOk', low: 'costLow', high: 'costHigh', invalid: 'costInvalid' }[s.verdict];
      paragraph(v, v.tr(key, { v: v.fmt.num(at(s.curves[s.main], s.n), 1) }), info.x + 4, y, info.w - 8, { size: 13, weight: 700, maxLines: 2, color: v.th.series[s.verdict === 'ok' ? 2 : 1]! });
    }
    return;
  }
  if (s.hidden) return;
  const best = Math.min(...FIVE.map((a) => s.big[a]));
  const worst = Math.max(...FIVE.map((a) => s.big[a]));
  const name = (x: number) =>
    FIVE.filter((a) => s.big[a] === x)
      .map((a) => starName(a, v.lang))
      .join(', ');
  const msg = best > 0 ? v.tr('curvesBig', { a: name(worst), b: name(best), f: v.fmt.num(worst / best, 0) }) : v.tr('curvesZero', { b: name(best) });
  paragraph(v, msg, info.x + 4, y, info.w - 8, { size: 13, maxLines: 4 });
}
