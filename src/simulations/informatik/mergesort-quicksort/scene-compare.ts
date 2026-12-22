/**
 * Ansicht „Vergleich mit einfachen Verfahren“: ein Rennen, bei dem jedes
 * Verfahren gleich viele Vergleiche je Sekunde schafft, und die Kurven über n.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { ALGO_NAME, ALGOS, countFor, curveFor, raceShare, type Algo, type InputKind, type PivotRule } from './model';
import { badColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface CompareState {
  kind: InputKind;
  rule: PivotRule;
  n: number;
  /** Fortschritt des Rennens in Promille. */
  t: number;
  hidden: boolean;
}
export function raceCounts(s: Pick<CompareState, 'kind' | 'rule' | 'n'>): Record<Algo, number> {
  return Object.fromEntries(ALGOS.map((a) => [a, countFor(a, s.kind, s.n, s.rule)])) as Record<Algo, number>;
}
export function compareMessage(v: Tv, s: CompareState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const counts = raceCounts(s);
  const order = [...ALGOS].sort((a, b) => counts[a] - counts[b]);
  const slow = counts[order[3]!];
  const done = order.filter((a) => raceShare(counts[a], slow, s.t) >= 1);
  if (s.t < 1000) return { text: done.length ? v.tr('cDone', { a: done.map((a) => ALGO_NAME[a]).join(', ') }) : v.tr('cRunning'), tone: 'info' };
  // Der Faktor sagt mehr als die Differenz
  const f = slow / Math.max(1, counts[order[0]!]);
  return { text: v.tr('cEnd', { a: ALGO_NAME[order[0]!], b: ALGO_NAME[order[3]!], f: v.fmt.num(f, f < 10 ? 1 : 0) }), tone: 'ok' };
}

const DASH: Record<Algo, number[]> = { merge: [], quick: [8, 4], insertion: [2, 3], selection: [10, 3, 2, 3] };
const colorOf = (v: View, a: Algo): string => ({ merge: okColor(v), quick: mainColor(v), insertion: warmColor(v), selection: badColor(v) })[a];

function mark(g: CanvasRenderingContext2D, a: Algo, x: number, y: number, r: number): void {
  g.beginPath();
  if (a === 'merge') g.arc(x, y, r, 0, Math.PI * 2);
  else if (a === 'quick') g.rect(x - r * 0.9, y - r * 0.9, 1.8 * r, 1.8 * r);
  else {
    const d = a === 'insertion' ? 1 : -1;
    g.moveTo(x, y - d * r * 1.2);
    g.lineTo(x + r * 1.1, y + d * r * 0.9);
    g.lineTo(x - r * 1.1, y + d * r * 0.9);
    g.closePath();
  }
  g.fill();
}

function drawLanes(v: View, r: Rect, s: CompareState, rowH: number): void {
  const g = v.g;
  const counts = raceCounts(s);
  const slow = Math.max(...Object.values(counts));
  ALGOS.forEach((a, k) => {
    const y = r.y + k * rowH;
    const share = raceShare(counts[a], slow, s.t);
    panel(v, { x: r.x, y, w: r.w, h: rowH - 7 });
    g.save();
    g.fillStyle = colorOf(v, a);
    mark(g, a, r.x + 14, y + 14, 5);
    const bx = r.x + 10;
    const bw = r.w - 20;
    const by = y + rowH - 22;
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(bx, by, bw, 9);
    if (!s.hidden) {
      g.fillStyle = colorOf(v, a);
      // Gemeinsamer Maßstab: Balkenlänge = geschaffte Vergleiche
      g.fillRect(bx, by, Math.max(2, (bw * share * counts[a]) / slow), 9);
    }
    g.restore();
    text(v, ALGO_NAME[a], r.x + 26, y + 19, { size: 13.5, weight: 700 });
    const right = s.hidden ? '?' : v.fmt.num(Math.round(share * counts[a]));
    text(v, right + (share >= 1 && !s.hidden ? ' ✓' : ''), r.x + r.w - 10, y + 19, { size: 13.5, weight: 700, mono: true, align: 'right' });
  });
}

/** Kurven mit gestauchten (logarithmischen) Achsen. */
function drawCurves(v: View, r: Rect, s: CompareState): void {
  const g = v.g;
  const curves = ALGOS.map((a) => ({ a, pts: curveFor(a, s.kind, s.rule, s.n) }));
  const nMax = curves[0]!.pts[curves[0]!.pts.length - 1]!.n;
  const cMax = Math.max(...curves.flatMap((c) => c.pts.map((p) => p.c)));
  const decades = Math.ceil(Math.log10(cMax));
  const plot: Rect = { x: r.x + 46, y: r.y + 22, w: r.w - 60, h: r.h - 60 };
  const X = (n: number) => plot.x + (Math.log2(n / 4) / Math.log2(nMax / 4)) * plot.w;
  const Y = (c: number) => plot.y + plot.h - (Math.log10(Math.max(1, c)) / decades) * plot.h;
  text(v, v.tr('cAxisC'), r.x + 4, r.y + 12, { size: 12, color: v.th.muted });
  g.save();
  g.lineWidth = 1;
  for (let d = 0; d <= decades; d++) {
    g.strokeStyle = d ? v.th.grid : v.th.axis;
    g.beginPath();
    g.moveTo(plot.x, Y(10 ** d));
    g.lineTo(plot.x + plot.w, Y(10 ** d));
    g.stroke();
    const label = d < 4 ? v.fmt.num(10 ** d) : `10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]}`;
    text(v, label, plot.x - 6, Y(10 ** d), { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.restore();
  for (let n = 4; n <= nMax; n *= 4) text(v, String(n), X(n), plot.y + plot.h + 15, { size: 12, align: 'center', color: v.th.muted });
  text(v, v.tr('cAxisN'), plot.x + plot.w / 2, plot.y + plot.h + 32, { size: 12, align: 'center', color: v.th.muted });
  if (s.hidden) {
    text(v, '?', plot.x + plot.w / 2, plot.y + plot.h / 2, { size: 34, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(X(s.n), plot.y);
  g.lineTo(X(s.n), plot.y + plot.h);
  g.stroke();
  for (const { a, pts } of [...curves].reverse()) {
    g.strokeStyle = g.fillStyle = colorOf(v, a);
    g.lineWidth = 2.5;
    g.setLineDash(DASH[a]);
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(X(p.n), Y(p.c)) : g.moveTo(X(p.n), Y(p.c))));
    g.stroke();
    g.setLineDash([]);
    pts.forEach((p, i) => i % 2 === 0 && mark(g, a, X(p.n), Y(p.c), 4.5));
  }
  g.restore();
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  titleRow(v, v.tr(v.compact ? 'cTitleShort' : 'cTitle'), r.w, `n = ${v.fmt.num(s.n)}`);
  const bottom = footer(v, r, compareMessage(v, s));
  if (v.compact) {
    const w = r.w - 16;
    drawLanes(v, { x: 8, y: 32, w, h: 4 * 54 }, s, 54);
    drawCurves(v, { x: 8, y: 32 + 4 * 54 + 6, w, h: bottom - 38 - 4 * 54 }, s);
    return;
  }
  const lw = 372;
  heading(v, v.tr('cRace'), 8, 45);
  drawLanes(v, { x: 8, y: 52, w: lw, h: 4 * 60 }, s, 60);
  const y = 52 + 4 * 60 + 2;
  const half = (lw - 10) / 2;
  // Schnell und langsam im Bild: passt nur, wenn die Eingabe zufällig ist
  drawTile(v, { x: 8, y, w: half, h: bottom - y }, 'hase', v.tr('tHare'));
  drawTile(v, { x: 18 + half, y, w: half, h: bottom - y }, 'schnecke', v.tr('tSnail'));
  const x = lw + 26;
  heading(v, v.tr('cCurves'), x, 45);
  drawCurves(v, { x, y: 54, w: r.w - x - 8, h: bottom - 54 }, s);
}
