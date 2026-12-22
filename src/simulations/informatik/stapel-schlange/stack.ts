/**
 * Rechenlogik rund um den Stapel: gleiche Werte in Stapel und Schlange,
 * Rangieren über ein Stapelgleis, Klammerprüfung, Rückgängig mit zwei Stapeln.
 * Züge stehen als Buchstabenfolge in der Adresse; ungültige Züge entfallen.
 */
import { seededRandom } from '../../../sim-core';

/* ------------------------------------------------------------------ */
/* Stapel und Schlange nebeneinander                                   */
/* ------------------------------------------------------------------ */

/** So viele Werte passen in Stapel und Schlange. */
export const CAP = 6;
export const MAX_BOTH = 24;

/** Verschiedene zweistellige Zahlen (reproduzierbar). */
export function values(n: number, seed: number): number[] {
  const rand = seededRandom(seed * 5519 + 71);
  const out: number[] = [];
  while (out.length < n) {
    const x = 10 + Math.floor(rand() * 90);
    if (!out.includes(x)) out.push(x);
  }
  return out;
}

export interface Both {
  /** Gültige Züge: h = in beide hineinlegen, s = pop, q = dequeue. */
  moves: string;
  stack: number[];
  queue: number[];
  fromStack: number[];
  fromQueue: number[];
  /** Nächster Wert, der hineingelegt wird. */
  next: number;
}
/** Spielt die Züge; Hineinlegen geht nur, solange in beiden Platz ist. */
export function playBoth(raw: string, seed: number): Both {
  const supply = values(MAX_BOTH + 1, seed);
  const b: Both = { moves: '', stack: [], queue: [], fromStack: [], fromQueue: [], next: supply[0]! };
  let used = 0;
  for (const m of raw.slice(0, MAX_BOTH)) {
    if (m === 'h' && b.stack.length < CAP && b.queue.length < CAP) {
      b.stack.push(b.next);
      b.queue.push(b.next);
      b.next = supply[++used]!;
    } else if (m === 's' && b.stack.length) b.fromStack.push(b.stack.pop()!);
    else if (m === 'q' && b.queue.length) b.fromQueue.push(b.queue.shift()!);
    else continue;
    b.moves += m;
  }
  return b;
}

/* ------------------------------------------------------------------ */
/* Rangieren                                                           */
/* ------------------------------------------------------------------ */

export const MIN_CARS = 3;
export const MAX_CARS = 6;

/** Zielreihenfolge „3 1 2“: Wagen 1 bis n, jeder genau einmal; sonst `null`. */
export function parseTarget(raw: string): number[] | null {
  const digits = raw.replace(/[\s,;]+/g, '');
  if (!/^\d+$/.test(digits) || digits.length < MIN_CARS || digits.length > MAX_CARS) return null;
  const list = [...digits].map(Number);
  return [...list].sort().every((x, i) => x === i + 1) ? list : null;
}

export interface Yard {
  /** Gültige Züge: e = ins Stapelgleis, a = heraus. */
  moves: string;
  waiting: number[];
  stack: number[];
  out: number[];
  /** Der letzte herausgefahrene Wagen passt nicht zum Ziel. */
  wrong: boolean;
  done: boolean;
}
export function playYard(target: readonly number[], raw: string): Yard {
  const y: Yard = { moves: '', waiting: target.map((_, i) => i + 1), stack: [], out: [], wrong: false, done: false };
  for (const m of raw) {
    if (y.wrong || y.done) break;
    if (m === 'e' && y.waiting.length) y.stack.push(y.waiting.shift()!);
    else if (m === 'a' && y.stack.length) {
      const car = y.stack.pop()!;
      y.wrong = car !== target[y.out.length];
      y.out.push(car);
      y.done = !y.wrong && y.out.length === target.length;
    } else continue;
    y.moves += m;
  }
  return y;
}
/** Züge zum Ziel oder `null`, wenn das Ziel mit einem Stapel nicht geht. */
export function solveYard(target: readonly number[]): string | null {
  const stack: number[] = [];
  let next = 1;
  let moves = '';
  for (const car of target) {
    while (stack.at(-1) !== car) {
      if (next > target.length || next > car) return null;
      stack.push(next++);
      moves += 'e';
    }
    stack.pop();
    moves += 'a';
  }
  return moves;
}
/**
 * Grund, warum es nicht geht: c kommt heraus, wenn a und b schon im Gleis
 * stehen (a unter b), im Ziel steht a aber vor b.
 */
export function obstacle(target: readonly number[]): { a: number; b: number; c: number } | null {
  for (let i = 0; i < target.length; i++)
    for (let j = i + 1; j < target.length; j++)
      for (let k = j + 1; k < target.length; k++) {
        const [c, a, b] = [target[i]!, target[j]!, target[k]!];
        if (a < b && b < c) return { a, b, c };
      }
  return null;
}
/** Zahl der erreichbaren und aller Reihenfolgen je Wagenzahl (im Test abgezählt). */
export const YARD_COUNT: Readonly<Record<number, { can: number; all: number }>> = { 3: { can: 5, all: 6 }, 4: { can: 14, all: 24 }, 5: { can: 42, all: 120 }, 6: { can: 132, all: 720 } };
/** Alle Reihenfolgen von 1 bis n. */
export function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n, ...p.slice(i)]));
}
/** Aufgaben für „Neue Aufgabe“: gemischt, ohne die Reihenfolge 1, 2, 3, … */
export function targetFor(k: number): string {
  const all = [...permutations(4)].filter((p) => p.join('') !== '1234');
  // 7 ist teilerfremd zu 23: jede Reihenfolge kommt genau einmal vor
  return all[(k * 7 + 3) % all.length]!.join(' ');
}

/* ------------------------------------------------------------------ */
/* Klammern prüfen                                                     */
/* ------------------------------------------------------------------ */

export const OPENING = '([{';
export const CLOSING = ')]}';
export const partner = (z: string): string => CLOSING[OPENING.indexOf(z)] ?? '';

export type BracketAct = 'push' | 'pop' | 'skip' | 'error';
export interface BracketStep {
  /** Stelle im Text; am Ende die Länge des Texts. */
  at: number;
  char: string;
  /** Richtige Entscheidung; am Ende `skip` für „alles richtig“. */
  act: BracketAct;
  /** Stapel vor dem Schritt. */
  before: string[];
  after: string[];
}
export type BracketError = 'mismatch' | 'empty' | 'left';
export interface BracketRun {
  steps: BracketStep[];
  ok: boolean;
  error: BracketError | null;
  /** Stelle des Fehlers (ab 0). */
  at: number;
}
/** Klammerprüfung mit Stapel; bricht beim ersten Fehler ab. */
export function checkBrackets(source: string): BracketRun {
  const steps: BracketStep[] = [];
  let stack: string[] = [];
  const add = (at: number, char: string, act: BracketAct, after: string[]) => {
    steps.push({ at, char, act, before: stack, after });
    stack = after;
  };
  for (const [i, z] of [...source].entries()) {
    if (OPENING.includes(z)) add(i, z, 'push', [...stack, z]);
    else if (!CLOSING.includes(z)) add(i, z, 'skip', stack);
    else if (stack.length && partner(stack.at(-1)!) === z) add(i, z, 'pop', stack.slice(0, -1));
    else {
      const error = stack.length ? 'mismatch' : 'empty';
      add(i, z, 'error', stack);
      return { steps, ok: false, error, at: i };
    }
  }
  const ok = stack.length === 0;
  const at = [...source].length;
  add(at, '', ok ? 'skip' : 'error', stack);
  return { steps, ok, error: ok ? null : 'left', at };
}
/** Dasselbe als Programm in der Lehrsprache. */
export const bracketSource = (t: string): string =>
  [
    `t = '${t.replace(/['\\]/g, '')}'`,
    's = []',
    'ok = True',
    'for z in t:',
    "    if z in '([{':",
    '        s.append(z)',
    "    elif z in ')]}':",
    '        if len(s) == 0:',
    '            ok = False',
    '            break',
    '        p = s.pop() + z',
    "        if p not in ['()', '[]', '{}']:",
    '            ok = False',
    '            break',
    'print(ok and len(s) == 0)',
  ].join('\n');
/** Hervorgehobene Zeile zur Entscheidung. */
export function bracketLine(s: BracketStep, error: BracketError | null): number {
  if (s.char === '') return 15;
  if (s.act === 'push') return 6;
  if (s.act === 'pop') return 11;
  if (s.act === 'skip') return 4;
  return error === 'empty' ? 9 : 13;
}

/* ------------------------------------------------------------------ */
/* Rückgängig und Wiederholen                                          */
/* ------------------------------------------------------------------ */

/** Formen, die man setzen kann: Kreis, Quadrat, Dreieck, Raute. */
export const SHAPES = 'abcd';
export const MAX_SHAPES = 6;
export const MAX_UNDO = 40;

export interface UndoState {
  moves: string;
  /** Gesetzte Formen = Rückgängig-Stapel (oben ist die letzte). */
  done: string[];
  /** Wiederholen-Stapel. */
  redo: string[];
  /** Vom letzten Zug verworfene Schritte. */
  dropped: string[];
}
/** a bis d setzen eine Form, u macht rückgängig, r wiederholt. */
export function playUndo(raw: string): UndoState {
  let s: UndoState = { moves: '', done: [], redo: [], dropped: [] };
  for (const m of raw.slice(0, MAX_UNDO)) s = stepUndo(s, m) ?? s;
  return s;
}
export function stepUndo(s: UndoState, m: string): UndoState | null {
  const moves = s.moves + m;
  if (m === 'u') return s.done.length ? { moves, done: s.done.slice(0, -1), redo: [...s.redo, s.done.at(-1)!], dropped: [] } : null;
  if (m === 'r') return s.redo.length ? { moves, done: [...s.done, s.redo.at(-1)!], redo: s.redo.slice(0, -1), dropped: [] } : null;
  if (!SHAPES.includes(m) || m === '' || s.done.length >= MAX_SHAPES) return null;
  return { moves, done: [...s.done, m], redo: [], dropped: s.redo };
}

export type UndoJob = 'frei' | 'tauschen' | 'erste' | 'zurueck';
export const UNDO_JOBS: Record<UndoJob, { start: string; goal: string | null }> = {
  frei: { start: 'abc', goal: null },
  // Zweite Form ersetzen, der Rest soll bleiben
  tauschen: { start: 'abc', goal: 'adc' },
  // Erste Form ersetzen: alles darüber muss neu gesetzt werden
  erste: { start: 'abc', goal: 'dbc' },
  // Es wurde einmal zu oft rückgängig gemacht
  zurueck: { start: 'abcduuu', goal: 'abc' },
};
/** Kleinste Zahl von Klicks bis zum Ziel (Breitensuche). */
export function minClicks(start: string, goal: string): number {
  const key = (s: UndoState) => `${s.done.join('')}|${s.redo.join('')}`;
  let layer = [playUndo(start)];
  const seen = new Set(layer.map(key));
  for (let k = 0; k < 14; k++) {
    if (layer.some((s) => s.done.join('') === goal)) return k;
    layer = layer.flatMap((s) =>
      [...SHAPES, 'u', 'r'].flatMap((m) => {
        const t = stepUndo(s, m);
        if (!t || seen.has(key(t))) return [];
        seen.add(key(t));
        return [t];
      }),
    );
  }
  return -1;
}
