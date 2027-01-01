/** Ansicht „Tabelle“: Dijkstra Schritt für Schritt; auswählen, prüfen, eintragen oder lassen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { boxes, distText, drawGraph, drawTable } from './draw-graph';
import { dijkstraSteps, letter, neighbours, netGraph, queueOf, tableAt, type Graph, type Step, type Table } from './graph';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TableView {
  graph: Graph;
  steps: Step[];
  step: number;
  table: Table;
  /** Falscher Versuch: Knoten, „eintragen“ oder „lassen“. */
  wrong: number | 'take' | 'keep' | null;
  hidden: boolean;
}
export function tableView(seed: number, step: number): Omit<TableView, 'wrong' | 'hidden'> {
  const graph = netGraph(seed);
  const steps = dijkstraSteps(graph, 0);
  const at = Math.min(step, steps.length);
  return { graph, steps, step: at, table: tableAt(graph, 0, steps, at) };
}
const sum = (s: Extract<Step, { act: 'relax' }>, t: Table) => ({ k: letter(s.from), x: letter(s.to), d: t.dist[s.from]!, w: s.alt - t.dist[s.from]!, s: s.alt, o: distText(s.old) });

export function tableMessage(v: Tv, s: TableView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { table: t, steps } = s;
  const next = steps[s.step];
  if (!next) return { text: v.tr('tDone', { a: t.order.map(letter).join(', ') }), tone: 'ok' };
  const best = queueOf(t)[0]!;
  if (s.wrong !== null) {
    if (next.act === 'relax') return { text: v.tr(next.better ? 'tNoKeep' : 'tNoTake', sum(next, t)), tone: 'no' };
    const x = Number(s.wrong);
    const vars = { x: letter(x), k: letter(best), d: distText(t.dist[x]!), m: t.dist[best]! };
    return { text: v.tr(t.done[x] ? 'tNoDone' : t.dist[x] === Infinity ? 'tNoReach' : 'tNoMin', vars), tone: 'no' };
  }
  const last = steps[s.step - 1];
  if (next.act === 'relax') return { text: v.tr(next.old === Infinity ? 'tAskNew' : 'tAsk', sum(next, t)), tone: 'info' };
  if (!last) return { text: v.tr('tStart'), tone: 'info' };
  return { text: v.tr('tPick', { k: letter(t.order[t.order.length - 1]!) }), tone: 'info' };
}
export function drawTableScene(v: View, r: Rect, s: TableView): void {
  const wide = !v.compact;
  const { graph, table: t, steps } = s;
  const next = steps[s.step];
  titleRow(v, v.tr('tTitle'), r.w, wide ? v.tr('tStep', { k: s.step, n: steps.length }) : '');
  const bottom = footer(v, r, tableMessage(v, s));
  const live = !s.hidden && next !== undefined;
  const relax = live && next.act === 'relax' ? next : null;
  const gw = wide ? 462 : r.w - 16;
  // Breit: Rechnung und Knöpfe müssen unter dem Graphen noch über die Meldung passen
  const gh = wide ? Math.min(300, bottom - 82) : 240;
  const btnH = wide ? 44 : 50;
  const current = t.order[t.order.length - 1];
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => {
      const bad = live && s.wrong === k;
      const now = !!relax && k === relax.from;
      return {
        color: bad ? badColor(v) : now ? warmColor(v) : !s.hidden && t.done[k] ? okColor(v) : undefined,
        thick: bad || now || (!!relax && k === relax.to),
        badge: s.hidden || t.dist[k] === Infinity ? undefined : distText(t.dist[k]!),
        badgeColor: t.done[k] ? okColor(v) : mainColor(v),
        tap: live && !relax ? { id: `n-${k}`, label: v.tr('node', { a: letter(k) }) } : undefined,
      };
    },
    edge: (i) => {
      const { a, b } = graph.edges[i]!;
      const tree = !s.hidden && (t.prev[a] === b || t.prev[b] === a);
      const now = !!relax && ((relax.from === a && relax.to === b) || (relax.from === b && relax.to === a));
      return { color: now ? warmColor(v) : tree ? okColor(v) : undefined, thick: tree || now };
    },
  });
  // Rechnung und Knöpfe
  const y = 30 + gh + 2;
  const line = relax ? v.tr('tCalc', sum(relax, t)) : live ? v.tr('tWhich') : '';
  if (line) text(v, line, 8, y + 14, { size: wide ? 15 : 13.5, weight: 700, color: relax ? warmColor(v) : undefined });
  const bw = (gw - 8) / 2;
  (['take', 'keep'] as const).forEach((id, i) => {
    const b: Rect = { x: 8 + i * (bw + 8), y: y + 24, w: bw, h: btnH };
    const label = id === 'keep' ? v.tr('tKeep') : relax ? v.tr('tTake', { s: relax.alt }) : v.tr('tTake0');
    chip(v, b, label, { disabled: !relax, active: !!relax && s.wrong === id, accent: badColor(v), size: 13.5 });
    if (relax) v.hit(`r-${id}`, b, label);
  });
  const queue = s.hidden ? [] : queueOf(t);
  const drawQueue = (x: number, qy: number, w: number) => {
    heading(v, v.tr('tQueue'), x, qy + 10);
    boxes(
      v,
      x,
      qy + 16,
      w,
      queue.map((k, i) => ({ label: letter(k), sub: distText(t.dist[k]!), color: i ? undefined : warmColor(v) })),
      7,
      36,
    );
  };
  if (!wide) {
    const ty = y + 82;
    const h = drawTable(v, 8, ty, gw, t, { hidden: s.hidden, active: relax?.from, focus: relax?.to });
    drawQueue(8, ty + h + 2, gw);
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  const h = drawTable(v, x, 32, w, t, { hidden: s.hidden, active: relax?.from, focus: relax?.to });
  drawQueue(x, 32 + h + 6, w);
  const ty = 32 + h + 76;
  drawTile(v, { x, y: ty, w: 100, h: bottom - ty }, 'klemmbrett');
  const story = current === undefined ? 'tStoryStart' : relax ? 'tStoryRelax' : 'tStoryPick';
  paragraph(v, v.tr(story, { k: neighbours(graph, 0).length }), x + 108, ty, w - 108, { size: 12.5, maxLines: Math.max(1, Math.floor((bottom - ty) / 17)) });
}
