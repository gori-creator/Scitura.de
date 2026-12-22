/**
 * Einfach verkettete Liste: Knoten mit Wert und Zeiger, Umhängen von Zeigern in
 * freier Reihenfolge, Knoten im Speicher.
 */
import { seededRandom } from '../../../sim-core';

/** Zeiger auf keinen Knoten (`None`). */
export const NONE = -1;

export interface Chain {
  /** Werte der Knoten; die Nummer eines Knotens ändert sich nie. */
  data: readonly number[];
  /** Zeiger je Knoten. */
  next: readonly number[];
  start: number;
  /** Hilfszeiger auf einen Knoten der Liste. */
  v: number;
}

export type LinkOp = 'mitte' | 'vorn' | 'weg' | 'wegvorn';
export const LINK_OPS: readonly LinkOp[] = ['mitte', 'vorn', 'weg', 'wegvorn'];
export const addsNode = (op: LinkOp): boolean => op === 'mitte' || op === 'vorn';

export interface LinkTask {
  op: LinkOp;
  list: readonly number[];
  /** Platz des Knotens v (nur bei „mitte“ und „weg“). */
  k: number;
  /** Wert des neuen Knotens. */
  w: number;
}
/** v muss bei „weg“ einen Nachfolger haben. */
export const lastV = (op: LinkOp, n: number): number => (op === 'weg' ? n - 2 : n - 1);

export type MoveId = 'a' | 'b' | 'c';
type Change = (c: Chain, neu: number) => Chain;
const setNext = (c: Chain, i: number, to: number): Chain => ({ ...c, next: c.next.map((x, k) => (k === i ? to : x)) });
/** Zeiger lesen; hinter dem Ende bleibt es beim Ende. */
const after = (c: Chain, i: number): number => (i === NONE ? NONE : c.next[i]!);

/** Mögliche Anweisungen je Aufgabe: Text und Wirkung. */
export const MOVES: Record<LinkOp, readonly { id: MoveId; code: string; run: Change }[]> = {
  mitte: [
    { id: 'a', code: 'v.next = neu', run: (c, neu) => setNext(c, c.v, neu) },
    { id: 'b', code: 'neu.next = v.next', run: (c, neu) => setNext(c, neu, after(c, c.v)) },
    { id: 'c', code: 'neu.next = v', run: (c, neu) => setNext(c, neu, c.v) },
  ],
  vorn: [
    { id: 'a', code: 'start = neu', run: (c, neu) => ({ ...c, start: neu }) },
    { id: 'b', code: 'start.next = neu', run: (c, neu) => setNext(c, c.start, neu) },
    { id: 'c', code: 'neu.next = start', run: (c, neu) => setNext(c, neu, c.start) },
  ],
  weg: [
    { id: 'a', code: 'v.next = None', run: (c) => setNext(c, c.v, NONE) },
    { id: 'b', code: 'v = v.next', run: (c) => ({ ...c, v: after(c, c.v) }) },
    { id: 'c', code: 'v.next = v.next.next', run: (c) => setNext(c, c.v, after(c, after(c, c.v))) },
  ],
  wegvorn: [
    { id: 'a', code: 'start = start.next', run: (c) => ({ ...c, start: after(c, c.start) }) },
    { id: 'b', code: 'start = None', run: (c) => ({ ...c, start: NONE }) },
    { id: 'c', code: 'start.next = None', run: (c) => setNext(c, c.start, NONE) },
  ],
};
/** Anweisung in der Sprache der Seite: Der neue Knoten heißt `neu` bzw. `new`. */
export const codeIn = (code: string, lang: 'de' | 'en'): string => (lang === 'en' ? code.replace(/\bneu\b/g, 'new') : code);
/** Richtige Reihenfolge der Anweisungen. */
export const SOLUTION: Record<LinkOp, string> = { mitte: 'ba', vorn: 'ca', weg: 'c', wegvorn: 'a' };
/** Höchstzahl der Züge, die mitgespielt werden. */
export const MAX_MOVES = 4;

/** Knoten, die man von `start` aus erreicht; `loop`: Die Zeiger laufen im Kreis. */
export function walk(c: Pick<Chain, 'next' | 'start'>): { path: number[]; loop: boolean } {
  const path: number[] = [];
  let i = c.start;
  while (i !== NONE && !path.includes(i)) {
    path.push(i);
    i = c.next[i]!;
  }
  return { path, loop: i !== NONE };
}
/** Werte in der Reihenfolge der Zeiger. */
export const listOf = (c: Chain): number[] => walk(c).path.map((i) => c.data[i]!);

export interface LinkState {
  chain: Chain;
  /** Nummer des neuen Knotens oder `NONE`. */
  neu: number;
  path: number[];
  loop: boolean;
  /** Knoten, die zur Liste gehören sollen, aber von `start` aus nicht erreichbar sind. */
  lost: number[];
  goal: number[];
  done: boolean;
  /** Geänderte Zeiger (auch `start`). */
  changes: number;
  moves: string;
}
export function goalOf(t: LinkTask): number[] {
  const a = [...t.list];
  if (t.op === 'mitte') a.splice(t.k + 1, 0, t.w);
  else if (t.op === 'vorn') a.unshift(t.w);
  else if (t.op === 'weg') a.splice(t.k + 1, 1);
  else a.shift();
  return a;
}
export function playLink(t: LinkTask, raw: string): LinkState {
  const n = t.list.length;
  const adds = addsNode(t.op);
  const neu = adds ? n : NONE;
  const usesV = t.op === 'mitte' || t.op === 'weg';
  let chain: Chain = {
    data: adds ? [...t.list, t.w] : [...t.list],
    next: [...t.list.map((_, i) => (i < n - 1 ? i + 1 : NONE)), ...(adds ? [NONE] : [])],
    start: 0,
    v: usesV ? Math.min(t.k, lastV(t.op, n)) : NONE,
  };
  const goal = goalOf({ ...t, k: chain.v });
  const same = (c: Chain) => {
    const l = listOf(c);
    return !walk(c).loop && l.length === goal.length && l.every((x, i) => x === goal[i]);
  };
  let moves = '';
  let changes = 0;
  for (const m of raw) {
    if (moves.length >= MAX_MOVES || same(chain)) break;
    const move = MOVES[t.op].find((x) => x.id === m);
    if (!move) continue;
    chain = move.run(chain, neu);
    if (move.code !== 'v = v.next') changes++;
    moves += m;
  }
  const { path, loop } = walk(chain);
  // Gebraucht werden alle Knoten, deren Wert im Ziel steht (Werte sind verschieden)
  const lost = chain.data.map((_, i) => i).filter((i) => i !== neu && goal.includes(chain.data[i]!) && !path.includes(i));
  return { chain, neu, path, loop, lost, goal, done: same(chain), changes, moves };
}

/* ------------------------------------------------------------------ */
/* Speicher                                                            */
/* ------------------------------------------------------------------ */

export const MEM_COLS = 8;
export const MEM_ROWS = 7;
/** Erste Adresse und Bytes je Zelle (Annahme, sichtbar genannt). */
export const BASE = 1000;
export const CELL = 4;
export const addressOf = (cell: number): number => BASE + CELL * cell;

export interface MemNode {
  value: number;
  /** Erste Zelle des Knotens (Wert), die zweite enthält den Zeiger. */
  cell: number;
  /** Zelle des nächsten Knotens oder `NONE`. */
  to: number;
}
export interface Memory {
  /** Feld: erste Zelle; die Werte liegen lückenlos dahinter. */
  field: number;
  /** Liste in der Reihenfolge der Zeiger. */
  nodes: MemNode[];
}
/** Verteilt die Knoten so, dass keine zwei Nachbarn der Liste hintereinander liegen. */
export function memoryOf(list: readonly number[], seed: number): Memory {
  const rand = seededRandom(seed * 4783 + 17);
  const n = list.length;
  // Ein Knoten belegt zwei Zellen nebeneinander in derselben Zeile
  const slots = Array.from({ length: (MEM_COLS / 2) * MEM_ROWS }, (_, i) => i * 2);
  let cells: number[] = [];
  do {
    const pool = [...slots];
    cells = list.map(() => pool.splice(Math.floor(rand() * pool.length), 1)[0]!);
  } while (cells.some((c, i) => i > 0 && c === cells[i - 1]! + 2));
  const field = Math.floor(rand() * (MEM_COLS * MEM_ROWS - n + 1));
  return { field, nodes: list.map((value, i) => ({ value, cell: cells[i]!, to: i < n - 1 ? cells[i + 1]! : NONE })) };
}

/* ------------------------------------------------------------------ */
/* Aufwand im Vergleich                                                */
/* ------------------------------------------------------------------ */

export const JOBS = ['lesen', 'vorn', 'bekannt', 'stelle', 'hinten', 'wegvorn', 'suchen'] as const;
export type JobId = (typeof JOBS)[number];
export interface Cost {
  field: number;
  list: number;
}
/**
 * Schritte bei n Werten (n gerade, mittlere Stelle p = n / 2). Ein Schritt ist:
 * eine Adresse berechnen, einen Wert verschieben oder schreiben, einem Zeiger
 * folgen (auch `start` lesen), einen Zeiger ändern, einen Wert vergleichen.
 */
export function costOf(job: JobId, n: number): Cost {
  const p = n / 2;
  switch (job) {
    case 'lesen':
      return { field: 1, list: 1 + p };
    case 'vorn':
      return { field: n + 1, list: 2 };
    case 'bekannt':
      return { field: n - p + 1, list: 2 };
    case 'stelle':
      // v ist der Knoten an Stelle p − 1: start lesen, p − 1 Zeigern folgen, zwei Zeiger ändern
      return { field: n - p + 1, list: p + 2 };
    case 'hinten':
      return { field: 1, list: n + 1 };
    case 'wegvorn':
      return { field: n - 1, list: 1 };
    case 'suchen':
      return { field: n, list: n };
  }
}
export type Winner = 'feld' | 'gleich' | 'liste';
export const WINNERS: readonly Winner[] = ['feld', 'gleich', 'liste'];
/** Wer braucht deutlich weniger Schritte? Weniger als das 1,5-Fache gilt als etwa gleich. */
export function winnerOf(c: Cost): Winner {
  if (Math.max(c.field, c.list) < 1.5 * Math.min(c.field, c.list)) return 'gleich';
  return c.field < c.list ? 'feld' : 'liste';
}
/** Wächst der Aufwand mit n (linear) oder bleibt er gleich (konstant)? */
export const GROWS: Record<JobId, { field: boolean; list: boolean }> = {
  lesen: { field: false, list: true },
  vorn: { field: true, list: false },
  bekannt: { field: true, list: false },
  stelle: { field: true, list: true },
  hinten: { field: false, list: true },
  wegvorn: { field: true, list: false },
  suchen: { field: true, list: true },
};
