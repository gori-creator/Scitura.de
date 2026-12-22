/** Ansicht „Wachstum vergleichen“: sechs Kurven, zwei davon mit Faktor im Duell. */
import type { Rect } from '../../../sim-core';
import { axes, big, curve, marker, STYLE } from './chart';
import { card, text, type View } from './common';
import { CLASSES, duel, grow, NAME, racerValue, TERM, type Growth, type Racer } from './growth';
import { footer, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface GrowthState {
  a: Racer;
  b: Racer;
  /** Rechter Rand des Diagramms. */
  span: number;
  /** Betrachtetes n. */
  n: number;
  log: boolean;
  hidden: boolean;
}
export const racerText = (v: Pick<Tv, 'fmt'>, r: Racer): string => (r.k === 1 ? TERM[r.c] : r.c === 'eins' ? v.fmt.num(r.k) : `${v.fmt.num(r.k)} · ${TERM[r.c]}`);

export function growthMessage(v: Tv, s: GrowthState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const d = duel(s.a, s.b);
  if (!d) return { text: v.tr('gSame'), tone: 'info' };
  const [w, l] = d.winner === 'a' ? [s.a, s.b] : [s.b, s.a];
  const vars = { w: racerText(v, w), l: racerText(v, l), n: big(v, d.from) };
  return { text: v.tr(d.from <= 1 ? 'gAlways' : 'gFrom', vars), tone: 'info' };
}
/** Oberkante des Diagramms: Beide Duell-Kurven und ihr Schnittpunkt sind zu sehen. */
export function topOf(s: Pick<GrowthState, 'a' | 'b' | 'span'>): number {
  const [x, y] = [racerValue(s.a, s.span), racerValue(s.b, s.span)];
  return Math.min(1e300, Math.max(8, Math.min(Math.max(x, y), Math.min(x, y) * 2.5)));
}

export function drawGrowth(v: View, r: Rect, s: GrowthState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('gTitle'), r.w);
  const bottom = footer(v, r, growthMessage(v, s));
  const rowH = wide ? 46 : 50;
  const lw = wide ? 300 : r.w - 16;
  const box: Rect = wide ? { x: 8, y: 34, w: r.w - lw - 28, h: bottom - 34 } : { x: 8, y: 32, w: r.w - 16, h: bottom - 32 - 3 * (rowH + 4) - 26 };
  const top = topOf(s);
  const f = axes(v, box, s.span, s.log ? Math.max(top, 1e4) : top, s.log, 'n', v.tr('gSteps'));
  const picked = (c: Growth) => (c === s.a.c ? s.a : c === s.b.c ? s.b : null);
  for (const c of CLASSES) if (!picked(c)) curve(v, f, (n) => grow(c, n), { color: v.th.series[STYLE[c].series]!, dash: STYLE[c].dash, width: 1.5, alpha: 0.45 });
  for (const q of [s.a, s.b]) curve(v, f, (n) => racerValue(q, n), { color: v.th.series[STYLE[q.c].series]!, dash: STYLE[q.c].dash, width: 4, mark: STYLE[q.c].mark });
  const n = Math.min(s.n, s.span);
  marker(v, f, n, `n = ${v.fmt.num(n)}`);
  // Werte bei n; Antippen schickt eine Kurve ins Duell
  const x0 = wide ? r.w - lw - 8 : 8;
  const y0 = wide ? 34 : box.y + box.h + 24;
  text(v, v.tr('gValues', { n: v.fmt.num(n) }), x0 + 2, y0 + (wide ? 12 : -7), { size: 12.5, color: v.th.muted });
  const cols = wide ? 1 : 2;
  const cw = (lw - (cols - 1) * 6) / cols;
  CLASSES.forEach((c, i) => {
    const q = picked(c);
    const row: Rect = { x: x0 + (i % cols) * (cw + 6), y: y0 + (wide ? 20 : 0) + Math.floor(i / cols) * (rowH + 4), w: cw, h: rowH };
    const color = v.th.series[STYLE[c].series]!;
    card(v, row, q ? color : undefined);
    text(v, STYLE[c].mark, row.x + 17, row.y + rowH / 2, { size: 14, align: 'center', base: 'middle', color });
    const value = s.hidden ? '?' : big(v, racerValue(q ?? { c, k: 1 }, n), 1);
    text(v, racerText(v, q ?? { c, k: 1 }), row.x + 32, row.y + (wide ? 19 : 20), { size: wide ? 14 : 13, weight: q ? 700 : 500 });
    if (wide) {
      text(v, NAME[c][v.lang], row.x + 32, row.y + 36, { size: 12, color: v.th.muted });
      text(v, value, row.x + row.w - 10, row.y + rowH / 2, { size: 14, weight: 700, mono: true, align: 'right', base: 'middle' });
    } else text(v, value, row.x + 32, row.y + 39, { size: 13, weight: 700, mono: true });
    v.hit(`curve-${c}`, row, v.tr('gPick', { t: TERM[c], a: NAME[c][v.lang] }));
  });
  if (!wide) return;
  const ty = y0 + 20 + 6 * (rowH + 4) + 4;
  if (bottom - ty > 50) {
    const k = duel(s.a, s.b);
    const slow = k?.winner === 'a' ? s.b : s.a;
    drawTile(v, { x: x0, y: ty, w: lw, h: bottom - ty }, slow.c === '2n' ? 'reis' : CLASSES.indexOf(slow.c) < 3 ? 'hase' : 'schnecke');
  }
}
