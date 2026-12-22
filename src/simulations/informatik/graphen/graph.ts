/**
 * Modell zu „Graphen“: Graph, Matrix und Liste, Breiten- und Tiefensuche,
 * minimaler Spannbaum, Euler- und Hamiltonwege. Ohne Zeichnen.
 * Knoten sind Nummern ab 0 und heißen A, B, C, …
 */
import { seededRandom } from '../../../sim-core';

export interface Edge {
  a: number;
  b: number;
  w: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface Graph {
  /** Zahl der Knoten. */
  n: number;
  edges: readonly Edge[];
  directed: boolean;
  weighted: boolean;
  /** Lage der Knoten, 0 … 1. */
  at: readonly Point[];
}

const LETTERS = 'ABCDEFGH';
export const letter = (i: number): string => LETTERS[i] ?? '?';
export const indexOf = (s: string): number => LETTERS.indexOf(s);
/** Kantenname: ungerichtet alphabetisch mit Strich, gerichtet mit Pfeil. */
export function edgeName(g: Pick<Graph, 'directed'>, e: Pick<Edge, 'a' | 'b'>): string {
  if (g.directed) return `${letter(e.a)} → ${letter(e.b)}`;
  return `${letter(Math.min(e.a, e.b))}–${letter(Math.max(e.a, e.b))}`;
}
const pt = (x: number, y: number): Point => ({ x, y });
/** Liest „AB AC4“: zwei Buchstaben, wahlweise ein Gewicht. */
export function parseEdges(raw: string, n: number, directed: boolean, weighted = false): Edge[] {
  const out: Edge[] = [];
  for (const m of raw.matchAll(/([A-H])([A-H])(\d{1,2})?/g)) {
    const a = indexOf(m[1]!);
    const b = indexOf(m[2]!);
    if (a === b || a >= n || b >= n || edgeBetween({ edges: out, directed }, a, b) >= 0) continue;
    out.push({ a, b, w: weighted ? Math.max(1, Number(m[3] ?? 1)) : 1 });
  }
  return out;
}
export const writeEdges = (edges: readonly Edge[], weighted: boolean): string => edges.map((e) => letter(e.a) + letter(e.b) + (weighted ? e.w : '')).join(' ');
/** Nummer der (ersten) Kante von a nach b, sonst -1. */
export function edgeBetween(g: Pick<Graph, 'edges' | 'directed'>, a: number, b: number): number {
  return g.edges.findIndex((e) => (e.a === a && e.b === b) || (!g.directed && e.a === b && e.b === a));
}
/** Nachbarn (bei Pfeilen: die Ziele), alphabetisch, jeder einmal. */
export function neighbours(g: Graph, k: number): number[] {
  const out = new Set<number>();
  for (const e of g.edges) {
    if (e.a === k) out.add(e.b);
    else if (e.b === k && !g.directed) out.add(e.a);
  }
  return [...out].sort((x, y) => x - y);
}
/** Zahl der Kantenenden am Knoten; bei Pfeilen getrennt über `inDegree` und `outDegree`. */
export const degree = (g: Graph, k: number): number => g.edges.reduce((s, e) => s + (e.a === k ? 1 : 0) + (e.b === k ? 1 : 0), 0);
export const outDegree = (g: Graph, k: number): number => g.edges.filter((e) => e.a === k).length;
export const inDegree = (g: Graph, k: number): number => g.edges.filter((e) => e.b === k).length;
/** Adjazenzmatrix: Gewicht der Kante oder 0. */
export function matrix(g: Graph): number[][] {
  const m = Array.from({ length: g.n }, () => Array<number>(g.n).fill(0));
  for (const e of g.edges) {
    m[e.a]![e.b] = e.w;
    if (!g.directed) m[e.b]![e.a] = e.w;
  }
  return m;
}
/** Zahl der Einträge in der Adjazenzliste. */
export const listEntries = (g: Graph): number => (g.directed ? 1 : 2) * g.edges.length;
/** Verbindet a und b oder trennt sie. */
export function toggleEdge(g: Graph, a: number, b: number, w: number): Edge[] {
  const i = edgeBetween(g, a, b);
  return i < 0 ? [...g.edges, { a, b, w }] : g.edges.filter((_, k) => k !== i);
}

/* ---------------- Modellieren ---------------- */

export const KINDS = ['freunde', 'folgen', 'strassen'] as const;
export type Kind = (typeof KINDS)[number];
export const START_EDGES: Readonly<Record<Kind, string>> = { freunde: 'AB AC BC CD DE', folgen: 'AB BA CB DC DE FA', strassen: 'AB4 AF7 BC3 BF2 CD6 EF3' };
/** Sechseck: Keine Kante läuft durch einen fremden Knoten. */
const HEXAGON = [pt(0.26, 0), pt(0.74, 0), pt(1, 0.5), pt(0.74, 1), pt(0.26, 1), pt(0, 0.5)];
export function modelGraph(kind: Kind, raw: string): Graph {
  const directed = kind === 'folgen';
  const weighted = kind === 'strassen';
  return { n: 6, directed, weighted, at: HEXAGON, edges: parseEdges(raw, 6, directed, weighted) };
}

/* ---------------- Matrix und Liste ---------------- */

const PENTAGON = [pt(0.5, 0), pt(1, 0.4), pt(0.8, 1), pt(0.2, 1), pt(0, 0.4)];
/** Alle Paare in fester Reihenfolge. */
const pairs = (n: number, both: boolean): [number, number][] => Array.from({ length: n * n }, (_, i): [number, number] => [Math.floor(i / n), i % n]).filter(([a, b]) => (both ? a !== b : a < b));
/** Zufälliger Graph mit fünf Knoten; kein Knoten bleibt allein. */
export function matrixGraph(seed: number, directed: boolean): Graph {
  const rand = seededRandom(seed * 7919 + (directed ? 101 : 7));
  for (;;) {
    const list = pairs(5, directed).filter(() => rand() < (directed ? 0.36 : 0.58));
    const g: Graph = { n: 5, directed, weighted: false, at: PENTAGON, edges: list.map(([a, b]) => ({ a, b, w: 1 })) };
    const size = list.length;
    if (size >= 5 && size <= 8 && g.at.every((_, k) => degree(g, k) > 0) && (!directed || matrix(g).some((r, i) => r.some((x, j) => x !== matrix(g)[j]![i])))) return g;
  }
}
/** Eingetragene Zellen „AB CD“ als Menge von „a,b“-Paaren; nur Zellen, die stimmen. */
export function filledCells(g: Graph, raw: string): [number, number][] {
  const m = matrix(g);
  const out: [number, number][] = [];
  for (const hit of raw.matchAll(/([A-H])([A-H])/g)) {
    const a = indexOf(hit[1]!);
    const b = indexOf(hit[2]!);
    if (a < g.n && b < g.n && m[a]![b] && !out.some(([x, y]) => x === a && y === b)) out.push([a, b]);
  }
  return out;
}

/* ---------------- Durchsuchen ---------------- */

export const MAPS = ['netz', 'labyrinth', 'teile'] as const;
export type MapId = (typeof MAPS)[number];
const NET_AT = [pt(0, 0.5), pt(0.28, 0.03), pt(0.28, 0.97), pt(0.42, 0.5), pt(0.64, 0.03), pt(0.64, 0.97), pt(0.78, 0.5), pt(1, 0.5)];
export const NET_EDGES = 'AB AC AD BD BE CD CF DE DF DG EG FG GH';
const plain = (n: number, raw: string, at: readonly Point[]): Graph => ({ n, directed: false, weighted: false, at, edges: parseEdges(raw, n, false) });
export const SEARCH_MAPS: Readonly<Record<MapId, Graph>> = {
  netz: plain(8, NET_EDGES, NET_AT),
  labyrinth: plain(8, 'AB AE BC BF CD CG EF GH', [pt(0, 0.1), pt(0.33, 0.1), pt(0.67, 0.1), pt(1, 0.1), pt(0, 0.9), pt(0.33, 0.9), pt(0.67, 0.9), pt(1, 0.9)]),
  teile: plain(8, 'AB AC BD CD DE FG FH GH', [pt(0, 0.5), pt(0.22, 0), pt(0.22, 1), pt(0.44, 0.5), pt(0.62, 0), pt(0.68, 1), pt(0.86, 0.35), pt(1, 1)]),
};
export type SearchKind = 'breite' | 'tiefe';
export type SearchStep = { act: 'find'; node: number; from: number } | { act: 'done'; node: number };
/** Knoten, der dran ist: vorn in der Schlange bzw. oben auf dem Stapel. */
export const activeOf = (kind: SearchKind, open: readonly number[]): number | undefined => (kind === 'breite' ? open[0] : open[open.length - 1]);
/** Alle Schritte der Suche, bis die Schlange bzw. der Stapel leer ist. */
export function searchSteps(g: Graph, start: number, kind: SearchKind): SearchStep[] {
  const found = new Set([start]);
  let open = [start];
  const out: SearchStep[] = [];
  for (let k = activeOf(kind, open); k !== undefined; k = activeOf(kind, open)) {
    const next = neighbours(g, k).find((x) => !found.has(x));
    if (next === undefined) {
      out.push({ act: 'done', node: k });
      open = kind === 'breite' ? open.slice(1) : open.slice(0, -1);
    } else {
      out.push({ act: 'find', node: next, from: k });
      found.add(next);
      open.push(next);
    }
  }
  return out;
}
export interface SearchState {
  /** Entdeckt, in dieser Reihenfolge. */
  order: number[];
  open: number[];
  /** Vorgänger je Knoten. */
  parent: (number | null)[];
  active: number | undefined;
}
export function searchAt(g: Graph, start: number, kind: SearchKind, step: number): SearchState {
  const order = [start];
  let open = [start];
  const parent = Array<number | null>(g.n).fill(null);
  for (const s of searchSteps(g, start, kind).slice(0, step)) {
    if (s.act === 'done') open = kind === 'breite' ? open.slice(1) : open.slice(0, -1);
    else {
      order.push(s.node);
      open.push(s.node);
      parent[s.node] = s.from;
    }
  }
  return { order, open, parent, active: activeOf(kind, open) };
}
/** Weg vom Start zum Knoten über die Vorgänger. */
export function pathTo(parent: readonly (number | null)[], node: number): number[] {
  const out = [node];
  for (let k = parent[node]; k !== null && k !== undefined; k = parent[k]) out.unshift(k);
  return out;
}
/** Vollständige Suche: Reihenfolge und Wege. */
export function fullSearch(g: Graph, start: number, kind: SearchKind): SearchState {
  return searchAt(g, start, kind, Number.MAX_SAFE_INTEGER);
}
/** Der Knoten, der bei der Breitensuche am weitesten weg ist (bei Gleichstand der letzte). */
export function farthest(g: Graph, start: number): number {
  const s = fullSearch(g, start, 'breite');
  return s.order[s.order.length - 1]!;
}

/* ---------------- Minimaler Spannbaum ---------------- */

export type TreeKind = 'kruskal' | 'prim';
/** Netz mit verschiedenen Gewichten (2 bis 19). */
export function costGraph(seed: number): Graph {
  const base = SEARCH_MAPS.netz;
  const rand = seededRandom(seed * 3571 + 11);
  const costs = Array.from({ length: 18 }, (_, i) => i + 2);
  for (let i = costs.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [costs[i], costs[j]] = [costs[j]!, costs[i]!];
  }
  return { ...base, weighted: true, edges: base.edges.map((e, i) => ({ ...e, w: costs[i]! })) };
}
/** Knoten, die über die gewählten Kanten mit k verbunden sind. */
export function component(g: Graph, chosen: readonly number[], k: number): Set<number> {
  const out = new Set([k]);
  for (let grown = true; grown;) {
    grown = false;
    for (const i of chosen) {
      const { a, b } = g.edges[i]!;
      if (out.has(a) !== out.has(b)) {
        out.add(a);
        out.add(b);
        grown = true;
      }
    }
  }
  return out;
}
/** Schließt die Kante mit den gewählten einen Kreis? */
export const closesCycle = (g: Graph, chosen: readonly number[], i: number): boolean => component(g, chosen, g.edges[i]!.a).has(g.edges[i]!.b);
/** Kanten, die das Verfahren als Nächstes nehmen darf, billigste zuerst. */
export function candidates(g: Graph, chosen: readonly number[], kind: TreeKind): number[] {
  const tree = component(g, chosen, 0);
  return g.edges
    .map((_, i) => i)
    .filter((i) => !chosen.includes(i) && !closesCycle(g, chosen, i))
    .filter((i) => kind === 'kruskal' || tree.has(g.edges[i]!.a) || tree.has(g.edges[i]!.b))
    .sort((x, y) => g.edges[x]!.w - g.edges[y]!.w);
}
/** Kanten des minimalen Spannbaums in der Reihenfolge des Verfahrens. */
export function spanningTree(g: Graph, kind: TreeKind): number[] {
  const out: number[] = [];
  for (let c = candidates(g, out, kind); c.length; c = candidates(g, out, kind)) out.push(c[0]!);
  return out;
}
export const total = (g: Graph, list: readonly number[]): number => list.reduce((s, i) => s + g.edges[i]!.w, 0);
/** Kanten nach Gewicht, wie Kruskal sie betrachtet. */
export const byWeight = (g: Graph): number[] => g.edges.map((_, i) => i).sort((x, y) => g.edges[x]!.w - g.edges[y]!.w);
/** Weg zwischen den Enden einer Kante über die gewählten Kanten (der Kreis, der entstünde). */
export function cyclePath(g: Graph, chosen: readonly number[], i: number): number[] {
  const sub: Graph = { ...g, edges: chosen.map((k) => g.edges[k]!) };
  return pathTo(fullSearch(sub, g.edges[i]!.a, 'breite').parent, g.edges[i]!.b);
}

/* ---------------- Euler- und Hamiltonwege ---------------- */

export const FIGURES = ['haus', 'bruecken', 'windrad'] as const;
export type FigureId = (typeof FIGURES)[number];
export type TourKind = 'euler' | 'hamilton';
const link = (a: number, b: number): Edge => ({ a, b, w: 1 });
export const TOURS: Readonly<Record<FigureId, Graph>> = {
  haus: plain(5, 'AB BC CD AD AC BD CE DE', [pt(0.1, 1), pt(0.9, 1), pt(0.9, 0.42), pt(0.1, 0.42), pt(0.5, 0)]),
  bruecken: { n: 4, directed: false, weighted: false, at: [pt(0.3, 0.5), pt(0.3, 0), pt(0.3, 1), pt(1, 0.5)], edges: [link(0, 1), link(0, 1), link(0, 2), link(0, 2), link(0, 3), link(1, 3), link(2, 3)] },
  windrad: plain(7, 'AB AC BC AD AE DE AF AG FG', [pt(0.5, 0.52), pt(0.3, 0), pt(0.7, 0), pt(1, 0.62), pt(0.8, 1), pt(0.2, 1), pt(0, 0.62)]),
};
export interface Tour {
  nodes: number[];
  /** Benutzte Kanten in der Reihenfolge des Wegs. */
  edges: number[];
}
/** Unbenutzte Kante zwischen zwei Knoten (bei mehreren die erste), sonst -1. */
export const freeEdge = (g: Graph, used: readonly number[], a: number, b: number): number => g.edges.findIndex((e, i) => !used.includes(i) && ((e.a === a && e.b === b) || (e.a === b && e.b === a)));
/** Darf der Weg zu diesem Knoten weitergehen? Rückgabe: Kante oder Grund. */
export function moveTo(g: Graph, t: Tour, kind: TourKind, node: number): { edge: number } | { why: 'same' | 'none' | 'used' | 'visited' } {
  const last = t.nodes[t.nodes.length - 1]!;
  if (last === node) return { why: 'same' };
  if (edgeBetween(g, last, node) < 0) return { why: 'none' };
  if (kind === 'hamilton' && t.nodes.includes(node)) return { why: 'visited' };
  const edge = freeEdge(g, t.edges, last, node);
  return edge < 0 ? { why: 'used' } : { edge };
}
/** Weg als Folge von Knoten; alles ab dem ersten unmöglichen Schritt fällt weg. */
export function parseTour(g: Graph, kind: TourKind, raw: string): Tour {
  const t: Tour = { nodes: [], edges: [] };
  for (const ch of raw) {
    const k = indexOf(ch);
    if (k < 0 || k >= g.n) break;
    if (t.nodes.length) {
      const m = moveTo(g, t, kind, k);
      if ('why' in m) break;
      t.edges.push(m.edge);
    }
    t.nodes.push(k);
  }
  return t;
}
export const tourDone = (g: Graph, t: Tour, kind: TourKind): boolean => (kind === 'euler' ? t.edges.length === g.edges.length : t.nodes.length === g.n);
/** Mögliche nächste Knoten. */
export const tourMoves = (g: Graph, t: Tour, kind: TourKind): number[] => (t.nodes.length ? neighbours(g, t.nodes[t.nodes.length - 1]!).filter((k) => 'edge' in moveTo(g, t, kind, k)) : g.at.map((_, i) => i));
/** Kommt man von hier aus noch ans Ziel? Durchprobieren; die Graphen sind klein. */
export function solveTour(g: Graph, kind: TourKind, t: Tour = { nodes: [], edges: [] }): Tour | null {
  if (t.nodes.length && tourDone(g, t, kind)) return t;
  for (const k of tourMoves(g, t, kind)) {
    const m = t.nodes.length ? moveTo(g, t, kind, k) : null;
    const next = solveTour(g, kind, { nodes: [...t.nodes, k], edges: m && 'edge' in m ? [...t.edges, m.edge] : [] });
    if (next) return next;
  }
  return null;
}
export const oddNodes = (g: Graph): number[] => g.at.map((_, k) => k).filter((k) => degree(g, k) % 2 === 1);
/** Hängt der Graph zusammen? */
export const connected = (g: Graph): boolean => fullSearch({ ...g, directed: false }, 0, 'breite').order.length === g.n;
