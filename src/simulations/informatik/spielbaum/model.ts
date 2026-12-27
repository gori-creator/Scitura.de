/**
 * Rechenlogik der Simulation „Spielbäume“: NIM mit einem Haufen, Spielbäume,
 * Tic-Tac-Toe mit vollständiger Suche und Minimax mit Alpha-Beta. Nur reine
 * Funktionen; gezeichnet wird in den Ansichten.
 */
import { seededRandom } from '../../../sim-core';

/** Stufe des Rechners: Zufall, vorausschauend (begrenzt), perfekt. */
export type Level = 'z' | 'b' | 'p';

/* ------------------------------------------------------------------ */
/* NIM                                                                  */
/* ------------------------------------------------------------------ */

export interface NimRules {
  /** Höchstzahl je Zug. */
  max: number;
  /** Wahr: Wer das letzte Holz nimmt, verliert. */
  misere: boolean;
}

/** Gewinnt die Seite am Zug bei `n` Hölzern (bei perfektem Spiel)? Formel. */
export function nimWinning(n: number, r: NimRules): boolean {
  return n % (r.max + 1) !== (r.misere ? 1 : 0);
}
/** Erlaubte Züge bei `n` Hölzern. */
export const nimMoves = (n: number, r: NimRules): number[] => Array.from({ length: Math.min(r.max, n) }, (_, i) => i + 1);

/** Ein Zug, der die Gegenseite in eine Verluststellung bringt, sonst `null`. */
export function nimBest(n: number, r: NimRules): number | null {
  return nimMoves(n, r).find((k) => !nimWinning(n - k, r)) ?? null;
}
/** Zug, der sofort gewinnt (ohne weiteres Vorausdenken). */
export function nimImmediate(n: number, r: NimRules): number | null {
  if (!r.misere) return n <= r.max && n > 0 ? n : null;
  // Letztes Holz verliert: genau eines übrig lassen
  return n - 1 >= 1 && n - 1 <= r.max ? n - 1 : null;
}
/** Zug des Rechners; `rand` entscheidet nur, wenn mehrere Züge gleich gut sind. */
export function nimChoose(n: number, r: NimRules, level: Level, rand: () => number): number {
  const moves = nimMoves(n, r);
  const pick = (list: number[]) => list[Math.floor(rand() * list.length)]!;
  if (level === 'p') return nimBest(n, r) ?? pick(moves);
  if (level === 'b') {
    const now = nimImmediate(n, r);
    if (now !== null) return now;
    // Zwei Züge weit: keinen Zug wählen, nach dem die Gegenseite sofort gewinnt
    const safe = moves.filter((k) => n - k > 0 && nimImmediate(n - k, r) === null && !(r.misere === false && n - k <= r.max));
    return pick(safe.length ? safe : moves);
  }
  return pick(moves);
}

export interface NimGame {
  n: number;
  rules: NimRules;
  /** Gültige Züge in der Reihenfolge, in der sie gemacht wurden. */
  takes: number[];
  /** Hölzer, die noch liegen. */
  rest: number;
  /** Fängt der Rechner an? */
  computerStarts: boolean;
  over: boolean;
  computerTurn: boolean;
  /** Gewinner, wenn das Spiel zu Ende ist. */
  winner: 'me' | 'computer' | null;
}

/** Spielstand aus der Zugfolge; ungültige Zeichen beenden das Einlesen. */
export function nimReplay(n: number, rules: NimRules, history: string, computerStarts: boolean): NimGame {
  let rest = n;
  const takes: number[] = [];
  for (const ch of history) {
    const k = Number(ch);
    if (!Number.isInteger(k) || k < 1 || k > Math.min(rules.max, rest)) break;
    takes.push(k);
    rest -= k;
  }
  const over = rest === 0;
  const isComputer = (i: number) => (i % 2 === 0) === computerStarts;
  let winner: NimGame['winner'] = null;
  if (over && takes.length) {
    const lastByComputer = isComputer(takes.length - 1);
    winner = lastByComputer !== rules.misere ? 'computer' : 'me';
  }
  return { n, rules, takes, rest, computerStarts, over, computerTurn: !over && isComputer(takes.length), winner };
}

/** Lässt den Rechner ziehen, solange er an der Reihe ist. */
export function nimAnswer(game: NimGame, level: Level, seed: number): string {
  let g = game;
  let history = g.takes.join('');
  while (g.computerTurn) {
    const rand = seededRandom(seed * 1009 + g.takes.length * 31 + g.rest);
    history += String(nimChoose(g.rest, g.rules, level, rand));
    g = nimReplay(g.n, g.rules, history, g.computerStarts);
  }
  return history;
}

/* ------------------------------------------------------------------ */
/* Spielbaum für NIM                                                    */
/* ------------------------------------------------------------------ */

export interface GameNode {
  /** Weg von der Wurzel als Folge der Züge, z. B. `21`. */
  path: string;
  /** Hölzer in dieser Stellung. */
  rest: number;
  depth: number;
  children: GameNode[];
}
export function nimTree(n: number, max: number, path = '', depth = 0): GameNode {
  const children: GameNode[] = [];
  for (let k = 1; k <= Math.min(max, n); k++) children.push(nimTree(n - k, max, path + k, depth + 1));
  return { path, rest: n, depth, children };
}
export function walk(node: GameNode, f: (n: GameNode) => void): void {
  f(node);
  node.children.forEach((c) => walk(c, f));
}
/** Zahl der Knoten und Blätter des vollständigen Baums, ohne ihn aufzubauen. */
export function nimTreeCounts(n: number, max: number): { nodes: number; leaves: number; positions: number } {
  const nodes: number[] = [];
  const leaves: number[] = [];
  for (let i = 0; i <= n; i++) {
    let a = 1;
    let b = i === 0 ? 1 : 0;
    for (let k = 1; k <= Math.min(max, i); k++) {
      a += nodes[i - k]!;
      b += leaves[i - k]!;
    }
    nodes.push(a);
    leaves.push(b);
  }
  return { nodes: nodes[n]!, leaves: leaves[n]!, positions: n + 1 };
}

/* ------------------------------------------------------------------ */
/* Tic-Tac-Toe                                                          */
/* ------------------------------------------------------------------ */

/** Neun Zeichen `x`, `o` oder `.`, zeilenweise; X beginnt. */
export type Board = string;
export type Mark = 'x' | 'o';
export const EMPTY: Board = '.........';
export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
export function winnerOf(b: Board): { mark: Mark; line: readonly number[] } | null {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return { mark: b[a] as Mark, line };
  }
  return null;
}
export const marks = (b: Board, m: Mark): number => b.split(m).length - 1;
export const toMove = (b: Board): Mark => (marks(b, 'x') > marks(b, 'o') ? 'o' : 'x');
export const isOver = (b: Board): boolean => winnerOf(b) !== null || !b.includes('.');
export const freeCells = (b: Board): number[] => [...b].flatMap((c, i) => (c === '.' ? [i] : []));
export const place = (b: Board, i: number, m: Mark = toMove(b)): Board => b.slice(0, i) + m + b.slice(i + 1);

/** Kann die Stellung in einer Partie vorkommen? */
export function isLegal(b: string): boolean {
  if (!/^[xo.]{9}$/.test(b)) return false;
  const d = marks(b, 'x') - marks(b, 'o');
  if (d !== 0 && d !== 1) return false;
  const lines = LINES.filter(([a, c, e]) => b[a] !== '.' && b[a] === b[c] && b[a] === b[e]);
  const winners = new Set(lines.map(([a]) => b[a]));
  if (winners.size > 1) return false;
  if (winners.has('x')) return d === 1;
  if (winners.has('o')) return d === 0;
  return true;
}
/** Stellung aus einem Link; Ungültiges ergibt das leere Brett. */
export const readBoard = (s: string): Board => (isLegal(s) ? s : EMPTY);

/** Wert aus Sicht der Seite am Zug: 1 gewinnt, 0 unentschieden, −1 verliert. */
export type Value = -1 | 0 | 1;
const memo = new Map<Board, Value>();
export function boardValue(b: Board): Value {
  const known = memo.get(b);
  if (known !== undefined) return known;
  let v: Value;
  if (winnerOf(b)) v = -1;
  else if (!b.includes('.')) v = 0;
  else {
    v = -1;
    for (const i of freeCells(b)) {
      const w = (0 - boardValue(place(b, i))) as Value;
      if (w > v) v = w;
      if (v === 1) break;
    }
  }
  memo.set(b, v);
  return v;
}
/** Bewertung jedes freien Felds aus Sicht der Seite am Zug. */
export function moveValues(b: Board): { cell: number; value: Value }[] {
  if (isOver(b)) return [];
  return freeCells(b).map((cell) => ({ cell, value: (0 - boardValue(place(b, cell))) as Value }));
}
/** Felder, auf denen `m` sofort drei in einer Reihe bekäme. */
export function winningCells(b: Board, m: Mark): number[] {
  return freeCells(b).filter((i) => winnerOf(place(b, i, m))?.mark === m);
}
/** Zug des Rechners. */
export function tttChoose(b: Board, level: Level, rand: () => number): number {
  const free = freeCells(b);
  const me = toMove(b);
  const pick = (list: number[]) => list[Math.floor(rand() * list.length)]!;
  if (level === 'z') return pick(free);
  const now = winningCells(b, me);
  if (now.length) return pick(now);
  if (level === 'b') {
    const block = winningCells(b, me === 'x' ? 'o' : 'x');
    return pick(block.length ? block : free);
  }
  const values = moveValues(b);
  const best = Math.max(...values.map((v) => v.value));
  return pick(values.filter((v) => v.value === best).map((v) => v.cell));
}
/** Rechner zieht einmal, falls er an der Reihe ist. */
export function tttAnswer(b: Board, human: Mark, level: Level, seed: number): Board {
  if (isOver(b) || toMove(b) === human) return b;
  const rand = seededRandom(seed * 2003 + [...b].reduce((s, c, i) => s + (c === '.' ? 0 : (c === 'x' ? 1 : 2) * (i + 3) * 17), 0));
  return place(b, tttChoose(b, level, rand));
}

/** Zahl der Partien und Stellungen, die ab `b` durchgerechnet werden. */
export function searchCount(b: Board): number {
  const seen = new Set<Board>();
  const go = (s: Board) => {
    if (seen.has(s)) return;
    seen.add(s);
    if (!isOver(s)) for (const i of freeCells(s)) go(place(s, i));
  };
  go(b);
  return seen.size;
}

/** Die acht Drehungen und Spiegelungen als Feldreihenfolgen. */
const SYMMETRIES: readonly (readonly number[])[] = (() => {
  const turn = (p: readonly number[]) => [6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => p[i]!);
  const mirror = (p: readonly number[]) => [2, 1, 0, 5, 4, 3, 8, 7, 6].map((i) => p[i]!);
  const out: number[][] = [];
  let p: number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = 0; i < 4; i++) {
    out.push(p, mirror(p));
    p = turn(p);
  }
  return out;
})();
export const canonical = (b: Board): Board => SYMMETRIES.map((p) => p.map((i) => b[i]).join('')).sort()[0]!;

export interface Census {
  /** Stellungen nach Zahl der Zeichen (0 bis 9). */
  byMarks: number[];
  positions: number;
  /** Stellungen ohne Drehungen und Spiegelbilder. */
  shapes: number;
  /** Vollständige Partien. */
  games: number;
}
let census: Census | null = null;
export function tttCensus(): Census {
  if (census) return census;
  const games = new Map<Board, number>();
  const shapes = new Set<Board>();
  const byMarks = Array<number>(10).fill(0);
  const go = (b: Board): number => {
    const known = games.get(b);
    if (known !== undefined) return known;
    byMarks[9 - freeCells(b).length]!++;
    shapes.add(canonical(b));
    const n = isOver(b) ? 1 : freeCells(b).reduce((s, i) => s + go(place(b, i)), 0);
    games.set(b, n);
    return n;
  };
  const total = go(EMPTY);
  census = { byMarks, positions: games.size, shapes: shapes.size, games: total };
  return census;
}

/* ------------------------------------------------------------------ */
/* Minimax und Alpha-Beta                                               */
/* ------------------------------------------------------------------ */

export interface MiniNode {
  path: string;
  depth: number;
  children: MiniNode[];
  /** Nur an Blättern. */
  leaf: number | null;
}
/** Vollständiger Baum mit `width` Zügen je Stellung; Blätter von links nach rechts. */
export function miniTree(width: number, depth: number, leaves: readonly number[]): MiniNode {
  let next = 0;
  const go = (path: string, d: number): MiniNode =>
    d === depth
      ? { path, depth: d, children: [], leaf: leaves[next++] ?? 0 }
      : { path, depth: d, leaf: null, children: Array.from({ length: width }, (_, i) => go(path + i, d + 1)) };
  return go('', 0);
}
export const leafCount = (width: number, depth: number): number => width ** depth;
/** Zufällige Blattwerte 0 bis 9. */
export function leafValues(n: number, seed: number): number[] {
  const rand = seededRandom(seed * 7919 + n);
  return Array.from({ length: n }, () => Math.floor(rand() * 10));
}
/** Eigene Blattwerte „3,5,2,9“; `null`, wenn die Zahl nicht passt. */
export function readLeaves(s: string, n: number): number[] | null {
  const parts = s.split(',').map((p) => p.trim());
  if (parts.length !== n || !parts.every((p) => /^\d$/.test(p))) return null;
  return parts.map(Number);
}
/** Die Wurzel maximiert, die nächste Ebene minimiert usw. */
export const isMax = (depth: number): boolean => depth % 2 === 0;

export function minimax(node: MiniNode): number {
  if (node.leaf !== null) return node.leaf;
  const values = node.children.map(minimax);
  return isMax(node.depth) ? Math.max(...values) : Math.min(...values);
}

export type MiniStep =
  /** Blatt auswerten. */
  | { kind: 'leaf'; path: string; value: number }
  /** Knoten fertig. */
  | { kind: 'node'; path: string; value: number; max: boolean; from: number[] }
  /** Zweig abgeschnitten: `parent` hat schon `have`, die Schranke darüber ist `bound`. */
  | { kind: 'cut'; path: string; parent: string; have: number; bound: number; max: boolean };

/** Schritte von links nach rechts; mit `prune` nach Alpha-Beta. */
export function miniSteps(root: MiniNode, prune: boolean): MiniStep[] {
  const steps: MiniStep[] = [];
  const go = (node: MiniNode, alpha: number, beta: number): number => {
    if (node.leaf !== null) {
      steps.push({ kind: 'leaf', path: node.path, value: node.leaf });
      return node.leaf;
    }
    const max = isMax(node.depth);
    let best = max ? -Infinity : Infinity;
    const from: number[] = [];
    let a = alpha;
    let b = beta;
    for (let i = 0; i < node.children.length; i++) {
      const v = go(node.children[i]!, a, b);
      from.push(v);
      best = max ? Math.max(best, v) : Math.min(best, v);
      if (!prune) continue;
      if (max) a = Math.max(a, best);
      else b = Math.min(b, best);
      if (a >= b && i + 1 < node.children.length) {
        for (const c of node.children.slice(i + 1)) steps.push({ kind: 'cut', path: c.path, parent: node.path, have: best, bound: max ? b : a, max });
        break;
      }
    }
    steps.push({ kind: 'node', path: node.path, value: best, max, from });
    return best;
  };
  go(root, -Infinity, Infinity);
  return steps;
}
/** Zahl der ausgewerteten Blätter. */
export const leavesSeen = (steps: readonly MiniStep[]): number => steps.filter((s) => s.kind === 'leaf').length;
