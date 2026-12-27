/** Ansicht „Eine Reihe“: Regeln 0 bis 255 als Tabelle, jede neue Reihe steht unter der alten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { emptyGrid, KNOWN, LINE_W, lineStart, MAX_LINE, ruleBit, ruleBits, runLine, TRIPLES, type Grid, type LineStart } from './model';
import { chips, drawCells, footer, mainColor, stepper, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface LineState {
  rule: number;
  start: LineStart;
  n: number;
  rows: readonly (readonly number[])[];
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ oder „Abspielen“ versucht. */
  held?: boolean;
}
export function lineState(rule: number, start: LineStart, n: number, hidden = false): LineState {
  const r = Math.min(255, Math.max(0, Math.round(rule)));
  return { rule: r, start, n: Math.min(MAX_LINE, Math.max(0, n)), rows: runLine(lineStart(start), r, MAX_LINE), hidden };
}
export const LINE_CHIPS = [30, 90, 110, 184] as const;
/** Reihen 0 bis n als Gitter mit fester Höhe. */
export function toGrid(rows: readonly (readonly number[])[], n: number, h: number): Grid {
  const w = rows[0]!.length;
  const g = emptyGrid(w, h);
  rows.slice(0, n + 1).forEach((row, y) => row.forEach((c, x) => (g.cells[y * w + x] = c)));
  return g;
}
export function lineMessage(v: Tv, s: LineState): Message {
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || s.n === 0) return { text: v.tr('eAsk', { r: s.rule }), tone: 'info' };
  const known = (KNOWN as readonly number[]).includes(s.rule);
  const k = s.rows[s.n]!.reduce((a, b) => a + b, 0);
  // Bei zufälligem Start sehen einige Regeln anders aus als mit einer Startzelle
  const own = known ? v.tr(`e_${s.rule}${s.start === 'zufall' ? 'z' : ''}`) : v.tr(k === 1 ? 'eCount1' : 'eCount', { n: s.n, k, w: LINE_W });
  return { text: `${v.tr('eName', { r: s.rule, b: ruleBits(s.rule) })} ${own}`, tone: known ? 'ok' : 'info' };
}
export function drawLine(v: View, r: Rect, s: LineState): void {
  const wide = !v.compact;
  const n = s.hidden ? 0 : s.n;
  titleRow(v, v.tr('eTitle'), r.w, s.hidden ? '' : v.tr('eRow', { n }));
  const end = footer(v, r, lineMessage(v, s));
  const cols = wide ? 8 : 4;
  const w = (r.w - 16 - 6 * (cols - 1)) / cols;
  const g = v.g;
  const h = 66;
  TRIPLES.forEach((t, i) => {
    const q: Rect = { x: 8 + (i % cols) * (w + 6), y: 30 + Math.floor(i / cols) * (h + 6), w, h };
    const bit = ruleBit(s.rule, 7 - i);
    const c = 18;
    const cx = q.x + q.w / 2;
    g.save();
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.03);
    g.strokeStyle = withAlpha(v.th.text, 0.2);
    g.lineWidth = 1;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.strokeRect(q.x, q.y, q.w, q.h);
    const cell = (x: number, y: number, on: boolean) => {
      g.fillStyle = on ? mainColor(v) : v.th.bg;
      g.fillRect(x, y, c, c);
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.strokeRect(x, y, c, c);
    };
    [...t].forEach((b, k) => cell(cx - 1.5 * c + k * c, q.y + 6, b === '1'));
    cell(cx - c / 2, q.y + 6 + c, bit === 1);
    g.restore();
    text(v, `${t} → ${bit}`, cx, q.y + h - 6, { size: 12, weight: 600, align: 'center' });
    v.hit(`t${7 - i}`, q, `${t} → ${bit}`);
  });
  let y = 30 + (8 / cols) * (h + 6) + 4;
  const chipList = LINE_CHIPS.map((x, i) => ({ id: `k${i}`, label: String(x), active: x === s.rule }));
  if (wide) {
    const pic = drawCells(v, { x: 8, y, w: r.w - 138, h: end - y }, toGrid(s.rows, n, MAX_LINE + 1), { lines: false });
    const x = pic.r.x + pic.r.w + 12;
    stepper(v, { x, y, w: r.w - 8 - x, h: 46 }, v.tr('eRule'), String(s.rule), 'n');
    chips(v, x, y + 52, r.w - 8 - x, chipList, 1);
    if (end - y - 256 > 50) drawTile(v, { x, y: y + 256, w: r.w - 8 - x, h: end - y - 256 }, 'kegelschnecke');
  } else {
    stepper(v, { x: 8, y, w: 112, h: 44 }, v.tr('eRule'), String(s.rule), 'n');
    chips(v, 126, y, r.w - 134, chipList, 4);
    y += 54;
    const pic = drawCells(v, { x: 8, y, w: r.w - 16, h: end - y }, toGrid(s.rows, n, MAX_LINE + 1), { lines: false });
    const ty = pic.r.y + pic.r.h + 12;
    if (end - ty > 80) drawTile(v, { x: 8, y: ty, w: r.w - 16, h: end - ty }, 'kegelschnecke');
  }
}
