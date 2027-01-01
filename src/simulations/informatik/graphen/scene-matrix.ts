/** Ansicht „Matrix und Liste“: Matrix zum Graphen ausfüllen oder den Graphen zur Matrix zeichnen. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { drawGraph, drawList, drawMatrix, edgeName } from './draw-graph';
import { letter, listEntries, matrix, type Graph } from './graph';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export type Direction = 'matrix' | 'graph';
export interface MatrixView {
  graph: Graph;
  dir: Direction;
  /** Eingetragene Zellen bzw. gezeichnete Kanten. */
  cells: [number, number][];
  pick: number | null;
  /** Falsch angetippte Zelle oder Verbindung. */
  wrong: [number, number] | null;
  hidden: boolean;
}
const has = (cells: readonly (readonly [number, number])[], a: number, b: number) => cells.some(([x, y]) => x === a && y === b);
/** Kante gezeichnet? Ungerichtet zählt jede Richtung. */
export const drawn = (s: Pick<MatrixView, 'graph' | 'cells'>, a: number, b: number): boolean => has(s.cells, a, b) || (!s.graph.directed && has(s.cells, b, a));
/** Noch fehlende Einträge bzw. Kanten. */
export function missing(s: Pick<MatrixView, 'graph' | 'cells' | 'dir'>): number {
  if (s.dir === 'matrix') return listEntries(s.graph) - s.cells.length;
  return s.graph.edges.filter((e) => !drawn(s, e.a, e.b)).length;
}
export function matrixMessage(v: Tv, s: MatrixView): Message {
  const { graph, dir } = s;
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const m = matrix(graph);
  if (s.wrong) {
    const [a, b] = s.wrong;
    const vars = { a: letter(a), b: letter(b) };
    const why = a === b ? 'xNoSelf' : m[b]![a] ? 'xNoTurn' : dir === 'matrix' ? 'xNoEdge' : 'xNoEntry';
    return { text: v.tr(why, vars), tone: 'no' };
  }
  const left = missing(s);
  if (!left) return { text: v.tr(dir === 'graph' ? 'xDoneGraph' : graph.directed ? 'xDoneDir' : 'xDone', { k: listEntries(graph), m: graph.edges.length }), tone: 'ok' };
  if (s.pick !== null) return { text: v.tr(graph.directed ? 'xPickDir' : 'xPick', { a: letter(s.pick) }), tone: 'info' };
  const last = s.cells[s.cells.length - 1];
  if (!last) return { text: v.tr(dir === 'graph' ? 'xStartGraph' : 'xStart'), tone: 'info' };
  const [a, b] = last;
  const half = dir === 'matrix' && !graph.directed && !has(s.cells, b, a);
  return { text: v.tr(half ? 'xHalf' : dir === 'matrix' ? 'xNext' : 'xNextGraph', { a: letter(a), b: letter(b), e: edgeName(graph, { a, b }), k: left }), tone: half ? 'info' : 'ok' };
}
export function drawMatrixScene(v: View, r: Rect, s: MatrixView): void {
  const wide = !v.compact;
  const { graph, dir } = s;
  titleRow(v, v.tr(dir === 'matrix' ? 'xTitle' : 'xTitleGraph'), r.w);
  const bottom = footer(v, r, matrixMessage(v, s));
  const n = graph.n;
  const m = matrix(graph);
  const filling = dir === 'matrix';
  const open = !s.hidden && missing(s) > 0;
  const gw = wide ? 330 : r.w - 16;
  const gy = 30;
  const cw = wide ? Math.min(60, Math.floor((r.w - gw - 40) / (n + 1))) : (r.w - 16) / (n + 1);
  const chh = filling ? (wide ? 50 : 49) : wide ? 34 : 28;
  const head = 26;
  const mh = head + chh * n;
  const gh = wide ? Math.min(270, bottom - 160) : Math.min(230, bottom - gy - mh - 24 - (filling ? 0 : 114));
  const shown: Graph = filling ? graph : { ...graph, edges: graph.edges.filter((e) => drawn(s, e.a, e.b)) };
  drawGraph(v, { x: 8, y: gy, w: gw, h: gh }, shown, {
    node: (k) => ({
      color: s.pick === k ? warmColor(v) : s.wrong?.includes(k) ? badColor(v) : undefined,
      thick: s.pick === k,
      tap: filling || !open ? undefined : { id: `n-${k}`, label: v.tr('xNode', { a: letter(k) }) },
    }),
    edge: () => (filling ? {} : { color: okColor(v) }),
  });
  const mx = wide ? gw + 32 : 8;
  const my = wide ? 46 : gy + gh + 16;
  heading(v, v.tr('mMatrix'), mx, my - 4);
  drawMatrix(
    v,
    mx,
    my,
    { w: cw, h: chh },
    n,
    (i, j) => {
      const x = m[i]![j]!;
      const label = v.tr('xCell', { a: letter(i), b: letter(j) });
      if (!filling) return { text: String(x), color: x ? (drawn(s, i, j) ? okColor(v) : mainColor(v)) : undefined };
      const on = has(s.cells, i, j);
      const bad = s.wrong?.[0] === i && s.wrong[1] === j;
      // Sind alle Kanten eingetragen, stehen überall sonst Nullen
      return { text: on ? '1' : bad ? '✗' : !open && !s.hidden ? '0' : '', color: on ? okColor(v) : bad ? badColor(v) : undefined, tap: open && !on ? { id: `c-${i}${j}`, label } : undefined };
    },
    null,
    head,
  );
  const lines = graph.at.map((_, k) => {
    const known = (filling ? s.cells.filter(([a]) => a === k).map(([, b]) => b) : graph.at.map((__, b) => b).filter((b) => drawn(s, k, b) && m[k]![b])).sort((a, b) => a - b);
    return `${letter(k)}: ${known.map(letter).join(', ')}${missing(s) ? ' …' : ''}`;
  });
  const nums = [
    { label: v.tr('xMem', { n }), value: String(n * n) },
    { label: v.tr('xMemList'), value: s.hidden || missing(s) ? '?' : String(listEntries(graph)) },
  ];
  if (!wide) {
    const y = my + mh + 8;
    if (bottom - y < 60) return;
    heading(v, v.tr('mList'), 8, y + 10);
    drawList(v, 8, y + 16, lines, 17);
    stats(v, { x: 150, y, w: r.w - 158, h: 50 }, nums);
    if (bottom - y > 120) drawTile(v, { x: 150, y: y + 58, w: r.w - 158, h: Math.min(110, bottom - y - 58) }, 'schachbrett');
    return;
  }
  const y = gy + gh + 8;
  heading(v, v.tr('mList'), 8, y + 8);
  drawList(v, 8, y + 14, lines, Math.min(19, Math.floor((bottom - y - 16) / n)));
  if (filling) {
    stats(v, { x: 170, y, w: 170, h: 54 }, nums);
    paragraph(v, v.tr('xRule'), 170, y + 62, 172, { size: 12.5, maxLines: 3 });
    drawTile(v, { x: mx, y: my + mh + 8, w: 110, h: bottom - my - mh - 8 }, 'adressbuch');
    paragraph(v, v.tr('xStory'), mx + 120, my + mh + 8, r.w - mx - 128, { size: 12.5, maxLines: Math.max(1, Math.floor((bottom - my - mh - 8) / 17)) });
    return;
  }
  stats(v, { x: 170, y, w: 170, h: 54 }, nums);
  paragraph(v, v.tr('xRule'), 170, y + 62, 172, { size: 12.5, maxLines: 3 });
  const ty = my + mh + 12;
  drawTile(v, { x: mx, y: ty, w: 170, h: Math.min(150, bottom - ty) }, 'schachbrett');
  paragraph(v, v.tr('xStory'), mx + 182, ty, r.w - mx - 190, { size: 13, maxLines: 8 });
}
