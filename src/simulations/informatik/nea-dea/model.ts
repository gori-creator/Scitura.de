/**
 * Nichtdeterministische endliche Automaten (NEA) als reine Rechenlogik:
 * aktive Zustände, ε-Hülle, Baum aller Wege, Raten eines Weges, Powerset
 * Construction (Teilmengenkonstruktion) Schritt für Schritt, Link-Code und die
 * Beispielautomaten.
 *
 * Zustandsmengen sind Bitmasken: Bit i steht für q_i (höchstens fünf Zustände).
 */
import { emptyDfa, minimalStates, txt, type Dfa, type Txt } from '../../../sim-core/info';

export { txt, type Txt };

export type Lang = 'de' | 'en';
export type Mask = number;

/** Höchstzahl der NEA-Zustände (Link-Code, Platz auf dem Handy, DEA ≤ 32). */
export const MAX_NFA = 5;
export const EPS = 'ε';
export const EMPTY = '∅';

export interface NfaState {
  x: number;
  y: number;
  accept: boolean;
}

export interface Nfa {
  alphabet: readonly string[];
  states: readonly NfaState[];
  start: number;
  /** `delta[q][k]`: Zustände, die von q mit dem k-ten Zeichen erreicht werden. */
  delta: readonly (readonly Mask[])[];
  /** `eps[q]`: Ziele der ε-Pfeile von q. */
  eps: readonly Mask[];
}

/* ------------------------------------------------------------------ */
/* Mengen                                                              */
/* ------------------------------------------------------------------ */

export const bit = (q: number): Mask => 1 << q;
export const has = (m: Mask, q: number): boolean => (m & (1 << q)) !== 0;

export function members(m: Mask): number[] {
  const out: number[] = [];
  for (let q = 0; m >> q; q++) if (has(m, q)) out.push(q);
  return out;
}

export const setOf = (list: readonly number[]): Mask => list.reduce((m, q) => m | bit(q), 0);
export const size = (m: Mask): number => members(m).length;

/** Menge als Text: `{q0, q2}` oder `∅`. */
export function setText(m: Mask): string {
  return m ? `{${members(m).map((q) => `q${q}`).join(', ')}}` : EMPTY;
}

/** Kurzform ohne Leerzeichen für enge Stellen. */
export function setShort(m: Mask): string {
  return m ? `{${members(m).map((q) => `q${q}`).join(',')}}` : EMPTY;
}

/** Wort als Text (leeres Wort: ε). */
export const wordText = (w: string): string => w || EPS;

/* ------------------------------------------------------------------ */
/* Ausführen                                                           */
/* ------------------------------------------------------------------ */

export const hasEps = (n: Nfa): boolean => n.eps.some((m) => m !== 0);

/** ε-Hülle: alles, was ohne Zeichen erreichbar ist. */
export function closure(n: Nfa, m: Mask): Mask {
  let all = m;
  for (let before = -1; before !== all;) {
    before = all;
    for (const q of members(all)) all |= n.eps[q] ?? 0;
  }
  return all;
}

/** Zustände nach Lesen von `ch`, ohne ε-Hülle. */
export function move(n: Nfa, m: Mask, ch: string): Mask {
  const k = n.alphabet.indexOf(ch);
  return k < 0 ? 0 : members(m).reduce((all, q) => all | (n.delta[q]?.[k] ?? 0), 0);
}

export const stepSet = (n: Nfa, m: Mask, ch: string): Mask => closure(n, move(n, m, ch));
export const startSet = (n: Nfa): Mask => closure(n, bit(n.start));
export const acceptMask = (n: Nfa): Mask => n.states.reduce((m, s, q) => (s.accept ? m | bit(q) : m), 0);

export interface NfaRun {
  /** Aktive Menge vor dem ersten Zeichen und nach jedem Zeichen. */
  sets: Mask[];
  accepted: boolean;
}

export function runNfa(n: Nfa, word: string): NfaRun {
  const sets = [startSet(n)];
  for (const ch of word) sets.push(stepSet(n, sets[sets.length - 1]!, ch));
  return { sets, accepted: (sets[sets.length - 1]! & acceptMask(n)) !== 0 };
}

export const acceptsNfa = (n: Nfa, word: string): boolean => runNfa(n, word).accepted;

/** Pfeile, die beim Lesen des k-ten Zeichens (ab 0) benutzt werden: Zeichenpfeile. */
export function usedArrows(n: Nfa, from: Mask, ch: string): { from: number; to: number; sym: number }[] {
  const k = n.alphabet.indexOf(ch);
  if (k < 0) return [];
  return members(from).flatMap((q) => members(n.delta[q]![k]!).map((to) => ({ from: q, to, sym: k })));
}

/** Ein Zeichen mehr Pfeile als nötig wären zu viel: Ist der Automat deterministisch? */
export function isDeterministic(n: Nfa): boolean {
  return !hasEps(n) && n.delta.every((row) => row.every((m) => size(m) === 1));
}

/** Stellen, an denen sich ein NEA von einem DEA unterscheidet. */
export function nondeterminism(n: Nfa): { kind: 'many' | 'none' | 'eps'; q: number; sym: number }[] {
  const out: { kind: 'many' | 'none' | 'eps'; q: number; sym: number }[] = [];
  n.delta.forEach((row, q) => {
    row.forEach((m, sym) => {
      if (size(m) > 1) out.push({ kind: 'many', q, sym });
      else if (!m) out.push({ kind: 'none', q, sym });
    });
    if (n.eps[q]) out.push({ kind: 'eps', q, sym: -1 });
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Baum aller Wege                                                     */
/* ------------------------------------------------------------------ */

export interface TreeNode {
  state: number;
  /** Nummern der Eltern in der Ebene davor (im Baum genau eine, zusammengelegt mehrere). */
  parents: number[];
  /** Kein Pfeil für das nächste Zeichen: Sackgasse. */
  dead: boolean;
}

export interface PathTree {
  /** Gleiche Zustände einer Ebene sind zusammengelegt (der Baum wäre zu breit). */
  merged: boolean;
  levels: TreeNode[][];
}

/** Baum aller Wege über das Wort; bei mehr als `limit` Knoten je Ebene zusammengelegt. */
export function pathTree(n: Nfa, word: string, limit = 10): PathTree {
  const build = (merged: boolean): PathTree | null => {
    const levels: TreeNode[][] = [members(startSet(n)).map((state) => ({ state, parents: [], dead: false }))];
    for (const ch of word) {
      const prev = levels[levels.length - 1]!;
      const next: TreeNode[] = [];
      prev.forEach((node, p) => {
        const to = members(stepSet(n, bit(node.state), ch));
        if (!to.length) node.dead = true;
        for (const state of to) {
          const same = merged ? next.find((q) => q.state === state) : undefined;
          if (same) same.parents.push(p);
          else next.push({ state, parents: [p], dead: false });
        }
      });
      if (merged) next.sort((a, b) => a.state - b.state);
      else if (next.length > limit) return null;
      levels.push(next);
    }
    return { merged, levels };
  };
  return build(false) ?? build(true)!;
}

/** Zahl der Wege, die alle Zeichen lesen, und wie viele davon im Endzustand enden. */
export function countPaths(n: Nfa, word: string): { all: number; good: number; dead: number } {
  let dead = 0;
  let count: number[] = n.states.map((_, q) => (has(startSet(n), q) ? 1 : 0));
  for (const ch of word) {
    const next: number[] = n.states.map(() => 0);
    count.forEach((c, q) => {
      if (!c) return;
      const to = members(stepSet(n, bit(q), ch));
      if (!to.length) dead += c;
      for (const t of to) next[t] = next[t]! + c;
    });
    count = next;
  }
  return { all: count.reduce((s, c) => s + c, 0), good: count.reduce((s, c, q) => s + (n.states[q]!.accept ? c : 0), 0), dead };
}

/** Ein akzeptierender Weg (Zustand vor dem ersten und nach jedem Zeichen) oder `null`. */
export function acceptingPath(n: Nfa, word: string): number[] | null {
  const sets = runNfa(n, word).sets;
  let good = sets[word.length]! & acceptMask(n);
  if (!good) return null;
  const path = [members(good)[0]!];
  for (let i = word.length - 1; i >= 0; i--) {
    good = members(sets[i]!).reduce((m, q) => (has(stepSet(n, bit(q), word[i]!), path[0]!) ? m | bit(q) : m), 0);
    path.unshift(members(good)[0]!);
  }
  return path;
}

/* ------------------------------------------------------------------ */
/* Selbst raten                                                        */
/* ------------------------------------------------------------------ */

export type GuessStatus = 'choose' | 'stuck' | 'won' | 'lost';

export interface Guess {
  /** Gültiger Teil des Weges. */
  path: number[];
  options: number[];
  status: GuessStatus;
}

/** Folgezustände, die beim Raten nach dem Weg `path` wählbar sind. */
const nextOptions = (n: Nfa, word: string, path: readonly number[]): number[] =>
  path.length ? (path.length > word.length ? [] : members(stepSet(n, bit(path[path.length - 1]!), word[path.length - 1]!))) : members(startSet(n));

/** Geratenen Weg (Ziffern) prüfen; ungültige Teile werden abgeschnitten. */
export function readGuess(n: Nfa, word: string, code: string): Guess {
  const path: number[] = [];
  for (const c of code) {
    const q = Number(c);
    if (!nextOptions(n, word, path).includes(q)) break;
    path.push(q);
  }
  // Einen Start gibt es nur zu wählen, wenn mehrere in Frage kommen
  if (!path.length && size(startSet(n)) === 1) path.push(n.start);
  const options = nextOptions(n, word, path);
  const done = path.length === word.length + 1;
  const status: GuessStatus = done ? (n.states[path[path.length - 1]!]!.accept ? 'won' : 'lost') : options.length ? 'choose' : 'stuck';
  return { path, options, status };
}

export const writeGuess = (path: readonly number[]): string => path.join('');

/** Einen Weg auswürfeln: bei jeder Gabelung eine zufällige Richtung. */
export function randomPath(n: Nfa, word: string, rand: () => number): number[] {
  const path: number[] = [];
  for (;;) {
    const options = nextOptions(n, word, path);
    if (!options.length) return path;
    path.push(options[Math.floor(rand() * options.length)]!);
  }
}

/* ------------------------------------------------------------------ */
/* Powerset Construction                                               */
/* ------------------------------------------------------------------ */

export interface Subsets {
  /** Erreichbare Mengen in der Reihenfolge, in der sie entdeckt werden. */
  sets: Mask[];
  /** `table[i][k]`: Nummer der Folgemenge. */
  table: number[][];
  accept: boolean[];
}

export function subsets(n: Nfa): Subsets {
  const sets = [startSet(n)];
  const table: number[][] = [];
  for (let i = 0; i < sets.length; i++) {
    table.push(
      n.alphabet.map((ch) => {
        const t = stepSet(n, sets[i]!, ch);
        const j = sets.indexOf(t);
        return j >= 0 ? j : sets.push(t) - 1;
      }),
    );
  }
  const F = acceptMask(n);
  return { sets, table, accept: sets.map((m) => (m & F) !== 0) };
}

/** Name des i-ten DEA-Zustands: A, B, …, Z, A1, …; die leere Menge heißt ∅. */
export function dfaName(sets: readonly Mask[], i: number): string {
  if (sets[i] === 0) return EMPTY;
  const k = i - (sets.indexOf(0) >= 0 && sets.indexOf(0) < i ? 1 : 0);
  return String.fromCharCode(65 + (k % 26)) + (k >= 26 ? String(Math.floor(k / 26)) : '');
}

export type SubsetStep =
  | { kind: 'start'; move: Mask; target: Mask }
  | { kind: 'cell'; i: number; k: number; move: Mask; target: Mask; j: number; isNew: boolean }
  | { kind: 'done' };

/** Alle Schritte: Startmenge, dann Zelle für Zelle, dann die Endzustände. */
export function subsetSteps(n: Nfa): SubsetStep[] {
  const s = subsets(n);
  const out: SubsetStep[] = [{ kind: 'start', move: bit(n.start), target: s.sets[0]! }];
  let known = 1;
  s.table.forEach((row, i) =>
    row.forEach((j, k) => {
      out.push({ kind: 'cell', i, k, move: move(n, s.sets[i]!, n.alphabet[k]!), target: s.sets[j]!, j, isNew: j >= known });
      if (j >= known) known = j + 1;
    }),
  );
  out.push({ kind: 'done' });
  return out;
}

/** Was nach Schritt `at` schon bekannt ist: Zahl der Mengen und gefüllte Zellen. */
export function subsetState(n: Nfa, at: number): { known: number; filled: number; done: boolean } {
  const steps = subsetSteps(n);
  let known = 1;
  let filled = 0;
  for (const s of steps.slice(1, at + 1)) {
    if (s.kind !== 'cell') continue;
    filled++;
    known = Math.max(known, s.j + 1);
  }
  return { known, filled, done: at >= steps.length - 1 };
}

/** Vergleich der eigenen Zielmenge mit der richtigen. */
export function compareSets(mine: Mask, right: Mask): { ok: boolean; missing: number; extra: number } {
  return { ok: mine === right, missing: size(right & ~mine), extra: size(mine & ~right) };
}

/* ------------------------------------------------------------------ */
/* DEA                                                                 */
/* ------------------------------------------------------------------ */

type Pos = readonly (readonly [number, number])[];

/** Plätze für die Zustände des DEA je nach Anzahl (Raster 24 × 16). */
const DFA_SPOTS: readonly Pos[] = [
  [[12, 8]],
  [[6, 8], [18, 8]],
  [[3, 8], [12, 8], [21, 8]],
  [[4, 4], [20, 4], [20, 12], [4, 12]],
  [[3, 8], [10, 3], [20, 4], [20, 12], [10, 13]],
  [[3, 4], [12, 4], [21, 4], [21, 12], [12, 12], [3, 12]],
  [[3, 8], [8, 3], [15, 3], [21, 8], [17, 13], [11, 13], [6, 13]],
  [[3, 4], [9, 4], [15, 4], [21, 4], [21, 12], [15, 12], [9, 12], [3, 12]],
];

/** Bis zu dieser Zahl wird der DEA als Diagramm gezeichnet. */
export const DRAW_LIMIT = 6;

/** DEA der Powerset Construction (vollständig; ∅ ist der Fangzustand). */
export function toDfa(n: Nfa, at?: Pos): Dfa {
  const s = subsets(n);
  const spots = at && at.length === s.sets.length ? at : DFA_SPOTS[s.sets.length - 1];
  return {
    alphabet: n.alphabet,
    start: 0,
    states: s.sets.map((_, i) => ({ x: spots?.[i]?.[0] ?? 2 + (i % 6) * 4, y: spots?.[i]?.[1] ?? 2 + Math.floor(i / 6) * 4, accept: s.accept[i]! })),
    delta: s.table,
  };
}

/** Kleinste Zustandszahl eines vollständigen DEA für dieselbe Sprache. */
export function minimalDfaStates(n: Nfa): number {
  const d = toDfa(n);
  return d.states.length > 1 ? minimalStates(d, true) : minimalStates(emptyDfa(n.alphabet.join('')), true);
}

/* ------------------------------------------------------------------ */
/* Beschreiben und Link-Code                                           */
/* ------------------------------------------------------------------ */

/** Übergangstabelle zum Anzeigen; die Spalte ε nur, wenn es ε-Pfeile gibt. */
export function nfaTable(n: Nfa): { symbols: string[]; rows: { name: string; start: boolean; accept: boolean; cells: string[] }[] } {
  const eps = hasEps(n);
  return {
    symbols: eps ? [...n.alphabet, EPS] : [...n.alphabet],
    rows: n.states.map((s, q) => ({ name: `q${q}`, start: q === n.start, accept: s.accept, cells: [...n.delta[q]!, ...(eps ? [n.eps[q]!] : [])].map(setShort) })),
  };
}

/** Kurze Beschreibung: je Zustand die Ziele für jedes Zeichen und für ε als Ziffernfolge. */
export function makeNfa(accept: readonly number[], rows: readonly (readonly [string, string] | readonly [string, string, string])[], at: Pos): Nfa {
  const read = (s: string) => setOf([...s].map(Number));
  return {
    alphabet: ['a', 'b'],
    start: 0,
    states: rows.map((_, q) => ({ x: at[q]![0], y: at[q]![1], accept: accept.includes(q) })),
    delta: rows.map((r) => [read(r[0]), read(r[1])]),
    eps: rows.map((r) => read(r[2] ?? '')),
  };
}

const OWN_SPOTS: readonly Pos[] = [
  [[12, 8]],
  [[5, 8], [19, 8]],
  [[3, 11], [12, 4], [21, 11]],
  [[4, 4], [20, 4], [20, 12], [4, 12]],
  [[3, 8], [10, 3], [20, 4], [20, 12], [10, 13]],
];

const B32 = '0123456789abcdefghijklmnopqrstuv';
/** Länge des längsten Codes: Zahl, Endzustände, je Zustand a, b, ε. */
export const CODE_LENGTH = 2 + 3 * MAX_NFA;

/** `<Zahl der Zustände><Endzustände>` und je Zustand die Mengen für a, b, ε. */
export function encodeNfa(n: Nfa): string {
  return `${n.states.length}${B32[acceptMask(n)]}${n.states.map((_, q) => `${B32[n.delta[q]![0]!]}${B32[n.delta[q]![1]!]}${B32[n.eps[q]!]}`).join('')}`;
}

/** Code lesen und prüfen; `null` bei jedem Fehler (Länge, Zeichen, Bereich). */
export function decodeNfa(code: string): Nfa | null {
  if (!/^[1-5][0-9a-v]+$/.test(code)) return null;
  const count = Number(code[0]);
  if (code.length !== 2 + 3 * count) return null;
  const masks = [...code.slice(1)].map((c) => B32.indexOf(c));
  if (masks.some((m) => m >= 1 << count)) return null;
  return {
    alphabet: ['a', 'b'],
    start: 0,
    states: Array.from({ length: count }, (_, q) => ({ x: OWN_SPOTS[count - 1]![q]![0], y: OWN_SPOTS[count - 1]![q]![1], accept: has(masks[0]!, q) })),
    delta: Array.from({ length: count }, (_, q) => [masks[1 + 3 * q]!, masks[2 + 3 * q]!]),
    eps: Array.from({ length: count }, (_, q) => masks[3 + 3 * q]! & ~bit(q)),
  };
}

/** Zustand anhängen oder den letzten entfernen (mit allen Pfeilen dorthin). */
export function resize(n: Nfa, count: number): Nfa {
  const c = Math.max(1, Math.min(MAX_NFA, Math.round(count)));
  const keep = (m: Mask) => m & ((1 << c) - 1);
  const q = (i: number) => i < n.states.length;
  return decodeNfa(
    `${c}${B32[keep(acceptMask(n))]}${Array.from({ length: c }, (_, i) => (q(i) ? `${B32[keep(n.delta[i]![0]!)]}${B32[keep(n.delta[i]![1]!)]}${B32[keep(n.eps[i]!)]}` : '000')).join('')}`,
  )!;
}

/** Einen Zielzustand in einer Tabellenzelle an- oder abwählen (`sym` 2 = ε). */
export function toggleTarget(n: Nfa, q: number, sym: number, t: number): Nfa {
  if (sym === 2 && q === t) return n;
  const delta = n.delta.map((r) => [...r]);
  const eps = [...n.eps];
  if (sym === 2) eps[q] = eps[q]! ^ bit(t);
  else delta[q]![sym] = delta[q]![sym]! ^ bit(t);
  return { ...n, delta, eps };
}

export const toggleAccept = (n: Nfa, q: number): Nfa => ({ ...n, states: n.states.map((s, i) => (i === q ? { ...s, accept: !s.accept } : s)) });

/** Nur erlaubte Zeichen, begrenzt. */
export function cleanWord(w: string, max: number): string {
  return [...w.toLowerCase()].filter((c) => c === 'a' || c === 'b').slice(0, max).join('');
}

/* ------------------------------------------------------------------ */
/* Beispielautomaten                                                   */
/* ------------------------------------------------------------------ */

export type ExampleId = 'ab' | 'aba' | 'rand' | 'paar' | 'oder' | 'folge' | 'hinten';

export const EXAMPLE_IDS: readonly ExampleId[] = ['ab', 'aba', 'rand', 'paar', 'oder', 'folge', 'hinten'];

export interface Example {
  id: ExampleId;
  title: Txt;
  /** Die Sprache in einem Satz. */
  rule: Txt;
  /** Alltagsbild dazu. */
  story: Txt;
  nfa: Nfa;
  /** Plätze der DEA-Zustände. */
  dfaAt?: Pos;
  /** Vorgeschlagenes Wort. */
  word: string;
}

/** Kette im Zickzack: nutzt die Höhe, die Pfeile bleiben lang genug für ihre Zeichen. */
const ZIGZAG: readonly Pos[] = [
  [[3, 11], [21, 5]],
  [[3, 11], [12, 4], [21, 11]],
  [[3, 11], [9, 4], [15, 11], [21, 4]],
  [[2, 11], [7, 4], [12, 11], [17, 4], [22, 11]],
];

/** NEA „Das n-te Zeichen von hinten ist a“: n + 1 Zustände. */
export function fromEnd(k: number): Nfa {
  const n = Math.max(1, Math.min(4, Math.round(k)));
  return makeNfa(
    [n],
    Array.from({ length: n + 1 }, (_, q) => (q === 0 ? (['01', '0'] as const) : q < n ? ([String(q + 1), String(q + 1)] as const) : (['', ''] as const))),
    // Bei n = 3 die Mitte waagrecht, sonst stoßen die Beschriftungen aneinander
    n === 3 ? [[3, 11], [8, 4], [16, 4], [21, 11]] : ZIGZAG[n - 1]!,
  );
}

const ORDINAL: readonly Txt[] = [txt('letzte', 'last symbol'), txt('vorletzte', 'second to last symbol'), txt('drittletzte', 'third symbol from the end'), txt('viertletzte', 'fourth symbol from the end')];

/** Beispiel zur Kennung; bei „hinten“ entscheidet `k` über die Stelle. */
export function example(id: string, k = 3): Example {
  switch (id) {
    case 'aba':
      return {
        id: 'aba',
        title: txt('Enthält aba', 'Contains aba'),
        rule: txt('Im Wort kommt irgendwo aba vor.', 'The word contains aba somewhere.'),
        story: txt('Wie die Textsuche: Jedes a könnte der Anfang des Treffers sein.', 'Like a text search: every a might be the start of a match.'),
        nfa: makeNfa([3], [['01', '0'], ['', '2'], ['3', ''], ['3', '3']], ZIGZAG[2]!),
        dfaAt: [[4, 4], [12, 4], [20, 4], [16, 12], [9, 12], [2, 12]],
        word: 'babab',
      };
    case 'rand':
      return {
        id: 'rand',
        title: txt('Anfang a und Ende a', 'Starts and ends with a'),
        rule: txt('Das Wort beginnt mit a und endet mit a.', 'The word starts with a and ends with a.'),
        story: txt('Beim zweiten a weiß noch niemand, ob es das letzte ist. Der NEA verfolgt beides.', 'At a later a nobody knows yet whether it is the last one. The NFA follows both.'),
        nfa: makeNfa([2], [['12', ''], ['12', '1'], ['', '']], [[3, 8], [12, 4], [21, 11]]),
        dfaAt: [[4, 8], [13, 4], [13, 12], [21, 8]],
        word: 'abaa',
      };
    case 'paar':
      return {
        id: 'paar',
        title: txt('Zwei gleiche nacheinander', 'Two equal symbols in a row'),
        rule: txt('Irgendwo steht aa oder bb.', 'Somewhere there is aa or bb.'),
        story: txt('Wie zwei Suchhunde an einer Gabelung: Einer sucht aa, der andere bb.', 'Like two search dogs at a fork: one looks for aa, the other for bb.'),
        nfa: makeNfa([3], [['01', '02'], ['3', ''], ['', '3'], ['3', '3']], [[3, 8], [12, 3], [12, 13], [21, 8]]),
        dfaAt: [[2, 8], [9, 3], [9, 13], [17, 3], [17, 13]],
        word: 'abba',
      };
    case 'oder':
      return {
        id: 'oder',
        title: txt('Gerade viele a oder gerade viele b', 'Even number of a or even number of b'),
        rule: txt('Die Zahl der a ist gerade oder die Zahl der b ist gerade.', 'The number of a is even or the number of b is even.'),
        story: txt('Zwei Kontrolleure zählen gleichzeitig. Die ε-Pfeile schicken beide los, ohne ein Zeichen zu lesen.', 'Two inspectors count at once. The ε-arrows send both off without reading a symbol.'),
        nfa: makeNfa([1, 3], [['', '', '13'], ['2', '1'], ['1', '2'], ['3', '4'], ['4', '3']], [[2, 8], [9, 3], [20, 3], [9, 13], [20, 13]]),
        // Die vier Zählzustände als Viereck: nur eine Kreuzung
        dfaAt: [[2, 8], [9, 3], [19, 13], [19, 3], [9, 13]],
        word: 'aab',
      };
    case 'folge':
      return {
        id: 'folge',
        title: txt('Erst a, dann b (a*b*)', 'First a, then b (a*b*)'),
        rule: txt('Zuerst beliebig viele a, danach beliebig viele b.', 'First any number of a, then any number of b.'),
        story: txt('Wie eine Warteschlange mit zwei Gruppen: Der ε-Pfeil wechselt, ohne etwas zu lesen.', 'Like a queue with two groups: the ε-arrow switches without reading anything.'),
        nfa: makeNfa([1], [['0', '', '1'], ['', '1']], ZIGZAG[0]!),
        word: 'aabb',
      };
    case 'hinten': {
      const n = Math.max(1, Math.min(4, Math.round(k)));
      const o = ORDINAL[n - 1]!;
      return {
        id: 'hinten',
        title: txt(`Das ${o.de} Zeichen ist a`, `The ${o.en} is a`),
        rule: txt(`Das ${o.de} Zeichen des Wortes ist ein a.`, `The ${o.en} is an a.`),
        story: txt('Beim Lesen weiß niemand, wann Schluss ist. Der NEA rät bei jedem a: Vielleicht ist es das gesuchte.', 'While reading, nobody knows when the word ends. At every a the NFA guesses: this might be the one.'),
        nfa: fromEnd(n),
        word: 'abbaab'.slice(0, Math.max(4, n + 2)),
      };
    }
    default:
      return {
        id: 'ab',
        title: txt('Endet auf ab', 'Ends with ab'),
        rule: txt('Die letzten beiden Zeichen sind ab.', 'The last two symbols are ab.'),
        story: txt('Wie am Zahlenschloss: Jedes a könnte schon der Anfang der richtigen Endung sein.', 'Like a combination lock: every a might already be the start of the right ending.'),
        nfa: makeNfa([2], [['01', '0'], ['', '2'], ['', '']], ZIGZAG[1]!),
        word: 'aab',
      };
  }
}
