/** Ansicht „Durchsuchen“: Breitensuche mit Schlange, Tiefensuche mit Stapel, Schritt für Schritt selbst. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, type View } from './common';
import { boxes, drawGraph, names } from './draw-graph';
import { farthest, fullSearch, letter, neighbours, pathTo, SEARCH_MAPS, searchAt, searchSteps, type Graph, type MapId, type SearchKind, type SearchState, type SearchStep } from './graph';
import { badColor, codeBox, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn, SEARCH_LINE, searchCode } from './programs';
import { drawTile, type ImageKey } from './tiles';

export interface SearchView {
  map: MapId;
  graph: Graph;
  kind: SearchKind;
  start: number;
  step: number;
  steps: SearchStep[];
  state: SearchState;
  /** Falscher Versuch: Knoten oder „fertig“. */
  wrong: number | 'done' | null;
  hidden: boolean;
}
export function searchView(map: MapId, kind: SearchKind, start: number, step: number): Omit<SearchView, 'wrong' | 'hidden'> {
  const graph = SEARCH_MAPS[map];
  const steps = searchSteps(graph, start, kind);
  const at = Math.min(step, steps.length);
  return { map, graph, kind, start, step: at, steps, state: searchAt(graph, start, kind, at) };
}
const TILE: Readonly<Record<SearchKind, ImageKey>> = { breite: 'wasserringe', tiefe: 'wollknaeuel' };
const tileOf = (s: SearchView): ImageKey => (s.map === 'labyrinth' && s.kind === 'tiefe' ? 'heckenlabyrinth' : s.map === 'teile' ? 'erde' : TILE[s.kind]);

/** Weg zum entferntesten Knoten: gefundener Weg und kürzester Weg. */
export function routes(s: Pick<SearchView, 'graph' | 'start' | 'kind'>): { goal: number; way: number[]; short: number[] } {
  const goal = farthest(s.graph, s.start);
  return { goal, way: pathTo(fullSearch(s.graph, s.start, s.kind).parent, goal), short: pathTo(fullSearch(s.graph, s.start, 'breite').parent, goal) };
}
export function searchMessage(v: Tv, s: SearchView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state, graph, kind } = s;
  const k = state.active;
  if (k === undefined) {
    const rest = graph.at.map((_, i) => i).filter((i) => !state.order.includes(i));
    if (rest.length) return { text: v.tr('sSplit', { a: names(rest), k: rest.length, s: letter(s.start) }), tone: 'ok' };
    const { goal, way, short } = routes(s);
    const vars = { g: letter(goal), k: way.length - 1, m: short.length - 1 };
    return { text: v.tr(kind === 'breite' ? 'sDoneBfs' : way.length > short.length ? 'sDoneDfs' : 'sDoneSame', vars), tone: 'ok' };
  }
  const open = neighbours(graph, k).filter((x) => !state.order.includes(x));
  const place = v.tr(kind === 'breite' ? 'sFront' : 'sTop');
  const vars = { k: letter(k), p: place };
  if (s.wrong === 'done') return { text: v.tr('sNoDone', { ...vars, a: names(open), n: open.length }), tone: 'no' };
  if (s.wrong !== null) {
    const x = s.wrong;
    const w = { ...vars, x: letter(x), y: open.length ? letter(open[0]!) : '' };
    if (x === k) return { text: v.tr('sNoSelf', w), tone: 'no' };
    if (state.order.includes(x)) return { text: v.tr('sNoFound', w), tone: 'no' };
    if (!open.length) return { text: v.tr(kind === 'breite' ? 'sNoEmptyBfs' : 'sNoEmptyDfs', w), tone: 'no' };
    if (!open.includes(x)) return { text: v.tr('sNoNeighbour', w), tone: 'no' };
    return { text: v.tr('sNoAlpha', w), tone: 'no' };
  }
  const last = s.steps[s.step - 1];
  if (!last) return { text: v.tr('sStart', { ...vars }), tone: 'info' };
  if (last.act === 'find') return { text: v.tr(kind === 'breite' ? 'sFindBfs' : 'sFindDfs', { ...vars, x: letter(last.node) }), tone: 'info' };
  return { text: v.tr(kind === 'breite' ? 'sBackBfs' : 'sBackDfs', { ...vars, x: letter(last.node) }), tone: 'info' };
}
export function drawSearch(v: View, r: Rect, s: SearchView): void {
  const wide = !v.compact;
  const { graph, state, kind } = s;
  const over = state.active === undefined;
  titleRow(v, v.tr(kind === 'breite' ? 'sTitleBfs' : 'sTitleDfs'), r.w);
  const bottom = footer(v, r, searchMessage(v, s));
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? Math.min(274, bottom - 142) : 196;
  const live = !over && !s.hidden;
  const { goal, way } = routes(s);
  const onWay = (a: number, b: number) => over && state.order.includes(goal) && way.some((x, i) => i > 0 && ((way[i - 1] === a && x === b) || (way[i - 1] === b && x === a)));
  const depth = (k: number) => pathTo(state.parent, k).length - 1;
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => {
      const found = !s.hidden && state.order.includes(k);
      const now = live && k === state.active;
      const bad = s.wrong === k;
      return {
        color: bad ? badColor(v) : now ? warmColor(v) : found ? okColor(v) : undefined,
        thick: now || bad,
        faded: !found && !bad && !s.hidden,
        badge: found ? String(kind === 'breite' ? depth(k) : state.order.indexOf(k) + 1) : undefined,
        badgeColor: found ? okColor(v) : undefined,
        tap: live ? { id: `n-${k}`, label: v.tr('sNode', { a: letter(k) }) } : undefined,
      };
    },
    edge: (i) => {
      const { a, b } = graph.edges[i]!;
      const tree = !s.hidden && (state.parent[a] === b || state.parent[b] === a);
      return { color: onWay(a, b) ? warmColor(v) : tree ? okColor(v) : undefined, thick: tree, faded: !tree && !s.hidden };
    },
  });
  // Schlange bzw. Stapel, daneben der Knopf
  const y = 30 + gh + 16;
  const btn: Rect = wide ? { x: 8 + gw - 142, y: y - 8, w: 142, h: 50 } : { x: 8 + gw - 104, y: y + 7, w: 104, h: 83 };
  const rowW = wide ? gw - 156 : gw - 112;
  heading(v, v.tr(kind === 'breite' ? 'sQueue' : 'sStack'), 8, y);
  const open = s.hidden ? [] : state.open;
  boxes(
    v,
    8,
    y + 7,
    rowW,
    open.map((k) => ({ label: letter(k), color: k === state.active ? warmColor(v) : undefined, thick: k === state.active })),
    graph.n,
  );
  heading(v, v.tr('sOrder'), 8, y + 54);
  boxes(
    v,
    8,
    y + 60,
    rowW,
    (s.hidden ? [] : state.order).map((k) => ({ label: letter(k), color: okColor(v) })),
    graph.n,
  );
  const label = v.tr(kind === 'breite' ? 'sBtnBfs' : 'sBtnDfs');
  chip(v, btn, label, { disabled: !live, active: s.wrong === 'done', accent: badColor(v), size: 13 });
  if (live) v.hit('d-done', btn, label);
  const nextStep = s.steps[s.step];
  // Während man selbst entscheidet, zeigt das Programm nur, welcher Knoten dran ist
  const line = over || s.hidden ? 2 : s.wrong === null && nextStep ? SEARCH_LINE.take : 0;
  const code = codeIn(searchCode(kind), v.lang);
  const legend = v.tr(kind === 'breite' ? 'sBadgeBfs' : 'sBadgeDfs');
  if (!wide) {
    const cy = btn.y + btn.h + 10;
    codeBox(v, { x: 8, y: cy, w: gw, maxH: bottom - cy }, code, line);
    return;
  }
  const x = gw + 24;
  const w = r.w - x - 8;
  const h = codeBox(v, { x, y: 34, w, maxH: 190 }, code, line, '', false);
  let ty = 34 + h + 8;
  drawTile(v, { x, y: ty, w: 112, h: 100 }, tileOf(s));
  paragraph(v, legend, x + 120, ty, w - 120, { size: 12.5, maxLines: 6 });
  ty += 108;
  paragraph(v, v.tr(kind === 'breite' ? 'sStoryBfs' : 'sStoryDfs'), x, ty, w, { size: 13, maxLines: Math.max(1, Math.floor((bottom - ty) / 18)) });
}
