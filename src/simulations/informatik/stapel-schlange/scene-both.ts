/** Ansicht „Stapel und Schlange“: dieselben Werte in beide legen und herausnehmen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import { footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawQueue, drawStack, type Item } from './shapes';
import { CAP, MAX_BOTH, type Both } from './stack';
import { drawTile } from './tiles';

export interface BothView {
  state: Both;
  /** Angetippter Wert, der nicht dran ist: s oder q und Platz. */
  wrong: { where: 's' | 'q'; i: number } | null;
  hidden: boolean;
}

export function bothMessage(v: Tv, s: BothView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state: b, wrong } = s;
  if (wrong) {
    const list = wrong.where === 's' ? b.stack : b.queue;
    const k = wrong.where === 's' ? list.length - 1 - wrong.i : wrong.i;
    return { text: v.tr(wrong.where === 's' ? 'gNotTop' : 'gNotFront', { x: list[wrong.i] ?? '', k }), tone: 'no' };
  }
  if (b.moves.length >= MAX_BOTH) return { text: v.tr('limit', { k: MAX_BOTH }), tone: 'info' };
  const last = b.moves.at(-1);
  if (!b.moves) return { text: v.tr('gEmpty'), tone: 'info' };
  if (last === 'h') return { text: v.tr(b.stack.length >= CAP || b.queue.length >= CAP ? 'gFull' : 'gPut', { x: b.stack.at(-1) ?? '' }), tone: 'info' };
  if (last === 's') return { text: v.tr('gPop', { x: b.fromStack.at(-1)! }), tone: 'ok' };
  return { text: v.tr('gDequeue', { x: b.fromQueue.at(-1)! }), tone: 'ok' };
}

export function drawBoth(v: View, r: Rect, s: BothView): void {
  const wide = !v.compact;
  const { state: b } = s;
  titleRow(v, v.tr('gTitle'), r.w);
  const bottom = footer(v, r, bothMessage(v, s));
  const items = (list: readonly number[], where: 's' | 'q'): Item[] =>
    list.map((x, i) => {
      const bad = s.wrong?.where === where && s.wrong.i === i;
      return {
        label: String(x),
        color: bad ? v.th.series[1] : where === 's' ? mainColor(v) : warmColor(v),
        thick: bad,
        tap: s.hidden ? undefined : { id: `${where}-${i}`, label: v.tr(where === 's' ? 'gTapS' : 'gTapQ', { x }) },
      };
    });
  const full = b.stack.length >= CAP || b.queue.length >= CAP;
  const put = (box: Rect) => {
    chip(v, box, v.tr('gPutBtn', { x: b.next }), { active: !full, accent: okColor(v), disabled: full, size: 14 });
    if (!full && !s.hidden) v.hit('h', box, v.tr('gPutBtn', { x: b.next }));
  };
  const out = (key: string, list: readonly number[], x: number, y: number, w: number, color: string) => {
    heading(v, v.tr(key), x, y + 12);
    const lines = wrap(v, list.length ? list.join(', ') : '–', w, 15, 700, true).slice(-2);
    lines.forEach((ln, k) => text(v, ln, x, y + 33 + k * 18, { size: 15, weight: 700, mono: true, color }));
  };
  if (wide) {
    put({ x: 8, y: 34, w: 330, h: 46 });
    const sh = bottom - 122;
    heading(v, v.tr('gStack'), 8, 102, mainColor(v));
    drawStack(v, { x: 20, y: 116, w: 130, h: sh }, items(b.stack, 's'), CAP);
    text(v, v.tr('gTop'), 158, 126, { size: 12, color: v.th.muted });
    out('gOutS', b.fromStack, 168, 150, 140, mainColor(v));
    drawTile(v, { x: 166, y: 214, w: 140, h: bottom - 220 }, 'tellerstapel');
    const x = 340;
    const w = r.w - x - 8;
    heading(v, v.tr('gQueue'), x, 102, warmColor(v));
    drawQueue(v, { x, y: 116, w, h: 64 }, items(b.queue, 'q'), CAP);
    text(v, v.tr('gFront'), x, 197, { size: 12, color: v.th.muted });
    text(v, v.tr('gBack'), x + w, 197, { size: 12, align: 'right', color: v.th.muted });
    out('gOutQ', b.fromQueue, x, 208, w, warmColor(v));
    drawTile(v, { x, y: 272, w: 170, h: bottom - 278 }, 'kassenband');
    paragraph(v, v.tr(s.hidden ? 'thinkFirst' : 'gStory'), x + 184, 272, w - 184, { size: 13, maxLines: Math.floor((bottom - 272) / 18) });
    return;
  }
  put({ x: 8, y: 30, w: r.w - 16, h: 50 });
  const qy = bottom - 84;
  const sh = qy - 118;
  heading(v, v.tr('gStack'), 8, 98, mainColor(v));
  drawStack(v, { x: 8, y: 106, w: 120, h: sh }, items(b.stack, 's'), CAP);
  const x = 142;
  out('gOutS', b.fromStack, x, 104, r.w - x - 8, mainColor(v));
  out('gOutQ', b.fromQueue, x, 164, r.w - x - 8, warmColor(v));
  if (sh > 190) drawTile(v, { x, y: 230, w: r.w - x - 8, h: sh - 126 }, 'tellerstapel');
  heading(v, v.tr('gQueue'), 8, qy + 2, warmColor(v));
  drawQueue(v, { x: 8, y: qy + 9, w: r.w - 16, h: 56 }, items(b.queue, 'q'), CAP);
  text(v, v.tr('gFront'), 8, qy + 79, { size: 12, color: v.th.muted });
  text(v, v.tr('gBack'), r.w - 8, qy + 79, { size: 12, align: 'right', color: v.th.muted });
}
