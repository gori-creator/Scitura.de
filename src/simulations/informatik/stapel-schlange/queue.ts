/**
 * Rechenlogik rund um die Schlange: Druckaufträge mit Wartezeiten und die
 * Umsetzung von Stapel und Schlange in Feld (auch als Ring) und Liste.
 */
import { seededRandom } from '../../../sim-core';
import { values } from './stack';

/* ------------------------------------------------------------------ */
/* Drucker                                                             */
/* ------------------------------------------------------------------ */

export interface Job {
  name: string;
  /** Ankunft in Minuten. */
  at: number;
  /** Seiten; eine Seite dauert eine Minute. */
  pages: number;
}
export type Rule = 'schlange' | 'stapel';
export const JOB_COUNT = 5;

/** Fünf Aufträge; ab dem zweiten warten immer mehrere gleichzeitig. */
export function jobsFor(seed: number): Job[] {
  const rand = seededRandom(seed * 4409 + 5);
  let at = 0;
  return Array.from({ length: JOB_COUNT }, (_, i) => {
    if (i) at += 1 + Math.floor(rand() * 2);
    return { name: 'ABCDE'[i]!, at, pages: i ? 1 + Math.floor(rand() * 5) : 5 + Math.floor(rand() * 2) };
  });
}
export interface Slot {
  job: number;
  start: number;
  end: number;
  wait: number;
  /** Wartende beim Start (Reihenfolge der Ankunft), dieser Auftrag eingeschlossen. */
  waiting: number[];
}
/** Reihenfolge des Drucks; ein begonnener Auftrag läuft zu Ende. */
export function printPlan(jobs: readonly Job[], rule: Rule): Slot[] {
  const out: Slot[] = [];
  const open = jobs.map((_, i) => i);
  let now = 0;
  while (open.length) {
    now = Math.max(now, jobs[open[0]!]!.at);
    const waiting = open.filter((i) => jobs[i]!.at <= now);
    const job = rule === 'schlange' ? waiting[0]! : waiting.at(-1)!;
    const end = now + jobs[job]!.pages;
    out.push({ job, start: now, end, wait: now - jobs[job]!.at, waiting });
    open.splice(open.indexOf(job), 1);
    now = end;
  }
  return out;
}
export const averageWait = (plan: readonly Slot[]): number => plan.reduce((a, s) => a + s.wait, 0) / plan.length;
export const longestWait = (plan: readonly Slot[]): Slot => plan.reduce((a, s) => (s.wait > a.wait ? s : a));

/* ------------------------------------------------------------------ */
/* Umsetzung                                                           */
/* ------------------------------------------------------------------ */

export const BUILDS = ['stapelfeld', 'stapelliste', 'ruecken', 'ring', 'schlangeliste'] as const;
export type BuildId = (typeof BUILDS)[number];
export const isStack = (b: BuildId): boolean => b === 'stapelfeld' || b === 'stapelliste';
export const isLinked = (b: BuildId): boolean => b === 'stapelliste' || b === 'schlangeliste';
/** Plätze des Felds. */
export const SLOTS = 6;
export const MAX_BUILD = 30;

export interface BuildState {
  id: BuildId;
  /** Gültige Züge: h = hineinlegen, t = herausnehmen. */
  moves: string;
  /** Feld: Inhalt je Platz (alte Kopien bleiben stehen). */
  cells: (number | null)[];
  /** Zahl der Werte. */
  n: number;
  /** Ring: Index des vordersten Werts, sonst 0. */
  a: number;
  /** Werte in der Reihenfolge der Struktur (Stapel: oben zuletzt; Schlange: vorn zuerst). */
  content: number[];
  next: number;
  taken: number | null;
  /** Verschiebungen des letzten Zugs und insgesamt. */
  shifts: number;
  allShifts: number;
}
const startState = (id: BuildId, seed: number): BuildState => ({ id, moves: '', cells: Array<number | null>(SLOTS).fill(null), n: 0, a: 0, content: [], next: values(1, seed)[0]!, taken: null, shifts: 0, allShifts: 0 });

/** Feldplatz, an dem der nächste Wert landet bzw. der entnommen wird. */
export const putAt = (s: BuildState): number => (s.id === 'ring' ? (s.a + s.n) % SLOTS : s.n);
export const takeAt = (s: BuildState): number => (s.id === 'stapelfeld' ? s.n - 1 : s.id === 'ring' ? s.a : 0);
export const isFull = (s: BuildState): boolean => s.n >= SLOTS;
/** Liste: Hineingelegt wird beim Stapel vorn, bei der Schlange hinten. Herausgenommen wird immer vorn. */
export const putsFront = (b: BuildId): boolean => b === 'stapelliste';

export function playBuild(id: BuildId, raw: string, seed: number): BuildState {
  const supply = values(MAX_BUILD + 1, seed);
  let s = startState(id, seed);
  let used = 0;
  for (const m of raw.slice(0, MAX_BUILD)) {
    if (m === 'h' && !isFull(s)) {
      const cells = [...s.cells];
      cells[putAt(s)] = s.next;
      s = { ...s, moves: s.moves + m, cells, n: s.n + 1, content: [...s.content, s.next], next: supply[++used]!, taken: null, shifts: 0 };
    } else if (m === 't' && s.n > 0) {
      const cells = [...s.cells];
      let shifts = 0;
      if (id === 'ruecken') for (; shifts < s.n - 1; shifts++) cells[shifts] = cells[shifts + 1]!;
      const taken = isStack(id) ? s.content.at(-1)! : s.content[0]!;
      const content = isStack(id) ? s.content.slice(0, -1) : s.content.slice(1);
      s = { ...s, moves: s.moves + m, cells, n: s.n - 1, a: id === 'ring' ? (s.a + 1) % SLOTS : 0, content, taken, shifts, allShifts: s.allShifts + shifts };
    }
  }
  return s;
}
/** Liegt auf diesem Platz ein gültiger Wert? */
export function inUse(s: BuildState, i: number): boolean {
  return s.id === 'ring' ? (i - s.a + SLOTS) % SLOTS < s.n : i < s.n;
}
/** Knoten der Liste ab `start`. */
export const chainOf = (s: BuildState): number[] => (putsFront(s.id) ? [...s.content].reverse() : s.content);

/** Anweisungen je Umsetzung; `neu` ist der neue Knoten. */
export const BUILD_CODE: Record<BuildId, { put: readonly string[]; take: readonly string[] }> = {
  stapelfeld: { put: ['f[n] = x', 'n = n + 1'], take: ['n = n - 1', 'x = f[n]'] },
  ruecken: { put: ['f[n] = x', 'n = n + 1'], take: ['x = f[0]', 'for i in range(n - 1):', '    f[i] = f[i + 1]', 'n = n - 1'] },
  ring: { put: ['f[(a + n) % 6] = x', 'n = n + 1'], take: ['x = f[a]', 'a = (a + 1) % 6', 'n = n - 1'] },
  stapelliste: { put: ['neu.next = start', 'start = neu'], take: ['x = start.value', 'start = start.next'] },
  schlangeliste: { put: ['if start == None:', '    start = neu', 'else:', '    ende.next = neu', 'ende = neu'], take: ['x = start.value', 'start = start.next', 'if start == None:', '    ende = None'] },
};
/** Anweisung in der Sprache der Seite. */
export const codeIn = (code: string, lang: 'de' | 'en'): string => (lang === 'en' ? code.replace(/\bneu\b/g, 'new').replace(/\bende\b/g, 'end') : code);
