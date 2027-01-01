/** Ansicht „Zeiger umhängen“: Anweisungen in selbst gewählter Reihenfolge ausführen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import { codeIn, MOVES, NONE, type LinkOp, type LinkState, type LinkTask } from './linked';
import { badColor, deepColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { curve, line, nodeBox } from './shapes';
import { drawTile, type ImageKey } from './tiles';

export interface LinkView {
  task: LinkTask;
  state: LinkState;
  hidden: boolean;
}
const TILE: Record<LinkOp, ImageKey> = { mitte: 'karabiner', vorn: 'gueterzug', weg: 'kettenglieder', wegvorn: 'perlenkette' };
const names = (list: readonly number[]) => list.join(', ');

export function linkMessage(v: Tv, s: LinkView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state, task } = s;
  const { data } = state.chain;
  const vars = { w: task.w, v: state.chain.v === NONE ? '' : data[state.chain.v]!, k: state.changes, x: names(state.lost.map((i) => data[i]!)), first: task.list[0]!, out: task.list[task.op === 'weg' ? task.k + 1 : 0] ?? '' };
  if (state.done) return { text: v.tr(state.changes === 1 ? 'lDone1' : 'lDone', vars), tone: 'ok' };
  if (state.loop) return { text: v.tr(state.lost.length ? 'lLoopLost' : 'lLoop', vars), tone: 'no' };
  if (state.lost.length) return { text: v.tr(state.lost.length === 1 ? 'lLost1' : 'lLost', vars), tone: 'no' };
  if (!state.moves) return { text: v.tr(`lAsk_${task.op}`, vars), tone: 'info' };
  const next = MOVES[task.op].find((m) => m.id === state.moves.at(-1));
  return { text: v.tr('lStep', { code: codeIn(next?.code ?? '', v.lang) }), tone: 'info' };
}

function drawChain(v: View, r: Rect, s: LinkView): void {
  const { chain, neu, path, lost } = s.state;
  const n = s.task.list.length;
  panel(v, r);
  const gap = v.compact ? 14 : 24;
  // Links Platz für den Pfeil von start auf einen neuen ersten Knoten
  const left = s.task.op === 'vorn' ? 26 : 0;
  const w = Math.min(96, (r.w - 16 - left - gap * (n - 1)) / n);
  const h = 42;
  const x0 = r.x + (r.w + left - (w * n + gap * (n - 1))) / 2;
  const y1 = r.y + 64;
  const y2 = y1 + h + 42;
  const pos = chain.data.map((_, i): Rect => {
    if (i !== neu) return { x: x0 + i * (w + gap), y: y1, w, h };
    const k = s.task.op === 'mitte' ? s.task.k + 0.5 : 0;
    return { x: Math.min(r.x + r.w - w - 8, x0 + k * (w + gap)), y: y2, w, h };
  });
  // Zeiger start: Schild links oben, Pfeil auf den ersten Knoten
  const sx = r.x + 8;
  const sy = r.y + 10;
  chip(v, { x: sx, y: sy, w: 50, h: 24 }, 'start', { active: true, accent: deepColor(v), size: 13 });
  const purple = deepColor(v);
  if (chain.start === NONE) text(v, '→ None', sx + 56, sy + 13, { size: 13, weight: 700, mono: true, base: 'middle', color: badColor(v) });
  else {
    const t = pos[chain.start]!;
    const from = [sx + 25, sy + 24] as const;
    if (chain.start === neu) curve(v, [sx + 12, sy + 24], [sx + 2, y1 + 20], [sx - 4, t.y + h / 2], [t.x, t.y + h / 2], purple, 2.4);
    else if (chain.start === 0) line(v, from, [Math.max(t.x + 8, sx + 25), t.y], purple, 2.4);
    else curve(v, [sx + 50, sy + 12], [t.x + w * 0.3, sy + 12], [t.x + w * 0.3, sy + 20], [t.x + w * 0.3, t.y], purple, 2.4);
  }
  if (chain.v !== NONE) {
    const t = pos[chain.v]!;
    const vx = t.x + w * 0.62;
    text(v, 'v', vx, y1 - 26, { size: 15, weight: 700, mono: true, align: 'center', color: warmColor(v) });
    line(v, [vx, y1 - 22], [vx, y1 - 1], warmColor(v));
  }
  const mids = chain.data.map((x, i) => {
    const reach = path.includes(i);
    const color = lost.includes(i) ? badColor(v) : i === neu ? okColor(v) : reach ? mainColor(v) : v.th.muted;
    return nodeBox(v, pos[i]!, String(x), { color, none: chain.next[i] === NONE, faded: !reach });
  });
  if (neu !== NONE) {
    // Name neben dem Knoten: rechts, am Rand links
    const b = pos[neu]!;
    const right = b.x + w + 40 < r.x + r.w;
    text(v, codeIn('neu', v.lang), right ? b.x + w + 8 : b.x - 8, b.y + h / 2, { size: 14, weight: 700, mono: true, align: right ? 'left' : 'right', base: 'middle', color: okColor(v) });
  }
  chain.next.forEach((to, i) => {
    if (to === NONE) return;
    const a = mids[i]!;
    const from = pos[i]!;
    const t = pos[to]!;
    const col = path.includes(i) ? mainColor(v) : v.th.muted;
    if (i === to) curve(v, a, [a[0] + 34, from.y + h + 26], [from.x - 4, from.y + h + 26], [from.x + w * 0.3, from.y + h], badColor(v));
    else if (to === neu) {
      // Von der oberen Reihe nach unten; von rechts kommend auf die rechte Seite
      const tx = t.x + w * (from.x > t.x ? 0.75 : 0.3);
      curve(v, a, [a[0], from.y + h + 22], [tx, t.y - 26], [tx, t.y], col);
    } else if (i === neu) {
      const tx = t.x + w * (t.x < from.x ? 0.2 : 0.45);
      curve(v, a, [a[0] + 16, from.y - 22], [tx, t.y + h + 26], [tx, t.y + h], col);
    } else if (to === i + 1) line(v, a, [t.x, a[1]], col);
    else curve(v, a, [a[0] + 10, y1 + h + 40], [t.x + w * 0.3 - 10, y1 + h + 40], [t.x + w * 0.3, y1 + h], col);
  });
}

/** Werte ab `start` als Text. */
function reachText(s: LinkView): string {
  const { chain, path, loop } = s.state;
  return [...path.map((i) => String(chain.data[i])), loop ? '…' : 'None'].join(' → ');
}

export function drawLink(v: View, r: Rect, s: LinkView): void {
  const wide = !v.compact;
  titleRow(v, v.tr(`lTitle_${s.task.op}`), r.w);
  const bottom = footer(v, r, linkMessage(v, s));
  const lw = wide ? 480 : r.w - 16;
  // Breit: die Kette nimmt nur, was die drei Anweisungen übrig lassen
  const h = wide ? Math.min(204, bottom - 204) : 204;
  drawChain(v, { x: 8, y: 32, w: lw, h }, s);
  let y = 32 + h + 8;
  /** Ziel und Werte ab start; `under`: Beschriftung über statt neben dem Wert. */
  const facts = (x: number, y0: number, w: number, under: boolean): number => {
    let yy = y0;
    const list: [string, string, string][] = [
      [v.tr('lGoal'), [...s.state.goal, 'None'].join(' → '), v.th.text],
      [v.tr('lReach'), reachText(s), s.state.done ? okColor(v) : s.state.lost.length || s.state.loop ? badColor(v) : v.th.text],
    ];
    const dx = under ? 0 : 72;
    for (const [label, value, color] of list) {
      text(v, label, x, yy + 14, { size: 12.5, weight: 700, color: v.th.muted });
      if (under) yy += 17;
      const size = under ? 13 : 12.5;
      const lines = wrap(v, value, w - dx, size, 700, true).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, x + dx, yy + 14 + k * 16, { size, weight: 700, mono: true, color }));
      yy += 20 + (lines.length - 1) * 16;
    }
    return yy;
  };
  if (!wide) y = facts(8, y, lw, false) + 4;
  heading(v, v.tr('lHow'), 8, y + 12);
  y += 19;
  const bh = wide ? 42 : 50;
  const off = s.state.done || s.hidden;
  MOVES[s.task.op].forEach((m) => {
    const box: Rect = { x: 8, y, w: lw, h: bh };
    const order = [...s.state.moves].flatMap((x, i) => (x === m.id ? [`${i + 1}.`] : []));
    chip(v, box, '', { active: order.length > 0, disabled: off });
    text(v, codeIn(m.code, v.lang), 22, y + bh / 2 + 1, { size: 15, weight: 700, mono: true, base: 'middle', color: off && !order.length ? v.th.muted : undefined });
    if (order.length) text(v, order.join(' '), 8 + lw - 12, y + bh / 2 + 1, { size: 14, weight: 700, align: 'right', base: 'middle', color: mainColor(v) });
    if (!off) v.hit(`l-${m.id}`, box, v.tr('lTap', { code: codeIn(m.code, v.lang) }));
    y += bh + 5;
  });
  if (wide) {
    const x = lw + 24;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 32, w, h: 150 }, TILE[s.task.op]);
    const fy = facts(x, 188, w, true) + 8;
    paragraph(v, v.tr(`lStory_${s.task.op}`), x, fy, w, { size: 13, maxLines: Math.floor((bottom - fy) / 18) });
  } else if (bottom - y > 50) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, TILE[s.task.op]);
}
