/** Ansicht „Muster zeichnen“: Startfeld 7 × 7 antippen und verfolgen, was daraus wird. */
import type { Rect } from '../../../sim-core';
import { heading, type View } from './common';
import { decodeCells, EDIT, fateOf, MAX_DRAW, runOpen, windowOf, type Fate, type Grid } from './model';
import { drawCells, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { shiftText } from './scene-life';

export interface DrawState {
  start: Grid;
  n: number;
  list: readonly ReadonlySet<number>[];
  fate: Fate;
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ oder „Abspielen“ versucht. */
  held?: boolean;
}
let memo: { key: string; list: Set<number>[]; fate: Fate } | null = null;
export function drawState(code: string, n: number, hidden = false): DrawState {
  const start = decodeCells(code);
  if (memo?.key !== code) {
    const list = runOpen(start);
    memo = { key: code, list, fate: fateOf(list) };
  }
  return { start, n: Math.min(MAX_DRAW, Math.max(0, n)), list: memo.list, fate: memo.fate, hidden };
}
/** Einordnung als Satz. */
export function fateText(v: Tv, f: Fate): string {
  if (f.kind === 'blinkt') return v.tr('fBlinkt', { t: f.at, p: f.period });
  if (f.kind === 'wandert') return v.tr('fWandert', { p: f.period, s: shiftText(v, f.dx, f.dy) });
  if (f.kind === 'still' && f.at === 0) return v.tr('fStill0');
  return v.tr(`f_${f.kind}`, { t: f.at });
}
export function drawMessage(v: Tv, s: DrawState): Message {
  if (s.fate.kind === 'leer') return { text: v.tr('f_leer'), tone: 'info' };
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || s.n === 0) return { text: v.tr('zAsk'), tone: 'info' };
  const k = s.list[s.n]!.size;
  return { text: `${v.tr(k === 1 ? 'gLineOne' : 'gLine', { n: s.n, k })} ${fateText(v, s.fate)}`, tone: s.fate.kind === 'offen' ? 'info' : 'ok' };
}
export function drawDraw(v: View, r: Rect, s: DrawState): void {
  const wide = !v.compact;
  const n = s.hidden ? 0 : s.n;
  titleRow(v, v.tr('zTitle'), r.w, s.hidden ? '' : v.tr('gen', { n }));
  const end = footer(v, r, drawMessage(v, s));
  heading(v, v.tr('zStart'), 8, 46);
  const edit = drawCells(v, { x: 8, y: 54, w: wide ? 322 : r.w - 16, h: 322 }, s.start, { color: okColor(v) });
  for (let i = 0; i < EDIT * EDIT; i++) {
    const [x, y] = [i % EDIT, Math.floor(i / EDIT)];
    v.hit(`z${i}`, { x: edit.r.x + x * edit.c, y: edit.r.y + y * edit.c, w: edit.c, h: edit.c }, v.tr('zCell', { x: x + 1, y: y + 1, s: v.tr(s.start.cells[i] ? 'on' : 'off') }));
  }
  const area: Rect = wide ? { x: 348, y: 54, w: r.w - 356, h: end - 54 } : { x: 8, y: edit.r.y + edit.r.h + 24, w: r.w - 16, h: end - edit.r.y - edit.r.h - 24 };
  heading(v, v.tr('zWorld', { n }), area.x, area.y - 8);
  const world = drawCells(v, area, windowOf(s.list[n]!));
  // Rahmen: Lage des Startfelds im Ausschnitt
  const g = v.g;
  g.save();
  g.strokeStyle = okColor(v);
  g.setLineDash([4, 4]);
  g.lineWidth = 1.5;
  g.strokeRect(world.r.x + 11 * world.c, world.r.y + 9 * world.c, EDIT * world.c, EDIT * world.c);
  g.restore();
}
