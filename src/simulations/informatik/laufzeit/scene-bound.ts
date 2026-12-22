/** Ansicht „O-Notation“: f(n) ab n₀ unter C · g(n) bringen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, big, curve, marker, STYLE } from './chart';
import { chip, heading, paragraph, text, type View } from './common';
import { BOUNDS, firstBreak, grow, isBig, order, poly, polyText, smallestN0, TERM, type Bound, type Poly } from './growth';
import { badColor, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface BoundState {
  p: Poly;
  g: Bound;
  /** Faktor C und Startwert n₀. */
  c: number;
  m: number;
  hidden: boolean;
}
export type BoundResult = 'ok' | 'later' | 'factor' | 'never';
/** Passt die Wahl? `later`: n₀ zu klein, `factor`: C zu klein, `never`: Kein C reicht. */
export function judgeBound(s: Pick<BoundState, 'p' | 'g' | 'c' | 'm'>): BoundResult {
  if (!isBig(s.p, s.g)) return 'never';
  const n0 = smallestN0(s.p, s.g, s.c);
  return n0 === null ? 'factor' : s.m >= n0 ? 'ok' : 'later';
}
/** C · g(n) als Term. */
export const boundText = (s: Pick<BoundState, 'g' | 'c'>): string => (s.c === 1 ? TERM[s.g] : `${s.c} · ${TERM[s.g]}`);

export function boundMessage(v: Tv, s: BoundState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const res = judgeBound(s);
  const at = firstBreak(s.p, s.g, s.c, s.m);
  const vars = { f: polyText(s.p), g: boundText(s), t: TERM[s.g], m: s.m, n: at === null ? '' : big(v, at) };
  return { text: v.tr(`b_${res}`, vars), tone: res === 'ok' ? 'ok' : 'no' };
}
/** Rechter Rand des Diagramms: n₀ und der erste Verstoß sollen zu sehen sein. */
export function boundSpan(s: Pick<BoundState, 'p' | 'g' | 'c' | 'm'>): number {
  const n0 = smallestN0(s.p, s.g, s.c);
  const at = firstBreak(s.p, s.g, s.c, s.m);
  const want = Math.max(s.m, n0 !== null && n0 <= 200 ? n0 : 0, at !== null && at <= 200 ? at : 0, 8) * 1.5;
  return [12, 20, 30, 50, 80, 120, 200, 300].find((x) => x >= want) ?? 300;
}

/** Werte der Tabelle: rund um n₀, dazu die erste Stelle, an der die Schranke reißt (nicht bei verdeckten Ergebnissen). */
export function tableOf(s: BoundState): number[] {
  const at = s.hidden ? null : firstBreak(s.p, s.g, s.c, s.m);
  const far = at !== null && at > 2 * s.m ? at : 10 * s.m;
  return [...new Set([1, Math.max(2, Math.round(s.m / 2)), s.m, at !== null && at > s.m && at < 2 * s.m ? at : 2 * s.m, far])].sort((a, b) => a - b).slice(-4);
}

export function drawBound(v: View, r: Rect, s: BoundState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('bTitle'), r.w);
  const bottom = footer(v, r, boundMessage(v, s));
  const lw = 262;
  const gridH = 50;
  const box: Rect = wide ? { x: 8, y: 34, w: r.w - lw - 28, h: bottom - 34 } : { x: 8, y: 32, w: r.w - 16, h: bottom - 32 - 226 };
  const span = boundSpan(s);
  const f1 = (n: number) => poly(s.p, n);
  const f2 = (n: number) => s.c * grow(s.g, n);
  const f = axes(v, box, span, Math.max(4, Math.min(f1(span) * 1.6, Math.max(f1(span), f2(span)))), false, 'n', v.tr('gSteps'));
  const color = v.th.series[STYLE[s.g].series === 0 ? 4 : STYLE[s.g].series]!;
  // Bereich ab n₀: grün schraffiert, wo die Schranke hält, rot, wo nicht
  const g = v.g;
  if (!s.hidden) {
    g.save();
    // Alle Streifen einer Farbe in einem Pfad: So gibt es keine Nähte
    const steps = 80;
    for (const good of [true, false]) {
      g.beginPath();
      for (let i = 0; i < steps && s.m < span; i++) {
        const [n1, n2] = [i, i + 1].map((k) => s.m + ((span - s.m) * k) / steps) as [number, number];
        const n = (n1 + n2) / 2;
        if (f1(n) <= f2(n) * (1 + 1e-12) !== good) continue;
        const [a, b] = [f.Y(Math.min(f.yMax, f1(n))), f.Y(Math.min(f.yMax, f2(n)))];
        g.rect(f.X(n1), Math.min(a, b), f.X(n2) - f.X(n1) + 0.4, Math.abs(a - b));
      }
      g.fillStyle = withAlpha(good ? okColor(v) : badColor(v), 0.22);
      g.fill();
    }
    g.restore();
  }
  curve(v, f, f1, { color: mainColor(v), width: 3.5 });
  curve(v, f, f2, { color, dash: [9, 5], width: 3.5, mark: STYLE[s.g].mark });
  // Der Name steht auf der Seite der Kurve, auf der die Schranke nicht liegt
  let at = span * 0.82;
  while (at > 1 && f1(at) > f.yMax * 0.9) at -= span / 100;
  const under = f1(at) < f2(at);
  text(v, 'f(n)', f.X(at) + (under ? 8 : -8), Math.min(f.plot.y + f.plot.h - 10, f.Y(f1(at)) + (under ? 14 : -12)), { size: 14, weight: 700, align: under ? 'left' : 'right', base: 'middle', color: mainColor(v) });
  marker(v, f, Math.min(s.m, span), `n₀ = ${s.m}`);
  // Angaben
  const x = wide ? r.w - lw - 8 : 8;
  let y = wide ? 34 : box.y + box.h + 8;
  const w = wide ? lw : r.w - 16;
  panel(v, { x, y, w, h: 58 });
  text(v, 'f(n)', x + 10, y + 22, { size: 14, weight: 700, color: mainColor(v) });
  text(v, `= ${polyText(s.p)}`, x + 46, y + 22, { size: 14, weight: 600 });
  text(v, 'C · g(n)', x + 10, y + 46, { size: 14, weight: 700, color });
  text(v, `= ${boundText(s)}`, x + 74, y + 46, { size: 14, weight: 600 });
  y += 66;
  heading(v, v.tr('bChoose'), x, y + 11);
  y += 18;
  const cw = (w - 3 * 6) / 4;
  BOUNDS.forEach((b, i) => {
    const q: Rect = { x: x + i * (cw + 6), y, w: cw, h: gridH };
    chip(v, q, wide && b === 'nlog' ? 'n·log n' : TERM[b].replaceAll(' ', b === 'nlog' && !wide ? '' : ' '), { active: b === s.g, size: 13 });
    v.hit(`bound-${b}`, q, v.tr('bPick', { t: TERM[b] }));
  });
  y += gridH + 8;
  const ns = tableOf(s);
  const rows = wide ? ns : ns.slice(-3);
  const rh = wide ? 22 : 20;
  text(v, 'n', x + w * 0.2, y + 12, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  text(v, 'f(n)', x + w * 0.52, y + 12, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  text(v, 'C · g(n)', x + w * 0.88, y + 12, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  rows.forEach((n, i) => {
    const yy = y + 18 + rh * (i + 0.6);
    const good = f1(n) <= f2(n) * (1 + 1e-12);
    const o = { size: 13, align: 'right', base: 'middle', mono: true } as const;
    text(v, big(v, n, 0, 1e6), x + w * 0.2, yy, o);
    text(v, s.hidden ? '?' : big(v, f1(n)), x + w * 0.52, yy, o);
    text(v, s.hidden ? '?' : big(v, f2(n)), x + w * 0.88, yy, o);
    if (!s.hidden) text(v, good ? '✓' : '✗', x + w * 0.96, yy, { size: 14, weight: 700, align: 'center', base: 'middle', color: good ? okColor(v) : badColor(v) });
  });
  y += 24 + rh * rows.length;
  if (!wide) return;
  const lead = v.tr(s.hidden ? 'bRule' : order(s.p) === 'eins' ? 'bConst' : 'bLead', { t: TERM[order(s.p)] });
  y += paragraph(v, lead, x, y, w, { size: 13, maxLines: 4 }) + 8;
  if (bottom - y > 50) drawTile(v, { x, y, w, h: bottom - y }, 'schranke');
}
