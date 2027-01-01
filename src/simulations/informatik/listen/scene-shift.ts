/** Ansicht „Einfügen im Feld“: Werte einzeln verschieben, Zahl der Verschiebungen vorhersagen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, type View } from './common';
import { canShift, SHIFT_CODE, shiftsNeeded, type ShiftState, type ShiftTask } from './field';
import { badColor, codeBox, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { cellRow, curve, marker, type CellLook } from './shapes';
import { drawTile } from './tiles';

export interface ShiftView {
  task: ShiftTask;
  state: ShiftState;
  /** Zuletzt gespielter Zug. */
  lastMove: string;
  guess: number | null;
  hidden: boolean;
}
const need = (s: ShiftView): number => shiftsNeeded({ ...s.task, n: s.task.list.length });

/** Vier Zahlen zur Auswahl, aufsteigend; die richtige ist immer dabei. */
export function guessOptions(t: ShiftTask): number[] {
  const n = t.list.length;
  const right = shiftsNeeded({ ...t, n });
  const out = new Set([right]);
  for (const x of [t.p, 1, n, right + 1, right + 2, right + 3]) if (out.size < 4 && x >= 0) out.add(x);
  return [...out].sort((a, b) => a - b);
}

export function shiftMessage(v: Tv, s: ShiftView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { task: t, state } = s;
  const k = need(s);
  const vars = { p: t.p, w: t.w, x: t.list[t.p] ?? '', n: t.list.length, k, lost: state.lost ?? '', m: state.moves };
  if (state.lost !== null) return { text: v.tr('sLost', vars), tone: 'no' };
  if (state.done) {
    const g = s.guess === null ? '' : ` ${v.tr(s.guess === k ? 'sGuessYes' : 'sGuessNo', { g: s.guess })}`;
    return { text: v.tr(k === 1 ? `sDone1_${t.op}` : `sDone_${t.op}`, vars) + g, tone: 'ok' };
  }
  if (s.guess === null && !state.moves) return { text: v.tr(`sAsk_${t.op}`, vars), tone: 'info' };
  if (state.next === null) return { text: v.tr('sWrite', vars), tone: 'info' };
  if (!state.moves) return { text: v.tr(`sStart_${t.op}`, vars), tone: 'info' };
  return { text: v.tr('sGo', { ...vars, last: state.last ?? '' }), tone: 'info' };
}

export function drawShift(v: View, r: Rect, s: ShiftView): void {
  const wide = !v.compact;
  const { task: t, state } = s;
  titleRow(v, v.tr(`sTitle_${t.op}`, { p: t.p, w: t.w }), r.w);
  const bottom = footer(v, r, shiftMessage(v, s));
  const fresh = state.done && t.op === 'ein' ? t.p : null;
  const looks: CellLook[] = state.cells.map((x, i) => {
    const stale = i >= state.n && !(t.op === 'ein' && !state.done && i === t.list.length && x !== null);
    const color = state.lost !== null && i === state.last ? badColor(v) : i === fresh ? okColor(v) : i === state.last ? mainColor(v) : undefined;
    return {
      value: x === null ? '' : String(x),
      stale: stale || x === null,
      color,
      thick: color !== undefined,
      tap: canShift(t, i) && !state.done && state.lost === null && !s.hidden ? { id: `s-${i}`, label: v.tr(`sTap_${t.op}`, { i, x: x ?? '' }) } : undefined,
    };
  });
  const y0 = 82;
  const boxes = cellRow(v, { x: 8, y: y0, w: r.w - 16, h: wide ? 78 : 74 }, looks);
  const at = boxes[t.p]!;
  marker(v, at.x + at.w / 2, y0 - 2, 'p', warmColor(v));
  // Bogen zeigt den letzten Zug
  if (/^\d$/.test(s.lastMove)) {
    const a = boxes[Number(s.lastMove)]!;
    const b = boxes[Number(s.lastMove) + (t.op === 'ein' ? 1 : -1)]!;
    const side = (b.x > a.x ? 1 : -1) * a.w * 0.22;
    const [xa, xb] = [a.x + a.w / 2 + side, b.x + b.w / 2 + (b === at ? -side : 0)];
    curve(v, [xa, y0 - 2], [xa, y0 - 22], [xb, y0 - 22], [xb, y0 - 1], mainColor(v), 2.4);
  }
  let y = y0 + (wide ? 78 : 74) + 10;
  const write = (box: Rect) => {
    chip(v, box, v.tr('sWriteBtn', { p: t.p, w: t.w }), { active: state.next === null && !state.done, accent: okColor(v), disabled: state.done || state.lost !== null });
    if (!state.done && state.lost === null && !s.hidden) v.hit('s-w', box, v.tr('sWriteTap', { p: t.p, w: t.w }));
  };
  const items = [
    { label: v.tr('sN'), value: String(state.n) },
    { label: v.tr('sMoves'), value: String(state.moves), color: mainColor(v) },
    { label: v.tr('sGuess'), value: s.guess === null ? '?' : String(s.guess) },
  ];
  const ask = (x: number, w: number) => {
    heading(v, v.tr('sQuestion'), x, y + 12);
    const list = guessOptions(t);
    const cw = (w - 18) / list.length;
    list.forEach((k, i) => {
      const box: Rect = { x: x + i * (cw + 6), y: y + 20, w: cw, h: 50 };
      const mark = state.done && s.guess !== null ? (k === need(s) ? 'ok' : k === s.guess ? 'no' : null) : null;
      chip(v, box, String(k), { active: s.guess === k, mark, size: 16 });
      if (!state.done && !state.moves) v.hit(`g-${k}`, box, v.tr('sGuessTap', { k }));
    });
    y += 80;
  };
  const code = SHIFT_CODE[t.op].join('\n');
  const line = s.lastMove === 'w' ? 5 : s.lastMove ? 3 : 0;
  if (wide) {
    const lw = 372;
    ask(8, lw);
    stats(v, { x: 8, y, w: lw, h: 56 }, items);
    y += 66;
    if (t.op === 'ein') {
      write({ x: 8, y, w: lw, h: 46 });
      y += 54;
    }
    const x = lw + 22;
    const w = r.w - x - 8;
    const cy = y0 + 88;
    const ch = codeBox(v, { x, y: cy, w, maxH: 150 }, code, line);
    const ty = cy + ch + 10;
    const story = v.tr(`sStory_${t.op}`);
    const used = paragraph(v, story, x, ty, w, { size: 13, maxLines: Math.floor((bottom - ty) / 18) });
    if (bottom - ty - used > 52) drawTile(v, { x, y: ty + used + 6, w, h: bottom - ty - used - 6 }, 'buecherregal');
    return;
  }
  ask(8, r.w - 16);
  if (t.op === 'ein') {
    write({ x: 8, y, w: r.w - 16, h: 50 });
    y += 58;
  }
  stats(v, { x: 8, y, w: r.w - 16, h: 52 }, items);
  y += 60;
  const ch = codeBox(v, { x: 8, y, w: r.w - 16, maxH: bottom - y }, code, line);
  y += ch + 8;
  if (bottom - y > 70) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, 'buecherregal');
}
