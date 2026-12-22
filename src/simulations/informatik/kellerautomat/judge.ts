/**
 * Prüfen eigener Regeln gegen eine Aufgabe und die Rechenlogik der Ansicht
 * „Grenzen“ (endlicher Automat bei aⁿbⁿ, Kellerautomat bei aⁿbⁿcⁿ).
 */
import { run as runDfa, type Dfa } from '../../../sim-core/info';
import type { Goal } from './machines';
import { accepts, allWords, isAnBnCn, ownPda, run, type OwnRules, type Pda } from './model';

export type Verdict =
  | { kind: 'empty' }
  | { kind: 'free' }
  | { kind: 'ok'; words: number }
  | { kind: 'wrong'; word: string; expected: boolean }
  | { kind: 'limit'; word: string };

/** Alle Wörter bis zur Länge der Aufgabe prüfen; das erste Gegenbeispiel ist das kürzeste. */
export function judge(o: OwnRules, goal: Goal): Verdict {
  if (!o.rules.length) return { kind: 'empty' };
  if (!goal.reference) return { kind: 'free' };
  const m = ownPda(o, goal.inputs);
  const words = allWords(goal.inputs, goal.length);
  for (const w of words) {
    const r = run(m, w);
    if (r.status === 'limit') return { kind: 'limit', word: w };
    const expected = goal.reference(w);
    if ((r.status === 'accept') !== expected) return { kind: 'wrong', word: w, expected };
  }
  return { kind: 'ok', words: words.length };
}

/** Kürzestes Wort, das ein Versuch für aⁿbⁿcⁿ falsch behandelt. */
export function abcCounterexample(m: Pda, length = 8): { word: string; expected: boolean } | null {
  for (const w of allWords(['a', 'b', 'c'], length)) {
    const expected = isAnBnCn(w);
    if (accepts(m, w) !== expected) return { word: w, expected };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Endliche Automaten mit k Zuständen                                  */
/* ------------------------------------------------------------------ */

export const DEA_MIN = 2;
export const DEA_MAX = 8;
export type Strategy = 'genau' | 'kreis';

export interface LimitDea {
  d: Dfa;
  /** Fehlerzustand, in den alle unsinnigen Übergänge führen, sonst `null`. */
  trap: number | null;
  /** Bis zu diesem n wird aⁿbⁿ richtig behandelt (Strategie „genau“). */
  upTo: number;
  names: string[];
}

/**
 * Zwei Versuche mit genau k Zuständen.
 * „genau“: zählt die a bis N = ⌊(k − 2)/2⌋, dann die b rückwärts; alles andere
 * landet im Fehlerzustand. „kreis“: zählt im Kreis (a vorwärts, b rückwärts).
 */
export function limitDea(k: number, strategy: Strategy): LimitDea {
  const size = Math.max(DEA_MIN, Math.min(DEA_MAX, Math.round(k) || DEA_MIN));
  if (strategy === 'kreis') {
    const states = Array.from({ length: size }, (_, i) => {
      const t = Math.PI + (2 * Math.PI * i) / size;
      return { x: 12 + 8 * Math.cos(t), y: 8 + 6 * Math.sin(t), accept: i === 0 };
    });
    const delta = states.map((_, i) => [(i + 1) % size, (i + size - 1) % size]);
    return { d: { alphabet: ['a', 'b'], states, start: 0, delta }, trap: null, upTo: 0, names: states.map((_, i) => `z${i}`) };
  }
  const n = Math.floor((size - 2) / 2);
  const extra = size - 2 * n - 2 > 0 ? 2 * n + 1 : null;
  const trap = size - 1;
  const down = (r: number) => n + 1 + r;
  const delta = Array.from({ length: size }, () => [trap, trap]);
  for (let i = 0; i <= n; i++) {
    delta[i] = [i < n ? i + 1 : (extra ?? trap), i >= 1 ? down(i - 1) : trap];
  }
  for (let r = 0; r < n; r++) delta[down(r)] = [trap, r >= 1 ? down(r - 1) : trap];
  if (extra !== null) delta[extra] = [extra, trap];
  const cols = n + 1 + (extra !== null ? 1 : 0);
  const x = (col: number) => (cols > 1 ? 3 + (18 * col) / (cols - 1) : 6);
  const states = Array.from({ length: size }, (_, i) => {
    let pos = { x: 20, y: 13 };
    if (i <= n) pos = { x: x(i), y: 3 };
    else if (i === extra) pos = { x: x(n + 1), y: 3 };
    else if (i < trap) pos = { x: x(i - n - 1), y: 10 };
    else pos = { x: extra !== null || n ? 21 : 18, y: n ? 13 : 8 };
    return { ...pos, accept: i === 0 || (n >= 1 && i === down(0)) };
  });
  const names = states.map((_, i) => (i === trap ? 'F' : `z${i}`));
  return { d: { alphabet: ['a', 'b'], states, start: 0, delta }, trap, upTo: n, names };
}

export interface Pigeon {
  /** Zustand nach aⁱ für i = 0 … k. */
  after: number[];
  i: number;
  j: number;
  /** Falsch behandeltes Wort, aus dem Automaten berechnet. */
  word: string;
  /** Gehört das Wort zu aⁿbⁿ? */
  expected: boolean;
}

/** Schubfachprinzip: k + 1 Wörter aⁱ, k Zustände – zwei landen im selben. */
export function pigeonhole(d: Dfa): Pigeon {
  const k = d.states.length;
  const after = Array.from({ length: k + 1 }, (_, i) => runDfa(d, 'a'.repeat(i)).path.at(-1)!);
  let i = 0;
  let j = 1;
  found: for (j = 1; j <= k; j++) for (i = 0; i < j; i++) if (after[i] === after[j]) break found;
  const first = 'a'.repeat(i) + 'b'.repeat(i);
  if (!runDfa(d, first).accepted) return { after, i, j, word: first, expected: true };
  // aⁱbⁱ wird angenommen, also auch aʲbⁱ (gleicher Zustand nach den a)
  return { after, i, j, word: 'a'.repeat(j) + 'b'.repeat(i), expected: false };
}
