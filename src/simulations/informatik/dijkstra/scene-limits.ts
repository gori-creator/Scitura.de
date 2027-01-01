/** Ansicht „Grenzen“: negative Kante, Vorhersage und der Trick mit dem Zuschlag. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { distText, drawGraph, drawTable } from './draw-graph';
import { dijkstra, names, negativeGraph, negativeResult, surcharge } from './graph';
import { badColor, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export type Guess = '' | 'j' | 'n';
export interface LimitsView {
  w: number;
  plus: boolean;
  guess: Guess;
  hidden: boolean;
}
export function limitsMessage(v: Tv, s: LimitsView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const add = s.plus ? surcharge(s.w) : 0;
  if (!s.guess) return { text: v.tr(add ? 'kAskPlus' : 'kAsk', { z: add }), tone: 'info' };
  const res = negativeResult(s.w, s.plus);
  const right = (s.guess === 'j') === res.ok;
  const vars = { a: names(res.found, '–'), s: distText(res.sum), b: names(res.best, '–'), t: distText(res.bestSum), z: add };
  const why = res.ok ? (s.w < 0 ? 'kOkNeg' : 'kOkPos') : add ? 'kBadPlus' : 'kBad';
  return { text: `${v.tr(right ? 'kRight' : 'kWrong')} ${v.tr(why, vars)}`, tone: right ? 'ok' : 'no' };
}
export function drawLimits(v: View, r: Rect, s: LimitsView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('kTitle'), r.w);
  const bottom = footer(v, r, limitsMessage(v, s));
  const add = s.plus ? surcharge(s.w) : 0;
  const graph = negativeGraph(s.w, add);
  const res = negativeResult(s.w, s.plus);
  const open = !s.hidden && s.guess !== '';
  const table = dijkstra(graph, 0);
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? Math.min(262, bottom - 150) : 206;
  const on = (way: readonly number[], a: number, b: number) => way.some((k, i) => i > 0 && k === b && way[i - 1] === a);
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    foot: 14,
    node: (k) => ({ note: k === 0 ? v.tr('nFrom') : k === 3 ? v.tr('nTo') : undefined, color: k === 0 || k === 3 ? okColor(v) : undefined, thick: k === 0 || k === 3 }),
    edge: (i) => {
      const { a, b, w } = graph.edges[i]!;
      const best = open && on(res.best, a, b);
      const found = open && on(res.found, a, b);
      return { color: best ? okColor(v) : found ? badColor(v) : w < 0 ? badColor(v) : undefined, thick: best || found, dashed: found && !best };
    },
  });
  const y = 30 + gh + 8;
  heading(v, v.tr('kQuestion'), 8, y + 10);
  const bw = (gw - 8) / 2;
  (['j', 'n'] as const).forEach((id, i) => {
    const b: Rect = { x: 8 + i * (bw + 8), y: y + 18, w: bw, h: wide ? 44 : 50 };
    const label = v.tr(id === 'j' ? 'kYes' : 'kNo');
    const right = (id === 'j') === res.ok;
    chip(v, b, label, { active: open && s.guess === id, accent: right ? okColor(v) : badColor(v), mark: open && s.guess === id ? (right ? 'ok' : 'no') : null, size: 13.5 });
    if (!s.hidden) v.hit(`k-${id}`, b, label);
  });
  /** Gefundener und bester Weg mit ihren echten Summen. */
  const lines = (x: number, ly: number) => {
    const rows: [string, string, string][] = [
      ['kFound', open ? names(res.found, '–') : '?', open ? distText(res.sum) : '?'],
      ['kBest', open ? names(res.best, '–') : '?', open ? distText(res.bestSum) : '?'],
    ];
    rows.forEach(([key, a, d], i) => {
      text(v, `${v.tr(key)}:`, x, ly + i * 22, { size: 13, base: 'middle', color: v.th.muted });
      text(v, `${a}  =  ${d}`, x + 124, ly + i * 22, { size: 14, weight: 700, mono: true, base: 'middle', color: open && i === 0 && !res.ok ? badColor(v) : undefined });
    });
  };
  lines(8, y + (wide ? 80 : 88));
  if (!wide) {
    const ty = y + 124;
    drawTable(v, 8, ty, gw, table, { hidden: !open });
    const iy = ty + 108;
    if (bottom - iy > 44) drawTile(v, { x: 8, y: iy, w: gw, h: bottom - iy }, 'gutschein');
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  heading(v, v.tr('kTable'), x, 42);
  const h = drawTable(v, x, 46, w, table, { hidden: !open });
  drawTile(v, { x, y: 56 + h, w, h: 118 }, 'gutschein');
  const ty = 182 + h;
  paragraph(v, v.tr(!open ? 'kStory' : s.plus ? 'kStoryPlus' : 'kStoryOpen'), x, ty, w, { size: 13, maxLines: Math.max(1, Math.floor((bottom - ty) / 18)) });
}
