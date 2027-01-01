/** Ansicht „Weg ablesen“: vom Ziel über die Vorgänger zurück zum Start. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { boxes, drawGraph, drawTable } from './draw-graph';
import { dijkstra, edgeBetween, indexOf, letter, names, netGraph, pathTo, type Graph, type Table } from './graph';
import { badColor, codeBox, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { BACK, codeIn } from './programs';
import { drawTile } from './tiles';

export interface BackView {
  graph: Graph;
  table: Table;
  goal: number;
  /** Kürzester Weg vom Start zum Ziel. */
  way: number[];
  /** Bisher angetippt, vom Ziel aus. */
  trail: number[];
  wrong: number | null;
  hidden: boolean;
}
export function backView(seed: number, goal: number, raw: string): Omit<BackView, 'wrong' | 'hidden'> {
  const graph = netGraph(seed);
  const table = dijkstra(graph, 0);
  const way = pathTo(table.prev, goal);
  const back = [...way].reverse();
  const trail = [goal];
  for (const ch of raw) {
    if (indexOf(ch) !== back[trail.length]) break;
    trail.push(indexOf(ch));
  }
  return { graph, table, goal, way, trail };
}
export function backMessage(v: Tv, s: BackView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const last = s.trail[s.trail.length - 1]!;
  const p = s.table.prev[last];
  if (s.wrong !== null) {
    const x = s.wrong;
    const vars = { x: letter(x), k: letter(last), p: letter(p ?? 0) };
    return { text: v.tr(x === last ? 'bNoSelf' : edgeBetween(s.graph, x, last) < 0 ? 'bNoEdge' : 'bNoPrev', vars), tone: 'no' };
  }
  if (last === 0) {
    const parts = s.way.slice(1).map((k, i) => s.graph.edges[edgeBetween(s.graph, s.way[i]!, k)]!.w);
    return { text: v.tr('bDone', { a: names(s.way, '–'), s: parts.join(' + '), d: s.table.dist[s.goal]! }), tone: 'ok' };
  }
  return { text: v.tr(s.trail.length === 1 ? 'bStart' : 'bNext', { k: letter(last) }), tone: 'info' };
}
export function drawBack(v: View, r: Rect, s: BackView): void {
  const wide = !v.compact;
  const { graph, table, trail } = s;
  titleRow(v, v.tr('bTitle', { z: letter(s.goal) }), r.w);
  const bottom = footer(v, r, backMessage(v, s));
  const last = trail[trail.length - 1]!;
  const live = !s.hidden && last !== 0;
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? Math.min(330, bottom - 82) : 196;
  const used = (a: number, b: number) => trail.some((k, i) => i > 0 && ((k === a && trail[i - 1] === b) || (k === b && trail[i - 1] === a)));
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => ({
      color: s.wrong === k ? badColor(v) : k === last && live ? warmColor(v) : trail.includes(k) ? okColor(v) : undefined,
      thick: s.wrong === k || k === last,
      tap: live ? { id: `n-${k}`, label: v.tr('node', { a: letter(k) }) } : undefined,
    }),
    edge: (i) => {
      const on = used(graph.edges[i]!.a, graph.edges[i]!.b);
      return { color: on ? okColor(v) : undefined, thick: on };
    },
  });
  const y = 30 + gh + 10;
  heading(v, v.tr('bPath'), 8, y + 4);
  // Der Weg wächst von rechts nach links: Das Ziel steht ganz rechts
  const shown = [...trail].reverse().map((k) => ({ label: letter(k), color: k === last && live ? warmColor(v) : okColor(v) }));
  boxes(v, 8, y + 10, gw, shown, live || s.hidden ? shown.length : s.way.length);
  const look = { active: live ? last : null, mark: live ? last : null };
  const code = codeIn(BACK, v.lang);
  const line = s.hidden ? 0 : last === 0 ? 6 : trail.length === 1 ? 4 : 5;
  if (!wide) {
    const ty = y + 50;
    const h = drawTable(v, 8, ty, gw, table, look);
    codeBox(v, { x: 8, y: ty + h + 8, w: gw, maxH: bottom - ty - h - 8 }, code, line);
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  const h = drawTable(v, x, 32, w, table, look);
  const ch = codeBox(v, { x, y: 32 + h + 10, w, maxH: 140 }, code, line, '', false);
  const ty = 32 + h + 20 + ch;
  if (bottom - ty > 34) paragraph(v, v.tr('bStory'), x, ty, w, { size: 12.5, maxLines: Math.floor((bottom - ty) / 17) });
  if (bottom - y + 2 >= 70) drawTile(v, { x: 8 + gw - 130, y: y - 2, w: 130, h: bottom - y + 2 }, 'brotkrumen');
}
