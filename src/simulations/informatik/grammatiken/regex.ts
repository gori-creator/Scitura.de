/**
 * Reguläre Ausdrücke ohne `RegExp` und ohne Backtracking: eigener Parser,
 * Automat nach Thompson, Simulation aller Zustände gleichzeitig. Die
 * Laufzeit wächst nur mit Wortlänge mal Ausdruckslänge. Derselbe Syntaxbaum
 * beschreibt auch die Syntaxdiagramme.
 *
 * Erlaubt: Zeichen, `.`, Klassen `[a-z0-9]` und `[^…]`, `( )`, `|`, `*`,
 * `+`, `?`, `\` vor einem Sonderzeichen.
 */
import type { Txt } from './model';
import { txt } from './model';

export const MAX_PATTERN = 40;
export const MAX_REGEX_WORD = 30;

export type Ast =
  | { k: 'lit'; c: string; id: number }
  | { k: 'any'; id: number }
  | { k: 'class'; neg: boolean; ranges: [string, string][]; label?: Txt; src: string; id: number }
  | { k: 'empty' }
  | { k: 'seq'; items: Ast[] }
  | { k: 'alt'; items: Ast[] }
  | { k: 'star' | 'plus' | 'opt'; item: Ast };

export type Leaf = Extract<Ast, { k: 'lit' | 'any' | 'class' }>;

export interface RegexError {
  /** Stelle im Ausdruck (ab 1). */
  at: number;
  msg: Txt;
}

export interface ParsedRegex {
  ast: Ast | null;
  error: RegexError | null;
}

export function parseRegex(pattern: string): ParsedRegex {
  let i = 0;
  let id = 0;
  class Fail extends Error {
    constructor(
      readonly at: number,
      readonly msg: Txt,
    ) {
      super(msg.de);
    }
  }
  const fail = (msg: Txt, at = i + 1): never => {
    throw new Fail(at, msg);
  };
  const peek = () => pattern[i];

  function alternative(): Ast {
    const items = [sequence()];
    while (peek() === '|') {
      i++;
      items.push(sequence());
    }
    return items.length === 1 ? items[0]! : { k: 'alt', items };
  }
  function sequence(): Ast {
    const items: Ast[] = [];
    while (i < pattern.length && peek() !== '|' && peek() !== ')') items.push(repeated());
    if (!items.length) {
      if (i > 0 && (pattern[i - 1] === '|' || pattern[i] === '|')) fail(txt(`Neben dem Zeichen | fehlt eine Alternative (Stelle ${i + 1}).`, `An alternative is missing next to | (position ${i + 1}).`));
      return { k: 'empty' };
    }
    return items.length === 1 ? items[0]! : { k: 'seq', items };
  }
  function repeated(): Ast {
    let node = atom();
    let used = false;
    while (i < pattern.length && '*+?'.includes(peek()!)) {
      if (used) fail(txt(`Zwei Wiederholzeichen stehen hintereinander (Stelle ${i + 1}). Setze Klammern.`, `Two repetition signs follow each other (position ${i + 1}). Use brackets.`));
      const c = pattern[i++]!;
      node = { k: c === '*' ? 'star' : c === '+' ? 'plus' : 'opt', item: node };
      used = true;
    }
    return node;
  }
  function atom(): Ast {
    const at = i + 1;
    const c = pattern[i++]!;
    if (c === '(') {
      if (peek() === ')') fail(txt(`Die Klammern an Stelle ${at} sind leer.`, `The brackets at position ${at} are empty.`), at);
      const inner = alternative();
      if (peek() !== ')') fail(txt(`Zu der öffnenden Klammer an Stelle ${at} fehlt die schließende.`, `The opening bracket at position ${at} is never closed.`), at);
      i++;
      return inner;
    }
    if (c === '[') return charClass(at);
    if (c === ')') fail(txt(`An Stelle ${at} steht eine schließende Klammer ohne öffnende.`, `There is a closing bracket without an opening one at position ${at}.`), at);
    if ('*+?'.includes(c)) fail(txt(`Vor dem Zeichen ${c} an Stelle ${at} fehlt etwas, das wiederholt werden kann.`, `There is nothing to repeat before ${c} at position ${at}.`), at);
    if (c === ']' || c === '{' || c === '}') fail(txt(`Das Zeichen ${c} an Stelle ${at} wird hier nicht unterstützt. Mit \\${c} meinst du das Zeichen selbst.`, `The sign ${c} at position ${at} is not supported here. Write \\${c} for the character itself.`), at);
    if (c === '.') return { k: 'any', id: id++ };
    if (c === '\\') {
      if (i >= pattern.length) fail(txt('Nach dem \\ fehlt das Zeichen.', 'A character is missing after \\.'), at);
      return { k: 'lit', c: pattern[i++]!, id: id++ };
    }
    return { k: 'lit', c, id: id++ };
  }
  function charClass(at: number): Ast {
    let neg = false;
    if (peek() === '^') {
      neg = true;
      i++;
    }
    const ranges: [string, string][] = [];
    while (i < pattern.length && peek() !== ']') {
      let a = pattern[i++]!;
      if (a === '\\' && i < pattern.length) a = pattern[i++]!;
      if (peek() === '-' && i + 1 < pattern.length && pattern[i + 1] !== ']') {
        i++;
        let b = pattern[i++]!;
        if (b === '\\' && i < pattern.length) b = pattern[i++]!;
        if (b < a) fail(txt(`In der Zeichenklasse an Stelle ${at} ist der Bereich ${a}-${b} verkehrt herum.`, `The range ${a}-${b} in the class at position ${at} is the wrong way round.`), at);
        ranges.push([a, b]);
      } else ranges.push([a, a]);
    }
    if (peek() !== ']') fail(txt(`Zu der Zeichenklasse ab Stelle ${at} fehlt die eckige Klammer ].`, `The character class starting at position ${at} is missing ].`), at);
    i++;
    if (!ranges.length) fail(txt(`Die Zeichenklasse an Stelle ${at} ist leer.`, `The character class at position ${at} is empty.`), at);
    return { k: 'class', neg, ranges, src: pattern.slice(at - 1, i), id: id++ };
  }

  if (pattern.length > MAX_PATTERN) return { ast: null, error: { at: MAX_PATTERN + 1, msg: txt(`Der Ausdruck darf höchstens ${MAX_PATTERN} Zeichen lang sein.`, `The expression may have at most ${MAX_PATTERN} characters.`) } };
  try {
    const ast = alternative();
    if (i < pattern.length) fail(txt(`An Stelle ${i + 1} steht eine schließende Klammer ohne öffnende.`, `There is a closing bracket without an opening one at position ${i + 1}.`));
    return { ast, error: null };
  } catch (e) {
    if (e instanceof Fail) return { ast: null, error: { at: e.at, msg: e.msg } };
    throw e;
  }
}

export function leafMatches(leaf: Leaf, ch: string): boolean {
  if (leaf.k === 'any') return true;
  if (leaf.k === 'lit') return leaf.c === ch;
  const inside = leaf.ranges.some(([a, b]) => ch >= a && ch <= b);
  return inside !== leaf.neg;
}

/** Alle Zeichenfelder des Ausdrucks in der Reihenfolge des Ausdrucks. */
export function leafList(a: Ast): Leaf[] {
  switch (a.k) {
    case 'lit':
    case 'any':
    case 'class':
      return [a];
    case 'empty':
      return [];
    case 'seq':
    case 'alt':
      return a.items.flatMap(leafList);
    default:
      return leafList(a.item);
  }
}

export interface Nfa {
  /** Leere Übergänge je Zustand. */
  eps: number[][];
  /** Zeichenübergang je Zustand (höchstens einer). */
  edge: (null | { leaf: Leaf; to: number })[];
  start: number;
  accept: number;
}

/** Thompson-Konstruktion: ein kleiner Automat je Bauteil. */
export function compile(ast: Ast): Nfa {
  const eps: number[][] = [];
  const edge: Nfa['edge'] = [];
  const state = () => {
    eps.push([]);
    edge.push(null);
    return eps.length - 1;
  };
  function build(a: Ast): [number, number] {
    const s = state();
    const t = state();
    if (a.k === 'lit' || a.k === 'any' || a.k === 'class') edge[s] = { leaf: a, to: t };
    else if (a.k === 'empty') eps[s]!.push(t);
    else if (a.k === 'seq') {
      let cur = s;
      for (const item of a.items) {
        const [x, y] = build(item);
        eps[cur]!.push(x);
        cur = y;
      }
      eps[cur]!.push(t);
    } else if (a.k === 'alt') {
      for (const item of a.items) {
        const [x, y] = build(item);
        eps[s]!.push(x);
        eps[y]!.push(t);
      }
    } else {
      const [x, y] = build(a.item);
      eps[s]!.push(x);
      eps[y]!.push(t);
      if (a.k !== 'plus') eps[s]!.push(t);
      if (a.k !== 'opt') eps[y]!.push(x);
    }
    return [s, t];
  }
  const [start, accept] = build(ast);
  return { eps, edge, start, accept };
}

function closure(nfa: Nfa, from: Iterable<number>): Set<number> {
  const seen = new Set<number>(from);
  const todo = [...seen];
  while (todo.length) {
    const q = todo.pop()!;
    for (const t of nfa.eps[q]!) {
      if (!seen.has(t)) {
        seen.add(t);
        todo.push(t);
      }
    }
  }
  return seen;
}

function stepSet(nfa: Nfa, set: Set<number>, ch: string): { next: Set<number>; used: Set<number> } {
  const to: number[] = [];
  const used = new Set<number>();
  for (const q of set) {
    const e = nfa.edge[q];
    if (e && leafMatches(e.leaf, ch)) {
      to.push(e.to);
      used.add(e.leaf.id);
    }
  }
  return { next: closure(nfa, to), used };
}

export interface RegexRun {
  accepted: boolean;
  /** Zustandsmenge vor dem ersten und nach jedem Zeichen. */
  sets: Set<number>[];
  /** Je gelesenem Zeichen die Felder, die es lesen konnten. */
  used: number[][];
  /** Stelle (ab 0) des ersten Zeichens, das nirgends passt, sonst −1. */
  stuck: number;
}

export function runNfa(nfa: Nfa, word: readonly string[] | string): RegexRun {
  const chars = [...word].slice(0, MAX_REGEX_WORD);
  const sets = [closure(nfa, [nfa.start])];
  const used: number[][] = [];
  let stuck = -1;
  chars.forEach((ch, i) => {
    const r = stepSet(nfa, sets[i]!, ch);
    sets.push(r.next);
    used.push([...r.used]);
    if (!r.next.size && stuck < 0) stuck = i;
  });
  return { accepted: sets[sets.length - 1]!.has(nfa.accept), sets, used, stuck };
}

export const matchesRegex = (ast: Ast, word: string): boolean => runNfa(compile(ast), word).accepted;

/** Felder, die als nächstes ein Zeichen lesen könnten. */
export function nextLeaves(nfa: Nfa, set: Set<number>): number[] {
  const out = new Set<number>();
  for (const q of set) {
    const e = nfa.edge[q];
    if (e) out.add(e.leaf.id);
  }
  return [...out];
}

/**
 * Ein Weg durch die Felder für ein akzeptiertes Wort: je Zeichen das benutzte
 * Feld. Rückwärts gesucht, deshalb nie in eine Sackgasse.
 */
export function onePath(nfa: Nfa, word: string): number[] | null {
  const chars = [...word];
  const run = runNfa(nfa, chars);
  if (!run.accepted) return null;
  const out: number[] = [];
  let targets = new Set<number>([nfa.accept]);
  for (let i = chars.length - 1; i >= 0; i--) {
    let found: { q: number; id: number } | null = null;
    for (const q of run.sets[i]!) {
      const e = nfa.edge[q];
      if (!e || !leafMatches(e.leaf, chars[i]!)) continue;
      const reach = closure(nfa, [e.to]);
      if ([...targets].some((t) => reach.has(t))) {
        found = { q, id: e.leaf.id };
        break;
      }
    }
    if (!found) return null;
    out.unshift(found.id);
    targets = new Set([found.q]);
  }
  return out;
}

/** Zeichen, mit denen man Beispielwörter bilden kann. */
export function alphabetOf(ast: Ast, max = 6): string[] {
  const out: string[] = [];
  const add = (c: string) => {
    if (!out.includes(c) && out.length < max) out.push(c);
  };
  for (const leaf of leafList(ast)) {
    if (leaf.k === 'lit') add(leaf.c);
    else if (leaf.k === 'class' && !leaf.neg) {
      for (const [a, b] of leaf.ranges) {
        add(a);
        if (b !== a) add(b);
      }
    } else {
      add('a');
      add('b');
      add('1');
    }
  }
  return out;
}

/** Die kürzesten passenden Wörter (höchstens `count`, Länge höchstens `maxLen`). */
export function sampleWords(ast: Ast, count = 8, maxLen = 8): string[] {
  const nfa = compile(ast);
  const letters = alphabetOf(ast).sort();
  const out: string[] = [];
  let level: { w: string; set: Set<number> }[] = [{ w: '', set: closure(nfa, [nfa.start]) }];
  for (let len = 0; len <= maxLen && out.length < count && level.length; len++) {
    for (const e of level) if (e.set.has(nfa.accept) && out.length < count) out.push(e.w);
    const next: typeof level = [];
    for (const e of level)
      for (const c of letters) {
        const r = stepSet(nfa, e.set, c);
        if (r.next.size && next.length < 600) next.push({ w: e.w + c, set: r.next });
      }
    level = next;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Vergleich mit einer Sprache                                         */
/* ------------------------------------------------------------------ */

export interface Counter {
  word: string;
  /** `true`: Der Ausdruck passt, das Wort gehört aber nicht zur Sprache. */
  tooMuch: boolean;
}

/**
 * Kürzestes Wort, bei dem Ausdruck und Sprache verschieden urteilen: alle
 * Wörter bis `maxLen` über dem Alphabet, dann die Zusatzwörter.
 */
export function counterExample(ast: Ast, has: (w: string) => boolean, alphabet: readonly string[], maxLen: number, extra: readonly string[] = []): Counter | null {
  const nfa = compile(ast);
  const test = (w: string): Counter | null => {
    const m = runNfa(nfa, w).accepted;
    return m === has(w) ? null : { word: w, tooMuch: m };
  };
  let level = [''];
  for (let len = 0; len <= maxLen; len++) {
    for (const w of level) {
      const c = test(w);
      if (c) return c;
    }
    level = level.flatMap((w) => alphabet.map((a) => w + a));
    if (level.length > 6000) break;
  }
  for (const w of extra) {
    const c = test(w);
    if (c) return c;
  }
  return null;
}
