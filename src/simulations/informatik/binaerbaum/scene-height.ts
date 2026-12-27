/** Ansicht „Höhe“: Reihenfolge für die Werte 1 bis 7 wählen und die Form des Baums beobachten. */
import { type Rect } from '../../../sim-core';
import { chip, heading, paragraph, type View } from './common';
import { drawTree, valueRow } from './draw-tree';
import { footer, mainColor, okColor, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { ALL_ORDERS, bestHeight, build, height, KEYS, ORDERS_WITH_HEIGHT, reachable, type Goal } from './tree';

export interface HeightView {
  order: readonly number[];
  goal: Goal;
  hidden: boolean;
}
export function heightMessage(v: Tv, s: HeightView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { order, goal } = s;
  const h = height(build(order));
  if (!reachable(order, goal)) return { text: v.tr(order.length < KEYS ? `hLost_${goal}` : `hMiss_${goal}`, { x: order.at(-1)!, h }), tone: 'no' };
  if (order.length === KEYS) return { text: v.tr(h === bestHeight(KEYS) ? 'hFlat' : h === KEYS ? 'hChain' : 'hMid', { h, k: ORDERS_WITH_HEIGHT[h]!, a: v.fmt.num(ALL_ORDERS) }), tone: 'ok' };
  if (!order.length) return { text: v.tr(`hAsk_${goal}`), tone: 'info' };
  return { text: v.tr('hNext', { x: order.at(-1)!, h, k: KEYS - order.length }), tone: 'info' };
}

export function drawHeight(v: View, r: Rect, s: HeightView): void {
  const wide = !v.compact;
  const { order } = s;
  const tree = build(order);
  titleRow(v, v.tr('hTitle'), r.w);
  const bottom = footer(v, r, heightMessage(v, s));
  const lw = wide ? 470 : r.w - 16;
  heading(v, v.tr('hPick'), 8, 43);
  const bw = (lw - 6 * 6) / KEYS;
  for (let i = 0; i < KEYS; i++) {
    const x = i + 1;
    const b: Rect = { x: 8 + i * (bw + 6), y: 50, w: bw, h: 50 };
    const used = order.includes(x);
    chip(v, b, String(x), { size: 16, disabled: used || s.hidden, active: !used && !s.hidden });
    if (!used && !s.hidden) v.hit(`h-${x}`, { x: b.x - 3, y: b.y, w: bw + 6, h: b.h }, v.tr('hTap', { x }));
  }
  const top = 108;
  const extra = wide ? 0 : 56 + 34;
  drawTree(v, { x: 8, y: top, w: lw, h: bottom - top - extra }, tree, {
    room: KEYS,
    levels: Math.max(3, height(tree)),
    ruler: (i) => String(i),
    slot: order.length ? undefined : () => ({ label: '?' }),
    look: (p) => ({ color: p.length + 1 === height(tree) && order.length > 1 ? okColor(v) : mainColor(v) }),
  });
  // Handy: Unter einem flachen Baum ist Platz für das Bild
  const free = bottom - extra - (top + Math.max(3, height(tree)) * 70);
  if (!wide && free > 70) drawTile(v, { x: 8, y: bottom - extra - free + 4, w: lw, h: free - 8 }, 'mobile');
  const nums = [
    { label: v.tr('hHeight'), value: String(height(tree)), color: okColor(v) },
    { label: v.tr('hBest', { n: order.length }), value: String(bestHeight(order.length)) },
    { label: v.tr('hWorst', { n: order.length }), value: String(order.length) },
  ];
  const row = (x: number, y: number, w: number) =>
    valueRow(
      v,
      { x, y, w },
      Array.from({ length: KEYS }, (_, i) => ({ label: order[i] === undefined ? '' : String(order[i]), open: order[i] === undefined, color: order[i] === undefined ? undefined : mainColor(v) })),
      40,
    );
  if (!wide) {
    row(8, bottom - extra + 4, lw);
    stats(v, { x: 8, y: bottom - 50, w: lw, h: 50 }, nums);
    return;
  }
  const x = lw + 24;
  const w = r.w - x - 8;
  heading(v, v.tr('hOrder'), x, 43);
  row(x, 52, w);
  stats(v, { x, y: 92, w, h: 62 }, nums);
  const chain = order.length > 2 && height(tree) === order.length;
  drawTile(v, { x, y: 164, w, h: 120 }, chain ? 'kettenglieder' : 'mobile');
  paragraph(v, v.tr(chain ? 'hStoryChain' : 'hStory'), x, 292, w, { size: 13, maxLines: Math.floor((bottom - 292) / 18) });
}
