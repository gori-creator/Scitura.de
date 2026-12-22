/**
 * Deterministischer Kellerautomat als reine Rechenlogik.
 *
 * Vereinbarungen dieser Simulation:
 * - Regel δ(q, a, X) = (p, γ): In Zustand q, mit nächstem Eingabezeichen a
 *   (oder ε) und oberstem Kellerzeichen X geht es in Zustand p, und X wird
 *   durch das Wort γ ersetzt (oberstes Zeichen links).
 * - Deterministisch: je Lage höchstens eine Regel; gibt es zu (q, X) eine
 *   ε-Regel, dann keine mit Eingabezeichen.
 * - Akzeptieren über Endzustand: Die Eingabe ist ganz gelesen und dabei wird
 *   ein Endzustand erreicht.
 * - Keller: Zeichenkette mit dem obersten Zeichen links, unten steht #.
 */

export const BOTTOM = '#';
/** Höchstzahl ausgeführter Übergänge (schützt vor ε-Schleifen). */
export const STEP_LIMIT = 200;
/** Höchste Kellerhöhe, die gezeigt wird. */
export const STACK_LIMIT = 40;
export const MAX_WORD = 12;
export const MAX_RULES = 24;
export const MAX_STATES = 6;
export const CODE_LENGTH = 200;

export interface Rule {
  q: number;
  /** Eingabezeichen, `''` steht für ε. */
  a: string;
  /** Oberstes Kellerzeichen. */
  X: string;
  p: number;
  /** Ersetzung von X, oberstes Zeichen links; `''` nimmt X weg. */
  push: string;
}

export interface Pda {
  states: number;
  finals: readonly number[];
  inputs: readonly string[];
  rules: readonly Rule[];
}

/** Was eine Regel mit dem Keller macht. */
export type Action = 'push' | 'pop' | 'keep' | 'replace';

export const actionOf = (r: Rule): Action => (r.push === '' ? 'pop' : r.push === r.X ? 'keep' : r.push.length > 1 && r.push.endsWith(r.X) ? 'push' : 'replace');

export const eps = (s: string): string => s || 'ε';
export const stateName = (i: number): string => `q${i}`;

export type Lang = 'de' | 'en';

const BRACKETS = ['(', ')', '[', ']'];

/** Eingabezeichen zum Anzeigen: Klammern stehen in Anführungszeichen, sonst sind Regeln nicht lesbar. */
export const sym = (a: string, lang: Lang = 'de'): string => (BRACKETS.includes(a) ? (lang === 'de' ? `„${a}“` : `“${a}”`) : eps(a));

/** Wofür die Kellerzeichen der Klammersprachen stehen; leer, wenn die Eingabe keine Klammern hat. */
export function bracketLegend(inputs: readonly string[], lang: Lang): string {
  if (!inputs.includes('(')) return '';
  if (inputs.includes('[')) return lang === 'de' ? 'A = offene runde, B = offene eckige Klammer' : 'A = open round, B = open square bracket';
  return lang === 'de' ? 'A = offene runde Klammer' : 'A = open round bracket';
}

/** Regel als „a, X → γ“. */
export const ruleLabel = (r: Rule, lang: Lang = 'de'): string => `${sym(r.a, lang)}, ${r.X} → ${eps(r.push)}`;
/** Regel als „δ(q0, a, #) = (q1, A#)“. */
export const ruleText = (r: Rule, lang: Lang = 'de'): string => `δ(${stateName(r.q)}, ${sym(r.a, lang)}, ${r.X}) = (${stateName(r.p)}, ${eps(r.push)})`;

/** Regel, die in dieser Lage gilt; `next` ist `''`, wenn die Eingabe zu Ende ist. */
export function findRule(m: Pda, q: number, next: string, top: string): Rule | null {
  if (!top) return null;
  return (next ? m.rules.find((r) => r.q === q && r.X === top && r.a === next) : undefined) ?? m.rules.find((r) => r.q === q && r.X === top && r.a === '') ?? null;
}

/** Erster Verstoß gegen den Determinismus oder `null`. */
export function conflict(rules: readonly Rule[]): [Rule, Rule] | null {
  for (let i = 0; i < rules.length; i++)
    for (let j = i + 1; j < rules.length; j++) {
      const a = rules[i]!;
      const b = rules[j]!;
      if (a.q === b.q && a.X === b.X && (a.a === b.a || a.a === '' || b.a === '')) return [a, b];
    }
  return null;
}

export interface Config {
  q: number;
  /** Zahl der schon gelesenen Zeichen. */
  pos: number;
  stack: string;
  /** Regel, die hierher geführt hat (am Anfang `null`). */
  used: Rule | null;
}

/** `accept`: angenommen; `reject`: gelesen, kein Endzustand; `stuck`: keine Regel, Rest ungelesen; `limit`: abgebrochen. */
export type Status = 'accept' | 'reject' | 'stuck' | 'limit';

export interface Run {
  steps: Config[];
  status: Status;
}

export function run(m: Pda, word: string, limit = STEP_LIMIT): Run {
  let c: Config = { q: 0, pos: 0, stack: BOTTOM, used: null };
  const steps = [c];
  let accepted = c.pos === word.length && m.finals.includes(c.q);
  for (let n = 0; ; n++) {
    const r = findRule(m, c.q, word[c.pos] ?? '', c.stack[0] ?? '');
    if (!r) break;
    if (n >= limit || c.stack.length + r.push.length - 1 > STACK_LIMIT) return { steps, status: accepted ? 'accept' : 'limit' };
    c = { q: r.p, pos: c.pos + (r.a ? 1 : 0), stack: r.push + c.stack.slice(1), used: r };
    steps.push(c);
    if (c.pos === word.length && m.finals.includes(c.q)) accepted = true;
  }
  return { steps, status: accepted ? 'accept' : c.pos < word.length ? 'stuck' : 'reject' };
}

export const accepts = (m: Pda, word: string): boolean => run(m, word).status === 'accept';

/** Höchste Kellerhöhe ohne das Startzeichen. */
export const maxHeight = (r: Run): number => Math.max(...r.steps.map((s) => s.stack.length - 1));

/** Nur Zeichen aus dem Alphabet, begrenzte Länge. */
export const cleanWord = (w: string, alphabet: readonly string[], max = MAX_WORD): string => [...w].filter((c) => alphabet.includes(c)).join('').slice(0, max);

/** Alle Wörter bis zur Länge `max`, kürzeste zuerst. */
export function allWords(alphabet: readonly string[], max: number): string[] {
  const out = [''];
  let level = [''];
  for (let n = 1; n <= max; n++) {
    level = level.flatMap((w) => alphabet.map((c) => w + c));
    out.push(...level);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Referenzfunktionen (unabhängig vom Automaten)                       */
/* ------------------------------------------------------------------ */

export function balanced(w: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[' };
  const open: string[] = [];
  for (const c of w) {
    if (c === '(' || c === '[') open.push(c);
    else if (open.pop() !== pairs[c]) return false;
  }
  return open.length === 0;
}

const count = (w: string, c: string) => [...w].filter((x) => x === c).length;

export const isAnBn = (w: string): boolean => w === 'a'.repeat(w.length / 2) + 'b'.repeat(w.length / 2);
export const isAnB2n = (w: string): boolean => w.length % 3 === 0 && w === 'a'.repeat(w.length / 3) + 'b'.repeat((2 * w.length) / 3);
export const isAnBnCn = (w: string): boolean => w.length % 3 === 0 && w === ['a', 'b', 'c'].map((c) => c.repeat(w.length / 3)).join('');
export const isMirror = (w: string): boolean => {
  const half = (w.length - 1) / 2;
  if (w.length % 2 === 0 || w[half] !== 'c') return false;
  const left = w.slice(0, half);
  return !left.includes('c') && w.slice(half + 1) === [...left].reverse().join('');
};
export const sameCount = (w: string): boolean => count(w, 'a') === count(w, 'b');

/* ------------------------------------------------------------------ */
/* Eigene Regeln: kompakter Code für geteilte Links                    */
/* ------------------------------------------------------------------ */

export const INPUT_SYMBOLS = ['a', 'b', 'c', '(', ')', '[', ']'] as const;
export const OWN_STACK = [BOTTOM, 'A', 'B'] as const;

export interface OwnRules {
  finals: number[];
  rules: Rule[];
}

/** `13~0a#1A#.1bA2` – Endzustände, dann Regeln `q a X p γ` (ε-Eingabe als `_`). */
export function encodeRules(o: OwnRules): string {
  const finals = [...o.finals].sort().join('');
  return `${finals}~${o.rules.map((r) => `${r.q}${r.a || '_'}${r.X}${r.p}${r.push}`).join('.')}`;
}

/** Code lesen; `null` bei jedem Fehler (auch bei nicht deterministischen Regeln). */
export function decodeRules(code: string): OwnRules | null {
  if (typeof code !== 'string' || code.length > CODE_LENGTH) return null;
  const parts = code.split('~');
  if (parts.length !== 2) return null;
  const [head, body] = parts as [string, string];
  if (!/^[0-5]{0,6}$/.test(head)) return null;
  const finals = [...head].map(Number);
  if (new Set(finals).size !== finals.length) return null;
  const rules: Rule[] = [];
  for (const part of body ? body.split('.') : []) {
    const found = /^([0-5])([abc()[\]_])([#AB])([0-5])([#AB]{0,3})$/.exec(part);
    if (!found) return null;
    rules.push({ q: Number(found[1]), a: found[2] === '_' ? '' : found[2]!, X: found[3]!, p: Number(found[4]), push: found[5]! });
  }
  if (rules.length > MAX_RULES || conflict(rules)) return null;
  return { finals, rules };
}

export function ownPda(o: OwnRules, inputs: readonly string[]): Pda {
  const states = Math.max(1, ...o.rules.flatMap((r) => [r.q + 1, r.p + 1]), ...o.finals.map((f) => f + 1));
  return { states, finals: o.finals, inputs, rules: o.rules };
}
