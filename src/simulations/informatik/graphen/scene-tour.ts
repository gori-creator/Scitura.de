/** Ansicht „Euler und Hamilton“: Weg Knoten für Knoten antippen oder begründen, dass es keinen gibt. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, type View } from './common';
import { boxes, drawGraph, names } from './draw-graph';
import { degree, letter, moveTo, oddNodes, parseTour, solveTour, tourDone, tourMoves, TOURS, type FigureId, type Graph, type Tour, type TourKind } from './graph';
import { badColor, footer, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface TourView {
  figure: FigureId;
  kind: TourKind;
  graph: Graph;
  tour: Tour;
  /** Gibt es überhaupt einen Weg? */
  possible: boolean;
  /** „Geht nicht“ wurde angetippt. */
  claim: boolean;
  /** Falsch angetippter Knoten oder falsches „geht nicht“. */
  wrong: number | 'never' | null;
  hidden: boolean;
}
export function tourView(figure: FigureId, kind: TourKind, raw: string): Omit<TourView, 'wrong' | 'hidden'> {
  const graph = TOURS[figure];
  const possible = solveTour(graph, kind) !== null;
  return { figure, kind, graph, possible, tour: parseTour(graph, kind, raw), claim: raw === 'x' && !possible };
}
const TILE: Readonly<Record<TourKind, ImageKey>> = { euler: 'schneepflug', hamilton: 'koffer' };

export function tourMessage(v: Tv, s: TourView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { graph, tour, kind } = s;
  const euler = kind === 'euler';
  const odd = oddNodes(graph);
  if (s.claim) return { text: v.tr(euler ? 'wNeverEuler' : 'wNeverHamilton', { k: odd.length, a: names(odd) }), tone: 'ok' };
  if (s.wrong === 'never') return { text: v.tr(euler ? 'wNoNeverEuler' : 'wNoNeverHamilton', { k: odd.length, a: names(odd) }), tone: 'no' };
  if (s.wrong !== null) {
    const m = moveTo(graph, tour, kind, s.wrong);
    const last = tour.nodes[tour.nodes.length - 1]!;
    if ('why' in m) return { text: v.tr(`wNo_${m.why}`, { a: letter(last), b: letter(s.wrong) }), tone: 'no' };
  }
  if (!tour.nodes.length) return { text: v.tr(euler ? 'wStartEuler' : 'wStartHamilton'), tone: 'info' };
  const first = tour.nodes[0]!;
  const last = tour.nodes[tour.nodes.length - 1]!;
  const vars = { a: letter(last), k: euler ? graph.edges.length - tour.edges.length : graph.n - tour.nodes.length, s: letter(first) };
  if (tourDone(graph, tour, kind)) {
    if (euler) return { text: v.tr(first === last ? 'wDoneCircle' : 'wDoneEuler', vars), tone: 'ok' };
    return { text: v.tr('wDoneHamilton', { a: names(tour.nodes, ' ') }), tone: 'ok' };
  }
  if (!tourMoves(graph, tour, kind).length) return { text: v.tr(euler ? 'wStuckEuler' : 'wStuckHamilton', vars), tone: 'no' };
  return { text: v.tr(euler ? 'wNextEuler' : 'wNextHamilton', vars), tone: 'info' };
}
export function drawTour(v: View, r: Rect, s: TourView): void {
  const wide = !v.compact;
  const { graph, tour, kind } = s;
  const euler = kind === 'euler';
  titleRow(v, v.tr(euler ? 'wTitleEuler' : 'wTitleHamilton'), r.w);
  const bottom = footer(v, r, tourMessage(v, s));
  const over = s.claim || tourDone(graph, tour, kind);
  const live = !over && !s.hidden;
  const last = tour.nodes[tour.nodes.length - 1];
  const gw = wide ? 462 : r.w - 16;
  const by = wide ? bottom - 54 : bottom - 50;
  const rowsH = 56;
  const extra = wide ? 0 : 58 + 118;
  const gh = by - rowsH - 38 - extra;
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => {
      const seen = !s.hidden && tour.nodes.includes(k);
      const odd = degree(graph, k) % 2 === 1;
      return {
        color: s.wrong === k ? badColor(v) : live && k === last ? warmColor(v) : seen ? okColor(v) : undefined,
        thick: s.wrong === k || (live && k === last),
        badge: euler && !s.hidden ? String(degree(graph, k)) : undefined,
        badgeColor: odd ? badColor(v) : v.th.muted,
        tap: live ? { id: `n-${k}`, label: v.tr('sNode', { a: letter(k) }) } : undefined,
      };
    },
    edge: (i) => {
      const used = !s.hidden && tour.edges.includes(i);
      return used ? { color: okColor(v), thick: true } : { faded: over };
    },
  });
  const y = by - rowsH;
  heading(v, v.tr('wPath'), 8, y + 4);
  const places = euler ? graph.edges.length + 1 : graph.n;
  boxes(
    v,
    8,
    y + 10,
    gw,
    (s.hidden ? [] : tour.nodes).map((k, i) => ({ label: letter(k), color: live && i === tour.nodes.length - 1 ? warmColor(v) : okColor(v) })),
    places,
  );
  const btn: Rect = { x: 8, y: by, w: gw, h: 50 };
  chip(v, btn, v.tr('wNever'), { disabled: !live, active: s.claim || s.wrong === 'never', accent: s.claim ? okColor(v) : badColor(v), size: 13 });
  if (live) v.hit('x-never', btn, v.tr('wNever'));
  const nums = [
    { label: v.tr(euler ? 'wLeftEdges' : 'wLeftNodes'), value: s.hidden ? '?' : String(euler ? graph.edges.length - tour.edges.length : graph.n - tour.nodes.length) },
    { label: v.tr('wOdd'), value: s.hidden ? '?' : String(oddNodes(graph).length), color: !s.hidden && oddNodes(graph).length > 2 ? badColor(v) : undefined },
  ];
  if (!wide) {
    const ty = 30 + gh + 8;
    stats(v, { x: 8, y: ty, w: gw, h: 48 }, euler ? nums : nums.slice(0, 1));
    drawTile(v, { x: 8, y: ty + 56, w: gw, h: 108 }, TILE[kind]);
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  drawTile(v, { x, y: 34, w, h: 150 }, TILE[kind]);
  stats(v, { x, y: 192, w, h: 54 }, euler ? nums : nums.slice(0, 1));
  let ty = 256;
  ty += paragraph(v, v.tr(!euler ? 'wStoryHamilton' : s.hidden ? 'thinkFirst' : 'wStoryEuler'), x, ty, w, { size: 13, maxLines: 6 }) + 6;
  if (euler && s.hidden) return;
  if (euler) paragraph(v, v.tr('wBadge'), x, ty, w, { size: 12.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - ty) / 17)) });
  else paragraph(v, v.tr(`wFig_${s.figure}`), x, ty, w, { size: 12.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - ty) / 17)) });
}
