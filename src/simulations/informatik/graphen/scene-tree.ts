/** Ansicht „Spannbaum“: mit Kruskal oder Prim Kante für Kante wählen. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { drawGraph, edgeName, names } from './draw-graph';
import { byWeight, candidates, closesCycle, component, costGraph, cyclePath, letter, spanningTree, total, type Graph, type TreeKind } from './graph';
import { badColor, footer, okColor, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TreeView {
  graph: Graph;
  kind: TreeKind;
  /** Reihenfolge der Kanten im fertigen Baum. */
  plan: number[];
  step: number;
  /** Bisher gewählt. */
  chosen: number[];
  wrong: number | null;
  hidden: boolean;
}
export function treeView(seed: number, kind: TreeKind, step: number): Omit<TreeView, 'wrong' | 'hidden'> {
  const graph = costGraph(seed);
  const plan = spanningTree(graph, kind);
  const at = Math.min(step, plan.length);
  return { graph, kind, plan, step: at, chosen: plan.slice(0, at) };
}
/** Kanten, die billiger sind als die nächste, aber einen Kreis schließen würden (Kruskal überspringt sie). */
export function skipped(s: Pick<TreeView, 'graph' | 'chosen' | 'plan' | 'step'>): number[] {
  const next = s.plan[s.step];
  const limit = next === undefined ? Infinity : s.graph.edges[next]!.w;
  return byWeight(s.graph).filter((i) => !s.chosen.includes(i) && s.graph.edges[i]!.w < limit && closesCycle(s.graph, s.chosen, i));
}
export function treeMessage(v: Tv, s: TreeView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { graph, chosen, kind } = s;
  const e = (i: number) => `${edgeName(graph, graph.edges[i]!)} (${graph.edges[i]!.w})`;
  const next = s.plan[s.step];
  if (s.wrong !== null) {
    const x = e(s.wrong);
    if (chosen.includes(s.wrong)) return { text: v.tr('tNoTwice', { x }), tone: 'no' };
    if (closesCycle(graph, chosen, s.wrong)) return { text: v.tr('tNoCycle', { x, a: names(cyclePath(graph, chosen, s.wrong), '–') }), tone: 'no' };
    if (kind === 'prim' && !candidates(graph, chosen, 'prim').includes(s.wrong)) return { text: v.tr('tNoEdge', { x, a: names([...component(graph, chosen, 0)].sort((a, b) => a - b)) }), tone: 'no' };
    return { text: v.tr('tNoCheap', { x }), tone: 'no' };
  }
  if (next === undefined) return { text: v.tr('tDone', { k: chosen.length, s: total(graph, chosen), a: total(graph, byWeight(graph)) }), tone: 'ok' };
  if (!chosen.length) return { text: v.tr(kind === 'kruskal' ? 'tStartKruskal' : 'tStartPrim'), tone: 'info' };
  const last = chosen[chosen.length - 1]!;
  return { text: v.tr(kind === 'kruskal' ? 'tNextKruskal' : 'tNextPrim', { x: e(last), k: s.plan.length - s.step }), tone: 'ok' };
}
export function drawTreeScene(v: View, r: Rect, s: TreeView): void {
  const wide = !v.compact;
  const { graph, chosen, kind } = s;
  const over = s.step >= s.plan.length;
  titleRow(v, v.tr(kind === 'kruskal' ? 'tTitleKruskal' : 'tTitlePrim'), r.w);
  const bottom = footer(v, r, treeMessage(v, s));
  const live = !over && !s.hidden;
  const inTree = component(graph, chosen, 0);
  const passed = s.hidden ? [] : skipped(s);
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? bottom - 34 : 288;
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => {
      const on = !s.hidden && (kind === 'prim' ? inTree.has(k) : chosen.some((i) => graph.edges[i]!.a === k || graph.edges[i]!.b === k));
      return { color: on ? okColor(v) : undefined, thick: on };
    },
    edge: (i) => {
      const on = !s.hidden && chosen.includes(i);
      const bad = s.wrong === i;
      const { a, b } = graph.edges[i]!;
      return {
        color: bad ? badColor(v) : on ? okColor(v) : undefined,
        thick: on || bad,
        faded: over && !on,
        mark: on ? '✓' : bad ? '✗' : '',
        tap: live ? { id: `e-${i}`, label: v.tr('tEdge', { e: `${letter(a)}–${letter(b)}`, w: graph.edges[i]!.w }) } : undefined,
      };
    },
  });
  const nums = [
    { label: v.tr('tCount'), value: s.hidden ? '?' : v.tr('tOf', { k: chosen.length, n: graph.n - 1 }) },
    { label: v.tr('tSum'), value: s.hidden ? '?' : String(total(graph, chosen)), color: okColor(v) },
    { label: v.tr('tAll'), value: String(total(graph, byWeight(graph))) },
  ];
  /** Kanten nach Gewicht mit Zeichen für „gewählt“ und „Kreis“. */
  const list = (x: number, y: number, cols: number, cw: number, lh: number) =>
    byWeight(graph).forEach((i, k) => {
      const e = graph.edges[i]!;
      const on = !s.hidden && chosen.includes(i);
      const no = passed.includes(i);
      const col = on ? okColor(v) : no ? badColor(v) : v.th.muted;
      const per = Math.ceil(graph.edges.length / cols);
      const cx = x + Math.floor(k / per) * cw;
      const cy = y + (k % per) * lh + lh / 2;
      text(v, on ? '✓' : no ? '✗' : '·', cx + 6, cy, { size: 13, weight: 700, align: 'center', base: 'middle', color: col });
      text(v, `${edgeName(graph, e)}`, cx + 18, cy, { size: 13, mono: true, base: 'middle', weight: on ? 700 : 400, color: on ? undefined : v.th.muted });
      text(v, String(e.w), cx + 70, cy, { size: 13, mono: true, align: 'right', base: 'middle', weight: 700, color: on ? undefined : v.th.muted });
    });
  if (!wide) {
    const y = 30 + gh + 8;
    stats(v, { x: 8, y, w: gw, h: 48 }, nums);
    heading(v, v.tr('tList'), 8, y + 66);
    list(8, y + 72, 2, 86, 17);
    drawTile(v, { x: 186, y: y + 58, w: r.w - 194, h: bottom - y - 58 }, 'kabeltrommel');
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  stats(v, { x, y: 34, w, h: 54 }, nums);
  heading(v, v.tr('tList'), x, 108);
  list(x, 114, 1, 90, 17.5);
  // Rechts neben der Kantenliste: Bild, Zeichenerklärung, Erzählung
  drawTile(v, { x: x + 96, y: 100, w: w - 96, h: 66 }, 'kabeltrommel');
  const ly = 172 + paragraph(v, v.tr('tLegend'), x + 96, 172, w - 96, { size: 12, maxLines: 4 }) + 8;
  paragraph(v, v.tr(kind === 'kruskal' ? 'tStoryKruskal' : 'tStoryPrim'), x + 96, ly, w - 96, { size: 12, maxLines: Math.max(1, Math.floor((bottom - ly) / 16)) });
}
