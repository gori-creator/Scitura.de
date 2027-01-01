/** Ansicht „Modellieren“: Kanten antippen; Matrix und Liste ändern sich mit. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { drawGraph, drawList, drawMatrix, edgeName, listLine } from './draw-graph';
import { degree, edgeBetween, inDegree, letter, matrix, outDegree, type Graph, type Kind } from './graph';
import { footer, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface ModelView {
  kind: Kind;
  graph: Graph;
  /** Zuerst angetippter Knoten. */
  pick: number | null;
  /** Letzte Änderung: Kante gezogen oder gelöscht. */
  last: { a: number; b: number; on: boolean } | null;
  hidden: boolean;
}
const NAMES = ['Ada', 'Ben', 'Cem', 'Dana', 'Elif', 'Finn'];
/** Name eines Knotens: Personen heißen passend zum Buchstaben, Orte nur A, B, C. */
export const nodeName = (kind: Kind, k: number): string => (kind === 'strassen' ? letter(k) : NAMES[k]!);
export const MODEL_TILE: Readonly<Record<Kind, ImageKey>> = { freunde: 'freundschaftsbaender', folgen: 'einbahnstrasse', strassen: 'landkarte' };

export function modelMessage(v: Tv, s: ModelView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const name = (k: number) => nodeName(s.kind, k);
  if (s.pick !== null) {
    const x = name(s.pick);
    if (s.graph.directed) return { text: v.tr('mPickDir', { x, o: outDegree(s.graph, s.pick), i: inDegree(s.graph, s.pick) }), tone: 'info' };
    return { text: v.tr('mPick', { x, d: degree(s.graph, s.pick) }), tone: 'info' };
  }
  if (s.last) {
    const { a, b, on } = s.last;
    const e = edgeName(s.graph, s.last);
    const w = s.graph.edges[edgeBetween(s.graph, a, b)]?.w ?? 0;
    return { text: v.tr(on ? `mOn_${s.kind}` : s.graph.directed ? 'mOffDir' : 'mOff', { a: name(a), b: name(b), e, w }), tone: 'ok' };
  }
  return { text: v.tr(`mStart_${s.kind}`), tone: 'info' };
}
export function drawModel(v: View, r: Rect, s: ModelView): void {
  const wide = !v.compact;
  const { graph } = s;
  titleRow(v, v.tr('mTitle'), r.w);
  const bottom = footer(v, r, modelMessage(v, s));
  const m = matrix(graph);
  const people = s.kind !== 'strassen';
  const fresh = (i: number) => !!s.last?.on && edgeBetween({ edges: [graph.edges[i]!], directed: graph.directed }, s.last.a, s.last.b) === 0;
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? 278 : 204;
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    foot: people ? 14 : 0,
    node: (k) => ({
      color: s.pick === k ? warmColor(v) : undefined,
      thick: s.pick === k,
      note: people ? nodeName(s.kind, k) : undefined,
      tap: s.hidden ? undefined : { id: `n-${k}`, label: nodeName(s.kind, k) },
    }),
    edge: (i) => (fresh(i) ? { color: okColor(v), thick: true } : {}),
  });
  const cell = (i: number, j: number) => {
    const x = m[i]![j]!;
    const isNew = !!s.last?.on && ((s.last.a === i && s.last.b === j) || (!graph.directed && s.last.a === j && s.last.b === i));
    return { text: s.hidden ? '?' : x ? String(x) : graph.weighted ? '–' : '0', color: isNew ? okColor(v) : x && !s.hidden ? v.th.series[0]! : undefined };
  };
  const lines = graph.at.map((_, k) => (s.hidden ? `${letter(k)}: ?` : listLine(graph, k)));
  const nums = [
    { label: v.tr('mNodes'), value: String(graph.n) },
    { label: v.tr('mEdges'), value: s.hidden ? '?' : String(graph.edges.length) },
    { label: v.tr('mDegrees'), value: s.hidden ? '?' : String(2 * graph.edges.length) },
  ];
  if (!wide) {
    const y = 238;
    heading(v, v.tr('mMatrix'), 8, y + 9);
    drawMatrix(v, 8, y + 14, { w: 24, h: 22 }, graph.n, cell, s.pick);
    heading(v, v.tr('mList'), 188, y + 9);
    drawList(v, 188, y + 36, lines, 22, s.pick, r.w - 194);
    stats(v, { x: 8, y: y + 174, w: r.w - 16, h: 48 }, nums);
    const ty = y + 230;
    if (bottom - ty > 44) drawTile(v, { x: 8, y: ty, w: r.w - 16, h: bottom - ty }, MODEL_TILE[s.kind]);
    return;
  }
  const ty = 318;
  drawTile(v, { x: 8, y: ty, w: 138, h: bottom - ty }, MODEL_TILE[s.kind]);
  paragraph(v, v.tr(`mStory_${s.kind}`), 156, ty, gw - 148, { size: 13, maxLines: Math.floor((bottom - ty) / 18) });
  const x = gw + 24;
  const w = r.w - x - 8;
  // Matrix, Liste und Kennzahlen teilen sich die Höhe über der Meldung
  const rh = Math.min(26, Math.floor((bottom - 54 - 6 - 48 - 24) / (2 * graph.n + 1)));
  const listY = 48 + (graph.n + 1) * rh + 18;
  heading(v, v.tr('mMatrix'), x, 42);
  drawMatrix(v, x, 48, { w: w / 7, h: rh }, graph.n, cell, s.pick);
  heading(v, v.tr('mList'), x, listY);
  drawList(v, x, listY + 6, lines, Math.min(18, rh - 1), s.pick, w);
  stats(v, { x, y: bottom - 54, w, h: 54 }, nums);
}
