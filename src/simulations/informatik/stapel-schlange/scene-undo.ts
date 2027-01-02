/** Ansicht „Rückgängig“: Bild aus Formen, Rückgängig- und Wiederholen-Stapel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { badColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawShape, drawStack } from './shapes';
import { MAX_SHAPES, MAX_UNDO, minClicks, SHAPES, UNDO_JOBS, type UndoJob, type UndoState } from './stack';
import { drawTile } from './tiles';

export interface UndoView {
  job: UndoJob;
  state: UndoState;
  /** Eigene Klicks nach dem Startbild. */
  clicks: number;
  hidden: boolean;
}
export const undoSolved = (s: UndoView): boolean => UNDO_JOBS[s.job].goal !== null && s.clicks > 0 && s.state.done.join('') === UNDO_JOBS[s.job].goal;

export function undoMessage(v: Tv, s: UndoView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state, job } = s;
  if (undoSolved(s)) {
    const best = minClicks(UNDO_JOBS[job].start, UNDO_JOBS[job].goal!);
    return { text: v.tr(s.clicks <= best ? 'uBest' : 'uSolved', { k: s.clicks, b: best }), tone: 'ok' };
  }
  if (state.moves.length >= MAX_UNDO) return { text: v.tr('limit', { k: s.clicks }), tone: 'info' };
  if (!s.clicks) return { text: v.tr(`uAsk_${job}`), tone: 'info' };
  const last = state.moves.at(-1)!;
  if (last === 'u') return { text: v.tr('uUndo', { x: v.tr(`shape_${state.redo.at(-1)}`) }), tone: 'info' };
  if (last === 'r') return { text: v.tr('uRedo', { x: v.tr(`shape_${state.done.at(-1)}`) }), tone: 'info' };
  if (state.dropped.length) return { text: v.tr('uDropped', { k: state.dropped.length }), tone: 'no' };
  return { text: v.tr('uDo', { x: v.tr(`shape_${last}`) }), tone: 'info' };
}

/** Bild: Formen in der Reihenfolge, in der sie gesetzt wurden. */
function picture(v: View, r: Rect, label: string, shapes: string, color?: string): void {
  panel(v, r);
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.strokeStyle = color ?? withAlpha(v.th.text, 0.25);
  g.lineWidth = color ? 2 : 1;
  g.stroke();
  g.restore();
  heading(v, label, r.x + 10, r.y + 17);
  const w = Math.min(56, (r.w - 20) / MAX_SHAPES);
  [...shapes].forEach((id, i) => drawShape(v, id, r.x + 10 + (i + 0.5) * w, r.y + 24 + (r.h - 24) / 2 - 3, Math.min(w * 0.36, (r.h - 34) / 2)));
}

export function drawUndo(v: View, r: Rect, s: UndoView): void {
  const wide = !v.compact;
  const { state } = s;
  const goal = UNDO_JOBS[s.job].goal;
  titleRow(v, v.tr('uTitle'), r.w, v.tr('uClicks', { k: s.clicks }));
  const bottom = footer(v, r, undoMessage(v, s));
  const lw = wide ? 420 : r.w - 16;
  const ph = wide ? 74 : 62;
  let y = 32;
  const half = goal === null ? lw : (lw - 8) / 2;
  picture(v, { x: 8, y, w: half, h: ph }, v.tr('uPicture'), state.done.join(''), undoSolved(s) ? okColor(v) : undefined);
  if (goal !== null) picture(v, { x: 16 + half, y, w: half, h: ph }, v.tr('uGoal'), goal);
  y += ph + 8;
  const off = s.hidden;
  const cw = (lw - 18) / 4;
  [...SHAPES].forEach((id, i) => {
    const b: Rect = { x: 8 + i * (cw + 6), y, w: cw, h: 50 };
    const can = !off && state.done.length < MAX_SHAPES;
    chip(v, b, '', { disabled: !can });
    drawShape(v, id, b.x + b.w / 2, b.y + 25, 13, !can);
    if (can) v.hit(`u-${id}`, b, v.tr('uTapDo', { x: v.tr(`shape_${id}`) }));
  });
  y += 56;
  const bw = (lw - 6) / 2;
  (
    [
      ['u', 'uBtnUndo', state.done.length > 0],
      ['r', 'uBtnRedo', state.redo.length > 0],
    ] as const
  ).forEach(([id, key, has], i) => {
    const b: Rect = { x: 8 + i * (bw + 6), y, w: bw, h: 50 };
    const can = has && !off;
    chip(v, b, v.tr(key), { disabled: !can, active: can, accent: i ? warmColor(v) : mainColor(v) });
    if (can) v.hit(`u-${id}`, b, v.tr(key));
  });
  y += 60;
  const sw = wide ? 130 : 110;
  (
    [
      ['uStackU', state.done, mainColor(v)],
      ['uStackR', state.redo, warmColor(v)],
    ] as const
  ).forEach(([key, list, color], i) => {
    const cx = 8 + i * (bw + 6) + bw / 2;
    text(v, v.tr(key), cx, y + 12, { size: 12.5, weight: 700, align: 'center', color });
    const box: Rect = { x: cx - sw / 2, y: y + 20, w: sw, h: bottom - y - 20 };
    drawStack(
      v,
      box,
      list.map(() => ({ label: '', color })),
      MAX_SHAPES,
    );
    const h = (box.h - 4) / MAX_SHAPES;
    list.forEach((id, k) => drawShape(v, id, cx, box.y + box.h - 3 - (k + 0.5) * h, h * 0.32));
    if (!list.length) text(v, v.tr('uEmpty'), cx, box.y + box.h - 12, { size: 12, align: 'center', color: i && state.dropped.length ? badColor(v) : v.th.muted });
  });
  if (!wide) return;
  const x = lw + 26;
  const w = r.w - x - 8;
  drawTile(v, { x, y: 32, w, h: 190 }, s.job === 'erste' ? 'zauberwuerfel' : 'radiergummi');
  paragraph(v, v.tr(s.hidden ? 'thinkFirst' : 'uStory'), x, 232, w, { size: 13.5, maxLines: Math.floor((bottom - 232) / 19) });
}
