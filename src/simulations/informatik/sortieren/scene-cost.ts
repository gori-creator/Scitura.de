/**
 * Ansicht „Aufwand messen“: gezählte Vergleiche (oder Bewegungen) über der
 * Zahl der Elemente n = 2 … 32 für günstige, zufällige und ungünstige Eingabe.
 * Optional erst schätzen, dann aufdecken.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, type View } from './common';
import { drawPicture } from './tiles';
import { ALGO_NAME, COST_KINDS, MAX_N, moveCounter, type Algo, type CostKind, type Metric } from './model';

export type Curve = { n: number; v: number }[];

export interface CostState {
  algo: Algo;
  metric: Metric;
  n: number;
  /** Eingabeart, auf die sich die Vorhersage bezieht. */
  kind: CostKind;
  curves: Record<CostKind, Curve>;
  /** Vorhersage-Modus: Kurve der gewählten Eingabeart erst nach dem Aufdecken ganz zeigen. */
  predict: boolean;
  revealed: boolean;
  guess: string;
  verdict: 'low' | 'high' | 'ok' | 'invalid' | null;
  /** Werte verdecken (Aufgabenmodus). */
  hidden: boolean;
}

const KIND_KEY: Record<CostKind, string> = { sorted: 'kindSorted', random: 'kindRandom', reversed: 'kindReversed' };
/** Beschriftung einer Eingabeart. Bei Bewegungen ohne Wertung: Umgekehrt ist dort nicht für jedes Verfahren am ungünstigsten. */
export const kindKey = (kind: CostKind, metric: Metric): string => (metric === 'moves' ? `${KIND_KEY[kind]}Moves` : KIND_KEY[kind]);

/** Satz zum Verdoppeln von n. Den Zusatz „nicht das Doppelte“ gibt es nur, wenn er stimmt. */
export function doubleText(v: Pick<View, 'tr' | 'fmt'>, s: Pick<CostState, 'n' | 'metric'>, c1: string, c2: string, ratio: number): string {
  const kind = v.tr(s.metric === 'moves' ? 'kindReversedMoves' : 'costWorst');
  return v.tr('costDouble', { a: s.n, b: 2 * s.n, kind, c1, c2, f: v.fmt.num(ratio, 1), note: ratio > 2.05 ? v.tr('costNotDouble') : '' });
}
const KIND_SERIES: Record<CostKind, number> = { sorted: 2, random: 3, reversed: 1 };
const KIND_DASH: Record<CostKind, number[]> = { sorted: [], random: [7, 4], reversed: [2, 3] };

/** Schrittweite der Achse aus {1, 2, 5} · 10^k, höchstens `maxTicks` Striche. */
export function niceStep(max: number, maxTicks = 5): number {
  const raw = max / maxTicks;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-9))));
  for (const m of [1, 2, 5, 10]) if (m * mag >= raw) return m * mag;
  return 10 * mag;
}

function marker(g: CanvasRenderingContext2D, kind: CostKind, x: number, y: number, r: number): void {
  g.beginPath();
  if (kind === 'sorted') g.arc(x, y, r, 0, Math.PI * 2);
  else if (kind === 'random') g.rect(x - r, y - r, 2 * r, 2 * r);
  else {
    g.moveTo(x, y - r * 1.2);
    g.lineTo(x + r * 1.1, y + r * 0.9);
    g.lineTo(x - r * 1.1, y + r * 0.9);
    g.closePath();
  }
}

export function drawCost(v: View, r: Rect, s: CostState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 10;
  const g = v.g;
  const moveName = s.metric === 'comparisons' ? v.tr('mCmp') : v.tr(moveCounter(s.algo) === 'swaps' ? 'wSwaps' : 'wShifts');
  text(v, v.tr('costTitle', { alg: ALGO_NAME[s.algo][v.lang] }), r.x + pad, r.y + pad + 14, { size: wide ? 16 : 14.5, weight: 700 });
  text(v, v.tr('costSub', { what: moveName }), r.x + pad, r.y + pad + 33, { size: 12.5, color: v.th.muted });

  const top = r.y + pad + 46;
  const chartBox: Rect = wide
    ? { x: r.x + pad, y: top, w: Math.round(r.w * 0.6), h: r.y + r.h - pad - top }
    : { x: r.x + pad, y: top, w: r.w - 2 * pad, h: Math.round((r.y + r.h - top - pad) * 0.52) };
  const infoBox: Rect = wide
    ? { x: chartBox.x + chartBox.w + 10, y: top, w: r.x + r.w - pad - (chartBox.x + chartBox.w + 10), h: chartBox.h }
    : { x: r.x + pad, y: chartBox.y + chartBox.h + 8, w: r.w - 2 * pad, h: r.y + r.h - pad - (chartBox.y + chartBox.h + 8) };

  // --- Diagramm ---------------------------------------------------------
  const L = 44;
  const B = 34;
  const plot: Rect = { x: chartBox.x + L, y: chartBox.y + 8, w: chartBox.w - L - (wide ? 20 : 14), h: chartBox.h - B - 8 };
  const all = COST_KINDS.flatMap((k) => s.curves[k].map((p) => p.v));
  const ymax = Math.max(1, ...all);
  const step = niceStep(ymax);
  const top2 = Math.ceil(ymax / step) * step;
  const X = (n: number) => plot.x + ((n - 2) / (MAX_N - 2)) * plot.w;
  const Y = (val: number) => plot.y + plot.h - (val / top2) * plot.h;
  g.save();
  g.font = `12px ${v.th.font}`;
  g.textBaseline = 'middle';
  g.textAlign = 'right';
  g.lineWidth = 1;
  for (let val = 0; val <= top2 + 1e-9; val += step) {
    g.strokeStyle = val === 0 ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, Y(val));
    g.lineTo(plot.x + plot.w, Y(val));
    g.stroke();
    g.fillStyle = v.th.muted;
    g.fillText(String(Math.round(val)), plot.x - 6, Y(val));
  }
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const nn of [2, 8, 16, 24, 32]) {
    g.strokeStyle = v.th.axis;
    g.beginPath();
    g.moveTo(X(nn), plot.y + plot.h);
    g.lineTo(X(nn), plot.y + plot.h + 4);
    g.stroke();
    g.fillStyle = v.th.muted;
    g.fillText(String(nn), X(nn), plot.y + plot.h + 6);
  }
  g.fillStyle = v.th.text;
  g.fillText(v.tr('axisN'), plot.x + plot.w / 2, plot.y + plot.h + 20);
  g.save();
  g.translate(chartBox.x + 11, plot.y + plot.h / 2);
  g.rotate(-Math.PI / 2);
  g.textBaseline = 'middle';
  g.fillText(moveName, 0, 0);
  g.restore();
  g.restore();

  // Kurven: ungünstig zuerst, günstig zuletzt (liegt oben, wenn alle zusammenfallen)
  const order: CostKind[] = ['reversed', 'random', 'sorted'];
  const same = COST_KINDS.every((k) => s.curves[k].every((p, i) => Math.abs(p.v - s.curves.sorted[i]!.v) < 1e-9));
  for (const kind of order) {
    const pts = s.curves[kind].filter((p) => !(s.predict && !s.revealed && kind === s.kind && p.n >= s.n));
    if (pts.length === 0) continue;
    const color = v.th.series[KIND_SERIES[kind]]!;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2.5;
    g.setLineDash(KIND_DASH[kind]);
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(X(p.n), Y(p.v)) : g.lineTo(X(p.n), Y(p.v))));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = color;
    for (const p of pts) if (p.n % 6 === 2 || p.n === MAX_N) {
      marker(g, kind, X(p.n), Y(p.v), 4);
      g.fill();
    }
    g.restore();
  }

  // Markierung bei n
  const nx = X(s.n);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(nx, plot.y);
  g.lineTo(nx, plot.y + plot.h);
  g.stroke();
  g.setLineDash([]);
  g.restore();
  text(v, `n = ${s.n}`, nx, plot.y - 1, { size: 12, weight: 700, align: nx > plot.x + plot.w - 40 ? 'right' : 'center', base: 'bottom' });
  const shown = (k: CostKind): boolean => !s.hidden && !(s.predict && !s.revealed && k === s.kind);
  for (const kind of order) {
    const p = s.curves[kind].find((q) => q.n === s.n);
    if (!p || !shown(kind)) continue;
    g.save();
    g.fillStyle = v.th.series[KIND_SERIES[kind]]!;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    marker(g, kind, nx, Y(p.v), 6);
    g.stroke();
    g.fill();
    g.restore();
  }

  // --- Zahlen ----------------------------------------------------------
  card(v, infoBox, v.th.series[0]!);
  const ix = infoBox.x + 12;
  const iw = infoBox.w - 24;
  let y = infoBox.y + 10;
  const rowH = wide ? 26 : 22;
  text(v, v.tr('costAt', { n: s.n }), ix, y + 13, { size: wide ? 15 : 14, weight: 700 });
  y += rowH + 2;
  const fmtVal = (val: number) => (Math.abs(val - Math.round(val)) < 1e-9 ? String(Math.round(val)) : v.fmt.num(val, 1));
  for (const kind of COST_KINDS) {
    const p = s.curves[kind].find((q) => q.n === s.n);
    g.save();
    g.fillStyle = v.th.series[KIND_SERIES[kind]]!;
    marker(g, kind, ix + 7, y + 8, 5);
    g.fill();
    g.restore();
    text(v, v.tr(kindKey(kind, s.metric)), ix + 20, y + 13, { size: 13.5, weight: kind === s.kind && s.predict ? 700 : 400 });
    const vis = shown(kind);
    text(v, p && vis ? fmtVal(p.v) : '?', ix + iw, y + 13, { size: 14, weight: 700, mono: true, align: 'right' });
    y += rowH;
  }
  if (same) y += paragraph(v, v.tr('costSame'), ix, y + 2, iw, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 2;
  y += 4;
  // Verdopplung
  const pK = s.curves.reversed.find((q) => q.n === s.n);
  const p2 = s.curves.reversed.find((q) => q.n === 2 * s.n);
  if (pK && p2 && pK.v > 0 && !s.hidden && !(s.predict && !s.revealed && s.kind === 'reversed')) {
    const ratio = p2.v / pK.v;
    y += paragraph(v, doubleText(v, s, fmtVal(pK.v), fmtVal(p2.v), ratio), ix, y, iw, { size: 12.5, color: v.th.muted, maxLines: wide ? 4 : 3 });
  }
  // Vorhersage
  if (s.predict) {
    y += 4;
    const label = v.tr('costGuessFor', { kind: v.tr(kindKey(s.kind, s.metric)), n: s.n });
    y += paragraph(v, label, ix, y, iw, { size: 12.5, maxLines: 2, weight: 600 });
    const guess = s.guess.trim() === '' ? v.tr('costNoGuess') : s.guess.trim();
    text(v, guess, ix, y + 14, { size: 14, weight: 700, mono: true });
    y += 22;
    if (s.verdict) {
      const col = s.verdict === 'ok' ? v.th.series[2]! : v.th.series[1]!;
      const key = { ok: 'costOk', low: 'costLow', high: 'costHigh', invalid: 'costInvalid' }[s.verdict];
      const exact = s.curves[s.kind].find((q) => q.n === s.n)?.v ?? 0;
      y += paragraph(v, v.tr(key, { v: fmtVal(exact) }), ix, y, iw, { size: 13, color: col, weight: 700, maxLines: 3 });
    }
  }
  // Stoppuhr unten in der Karte, nur wenn unter dem Text Platz ist
  const room = infoBox.y + infoBox.h - 8 - y - 4;
  const size = Math.min(wide ? 90 : 44, room);
  if (size >= 32) drawPicture(v, 'uhr', { x: infoBox.x + (infoBox.w - size) / 2, y: infoBox.y + infoBox.h - 8 - size, w: size, h: size }, false);
}
