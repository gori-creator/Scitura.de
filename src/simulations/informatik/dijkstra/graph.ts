/**
 * Modell zu „Dijkstra“: gewichtete Graphen, Tabelle mit Abständen und
 * Vorgängern, Navigation, Suche im Gelände, negative Kanten. Ohne Zeichnen.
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
export const names = (list: readonly number[], glue = ', '): string => list.map(letter).join(glue);
const pt = (x: number, y: number): Point => ({ x, y });
/** Liest „AB4 AC-3“: zwei Buchstaben und ein Gewicht. */
export const parseEdges = (raw: string): Edge[] => [...raw.matchAll(/([A-H])([A-H])(-?\d+)/g)].map((m) => ({ a: indexOf(m[1]!), b: indexOf(m[2]!), w: Number(m[3]) }));
export const edgeName = (g: Pick<Graph, 'directed'>, e: Pick<Edge, 'a' | 'b'>): string => (g.directed ? `${letter(e.a)} → ${letter(e.b)}` : `${letter(Math.min(e.a, e.b))}–${letter(Math.max(e.a, e.b))}`);
/** Nummer der Kante von a nach b, sonst -1. */
export const edgeBetween = (g: Graph, a: number, b: number): number => g.edges.findIndex((e) => (e.a === a && e.b === b) || (!g.directed && e.a === b && e.b === a));
export const weight = (g: Graph, a: number, b: number): number => g.edges[edgeBetween(g, a, b)]?.w ?? Infinity;
/** Nachbarn (bei Pfeilen: die Ziele), alphabetisch. */
export function neighbours(g: Graph, k: number): number[] {
  const out = g.edges.flatMap((e) => (e.a === k ? [e.b] : !g.directed && e.b === k ? [e.a] : []));
  return out.sort((x, y) => x - y);
}
export const pathSum = (g: Graph, path: readonly number[]): number => path.slice(1).reduce((s, k, i) => s + weight(g, path[i]!, k), 0);

/* ---------------- Dijkstra ---------------- */

export type Step =
  /** Knoten mit dem kleinsten vorläufigen Abstand wird fertig. */
  | { act: 'pick'; node: number }
  /** Nachbar prüfen: lohnt der Umweg über den fertigen Knoten? */
  | { act: 'relax'; from: number; to: number; alt: number; old: number; better: boolean };
export interface Table {
  dist: number[];
  prev: (number | null)[];
  done: boolean[];
  /** Reihenfolge, in der die Knoten fertig wurden. */
  order: number[];
}
export const freshTable = (g: Graph, start: number): Table => ({
  dist: g.at.map((_, k) => (k === start ? 0 : Infinity)),
  prev: g.at.map(() => null),
  done: g.at.map(() => false),
  order: [],
});
/** Offene Knoten mit bekanntem Abstand, kleinster zuerst: die Prioritätsliste. */
export const queueOf = (t: Table): number[] =>
  t.dist
    .map((_, k) => k)
    .filter((k) => !t.done[k] && t.dist[k]! < Infinity)
    .sort((a, b) => t.dist[a]! - t.dist[b]! || a - b);
/** Führt einen Schritt aus; die Tabelle davor bleibt unverändert. */
export function apply(t: Table, s: Step): Table {
  const out: Table = { dist: [...t.dist], prev: [...t.prev], done: [...t.done], order: [...t.order] };
  if (s.act === 'pick') {
    out.done[s.node] = true;
    out.order.push(s.node);
  } else if (s.better) {
    out.dist[s.to] = s.alt;
    out.prev[s.to] = s.from;
  }
  return out;
}
/** Alle Schritte vom Start, bis kein offener Knoten mehr erreichbar ist. */
export function dijkstraSteps(g: Graph, start: number): Step[] {
  const out: Step[] = [];
  let t = freshTable(g, start);
  const go = (s: Step) => {
    out.push(s);
    t = apply(t, s);
  };
  for (let k = queueOf(t)[0]; k !== undefined; k = queueOf(t)[0]) {
    go({ act: 'pick', node: k });
    for (const x of neighbours(g, k)) {
      if (t.done[x]) continue;
      const alt = t.dist[k]! + weight(g, k, x);
      go({ act: 'relax', from: k, to: x, alt, old: t.dist[x]!, better: alt < t.dist[x]! });
    }
  }
  return out;
}
export const tableAt = (g: Graph, start: number, steps: readonly Step[], n: number): Table => steps.slice(0, n).reduce(apply, freshTable(g, start));
export const dijkstra = (g: Graph, start: number): Table => dijkstraSteps(g, start).reduce(apply, freshTable(g, start));
/** Weg vom Start zum Ziel über die Vorgänger. */
export function pathTo(prev: readonly (number | null)[], goal: number): number[] {
  const out = [goal];
  for (let k = prev[goal]; k !== null && k !== undefined; k = prev[k]) out.unshift(k);
  return out;
}
/** Kleinste Summe über alle Wege ohne Wiederholung; gilt auch mit negativen Kanten. */
export function bestPath(g: Graph, from: number, to: number, path: number[] = [from]): number[] | null {
  if (from === to) return path;
  let best: number[] | null = null;
  for (const x of neighbours(g, from)) {
    if (path.includes(x)) continue;
    const p = bestPath(g, x, to, [...path, x]);
    if (p && (!best || pathSum(g, p) < pathSum(g, best))) best = p;
  }
  return best;
}

/* ---------------- Netze für die Tabelle ---------------- */

export const NET_AT = [pt(0, 0.5), pt(0.24, 0.03), pt(0.24, 0.97), pt(0.37, 0.5), pt(0.6, 0.03), pt(0.6, 0.97), pt(0.73, 0.5), pt(1, 0.5)];
const NET = 'AB AC AD BD BE CD CF DE DF DG EG FG GH'.split(' ');
/** Netz Nr. `seed`: Alle Abstände ab A sind verschieden, und mindestens dreimal wird ein Abstand verbessert. */
export function netGraph(seed: number): Graph {
  const rand = seededRandom(seed * 2903 + 17);
  for (;;) {
    const g: Graph = { n: 8, directed: false, weighted: true, at: NET_AT, edges: NET.map((s) => ({ a: indexOf(s[0]!), b: indexOf(s[1]!), w: 1 + Math.floor(rand() * 12) })) };
    const steps = dijkstraSteps(g, 0);
    const t = steps.reduce(apply, freshTable(g, 0));
    const improved = steps.filter((s) => s.act === 'relax' && s.better && s.old < Infinity).length;
    const ties = steps.some((s) => s.act === 'relax' && s.alt === s.old);
    if (new Set(t.dist).size === 8 && improved >= 3 && !ties && pathTo(t.prev, 7).length >= 5 && t.order.join('') !== '01234567') return g;
  }
}

/* ---------------- Navigation ---------------- */

export type Road = 'autobahn' | 'land' | 'stadt';
/** Fahrzeit je Kilometer in Minuten: 120, 60 und 30 km/h. */
export const PACE: Readonly<Record<Road, number>> = { autobahn: 0.5, land: 1, stadt: 2 };
export interface Street {
  a: number;
  b: number;
  km: number;
  road: Road;
}
export const STREETS: readonly Street[] = [
  ['AB', 7, 'land'],
  ['AC', 14, 'autobahn'],
  ['AD', 15, 'land'],
  ['BD', 5, 'land'],
  ['BE', 12, 'land'],
  ['CD', 7, 'land'],
  ['CF', 18, 'autobahn'],
  ['DE', 6, 'stadt'],
  ['DF', 9, 'land'],
  ['DG', 14, 'land'],
  ['EG', 10, 'land'],
  ['FG', 12, 'autobahn'],
  ['GH', 3, 'stadt'],
].map(([s, km, road]) => ({ a: indexOf((s as string)[0]!), b: indexOf((s as string)[1]!), km: km as number, road: road as Road }));
export type Goal = 'km' | 'min' | 'kanten';
/** Ein Stau vervierfacht die Fahrzeit. */
export const JAM = 4;
/** Staus als Kantennamen „CF AB“. */
export const parseJams = (raw: string): number[] => STREETS.map((_, i) => i).filter((i) => raw.split(/[ +]/).includes(letter(STREETS[i]!.a) + letter(STREETS[i]!.b)));
export const writeJams = (list: readonly number[]): string =>
  [...list]
    .sort((a, b) => a - b)
    .map((i) => letter(STREETS[i]!.a) + letter(STREETS[i]!.b))
    .join(' ');
export function naviGraph(goal: Goal, jams: readonly number[]): Graph {
  const w = (s: Street, i: number) => (goal === 'km' ? s.km : goal === 'kanten' ? 1 : s.km * PACE[s.road] * (jams.includes(i) ? JAM : 1));
  return { n: 8, directed: false, weighted: true, at: NET_AT, edges: STREETS.map((s, i) => ({ a: s.a, b: s.b, w: w(s, i) })) };
}
/** Eigener Weg als Buchstaben; alles ab dem ersten unmöglichen Schritt fällt weg. */
export function parsePath(g: Graph, start: number, raw: string): number[] {
  const out = [start];
  // Der Start darf in Links mit dabeistehen
  for (const ch of raw.replace(letter(start), '')) {
    const k = indexOf(ch);
    if (k < 0 || k >= g.n || out.includes(k) || edgeBetween(g, out[out.length - 1]!, k) < 0) break;
    out.push(k);
  }
  return out;
}

/* ---------------- Suche im Gelände ---------------- */

export const COLS = 7;
export const ROWS = 6;
/** Kosten beim Betreten: Weg, Wiese, Sumpf; Mauer ist gesperrt. */
export const GROUND = { w: 1, g: 3, s: 6, m: Infinity } as const;
export type Ground = keyof typeof GROUND;
const CYCLE: readonly Ground[] = ['w', 'g', 's', 'm'];
export const nextGround = (x: Ground): Ground => CYCLE[(CYCLE.indexOf(x) + 1) % CYCLE.length]!;
export const FIELD_START = 2 * COLS;
export const FIELD_GOAL = 3 * COLS + 6;
export const FIELDS = {
  sumpf: 'wwwwwww' + 'wwggsww' + 'wwgsssg' + 'wwgsssw' + 'wwggsww' + 'wwwwwww',
  mauer: 'wwwwwww' + 'wwwmwww' + 'wwwmwww' + 'wwwmwww' + 'wwwmwww' + 'wwwwwww',
  ebene: 'w'.repeat(COLS * ROWS),
} as const;
export type FieldId = keyof typeof FIELDS;
/** Liest ein Gelände; Fehlendes wird Weg, Start und Ziel sind nie gesperrt. */
export function parseField(raw: string): Ground[] {
  return Array.from({ length: COLS * ROWS }, (_, i) => {
    const c = raw[i] as Ground | undefined;
    const x = c && c in GROUND ? c : 'w';
    return i === FIELD_START || i === FIELD_GOAL ? 'w' : x;
  });
}
export const fieldNeighbours = (i: number): number[] => {
  const [r, c] = [Math.floor(i / COLS), i % COLS];
  return [r > 0 ? i - COLS : -1, c < COLS - 1 ? i + 1 : -1, r < ROWS - 1 ? i + COLS : -1, c > 0 ? i - 1 : -1].filter((x) => x >= 0);
};
export const METHODS = ['breite', 'dijkstra', 'astern'] as const;
export type Method = (typeof METHODS)[number];
export interface FieldRun {
  /** Untersuchte Felder der Reihe nach. */
  order: number[];
  /** Kosten vom Start aus. */
  dist: number[];
  path: number[] | null;
  cost: number;
}
const airline = (i: number) => Math.abs(Math.floor(i / COLS) - Math.floor(FIELD_GOAL / COLS)) + Math.abs((i % COLS) - (FIELD_GOAL % COLS));
/** Sucht vom Start zum Ziel und hört auf, sobald das Ziel an der Reihe ist. */
export function searchField(field: readonly Ground[], method: Method): FieldRun {
  const n = field.length;
  const dist = Array<number>(n).fill(Infinity);
  const steps = Array<number>(n).fill(Infinity);
  const prev = Array<number | null>(n).fill(null);
  const done = Array<boolean>(n).fill(false);
  /** Zeitpunkt der Entdeckung: entscheidet bei Gleichstand. */
  const seen = Array<number>(n).fill(Infinity);
  dist[FIELD_START] = steps[FIELD_START] = seen[FIELD_START] = 0;
  const rank = (i: number) => (method === 'breite' ? steps[i]! : method === 'dijkstra' ? dist[i]! : dist[i]! + airline(i));
  const order: number[] = [];
  let clock = 1;
  for (;;) {
    const open = field.map((_, i) => i).filter((i) => !done[i] && dist[i]! < Infinity);
    if (!open.length) break;
    // A* nimmt bei Gleichstand das Feld, das näher am Ziel liegt
    const k = open.reduce((a, b) => ((rank(b) - rank(a) || (method === 'astern' ? airline(b) - airline(a) : 0) || seen[b]! - seen[a]!) < 0 ? b : a));
    done[k] = true;
    order.push(k);
    if (k === FIELD_GOAL) break;
    for (const x of fieldNeighbours(k)) {
      if (done[x] || field[x] === 'm') continue;
      const d = dist[k]! + GROUND[field[x]!];
      if (method === 'breite' ? steps[k]! + 1 < steps[x]! : d < dist[x]!) {
        dist[x] = d;
        steps[x] = steps[k]! + 1;
        prev[x] = k;
        if (seen[x] === Infinity) seen[x] = clock++;
      }
    }
  }
  const found = done[FIELD_GOAL]!;
  return { order, dist, path: found ? pathTo(prev, FIELD_GOAL) : null, cost: dist[FIELD_GOAL]! };
}

/* ---------------- Negative Kanten ---------------- */

/** Vier Knoten mit Pfeilen; `w` ist das Gewicht von C → B, `plus` wird auf jede Kante addiert. */
export const negativeGraph = (w: number, plus = 0): Graph => ({
  n: 4,
  directed: true,
  weighted: true,
  at: [pt(0, 0.5), pt(0.5, 0), pt(0.5, 1), pt(1, 0)],
  edges: [
    { a: 0, b: 1, w: 3 + plus },
    { a: 0, b: 2, w: 5 + plus },
    { a: 2, b: 1, w: w + plus },
    { a: 1, b: 3, w: 2 + plus },
  ],
});
/** Zuschlag, der jede Kante mindestens auf 0 hebt. */
export const surcharge = (w: number): number => Math.max(0, -w);
/** Ergebnis von Dijkstra für D und die wirklich kleinste Summe (immer mit den echten Gewichten). */
export function negativeResult(w: number, plus: boolean): { found: number[]; sum: number; best: number[]; bestSum: number; ok: boolean } {
  const real = negativeGraph(w);
  const found = pathTo(dijkstra(negativeGraph(w, plus ? surcharge(w) : 0), 0).prev, 3);
  const best = bestPath(real, 0, 3)!;
  return { found, sum: pathSum(real, found), best, bestSum: pathSum(real, best), ok: pathSum(real, found) === pathSum(real, best) };
}
