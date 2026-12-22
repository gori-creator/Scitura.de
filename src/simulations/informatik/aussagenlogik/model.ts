/**
 * Aussagenlogik: eigener Parser (kein `eval`), Auswertung, Ausgabe als Text und
 * Wahrheitstafeln. Wahrheitswerte sind 0 und 1. Zeilen einer Tafel sind als
 * Binärzahlen nummeriert, die erste Variable ist die höchste Stelle.
 */

export type Bit = 0 | 1;
export type NaryKind = 'and' | 'or' | 'xor';

export type Node =
  | { k: 'var'; name: string }
  | { k: 'const'; v: Bit }
  | { k: 'not'; a: Node }
  | { k: NaryKind; args: Node[] }
  | { k: 'imp'; a: Node; b: Node };

export const VAR_NAMES = ['A', 'B', 'C', 'D'] as const;
/** Längste Eingabe und meiste Verknüpfungen (= Zwischenspalten). */
export const MAX_EXPR = 60;
export const MAX_OPS = 9;

export const V = (name: string): Node => ({ k: 'var', name });
export const C = (v: Bit): Node => ({ k: 'const', v });
export const NOT = (a: Node): Node => ({ k: 'not', a });
export const nary = (k: NaryKind, args: Node[]): Node => (args.length === 1 ? args[0]! : { k, args });
export const AND = (...a: Node[]): Node => nary('and', a);
export const OR = (...a: Node[]): Node => nary('or', a);
export const XOR = (...a: Node[]): Node => nary('xor', a);
export const IMP = (a: Node, b: Node): Node => ({ k: 'imp', a, b });

/* ------------------------------ Parser -------------------------------- */

export type ParseErrorCode = 'empty' | 'long' | 'char' | 'word' | 'expect' | 'paren' | 'end' | 'many';
export interface ParseError {
  code: ParseErrorCode;
  /** Stelle im Text (ab 0). */
  at: number;
  what: string;
}
export type ParseResult = { ok: true; node: Node } | { ok: false; error: ParseError };

interface Tok {
  t: 'var' | 'const' | 'not' | NaryKind | 'imp' | '(' | ')' | 'end';
  v: string;
  at: number;
}

const WORDS: Record<string, Tok['t']> = { not: 'not', nicht: 'not', and: 'and', und: 'and', or: 'or', oder: 'or', xor: 'xor', true: 'const', false: 'const', wahr: 'const', falsch: 'const' };
const SIGNS: [string, Tok['t']][] = [
  ['->', 'imp'],
  ['=>', 'imp'],
  ['→', 'imp'],
  ['¬', 'not'],
  ['!', 'not'],
  ['~', 'not'],
  ['∧', 'and'],
  ['&', 'and'],
  ['∨', 'or'],
  ['|', 'or'],
  ['⊕', 'xor'],
  ['⊻', 'xor'],
  ['(', '('],
  [')', ')'],
];

function tokenize(src: string): Tok[] | ParseError {
  const out: Tok[] = [];
  let i = 0;
  outer: while (i < src.length) {
    const ch = src[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    for (const [sign, t] of SIGNS)
      if (src.startsWith(sign, i)) {
        out.push({ t, v: sign, at: i });
        i += sign.length;
        continue outer;
      }
    if (ch === '0' || ch === '1') {
      out.push({ t: 'const', v: ch, at: i });
      i++;
      continue;
    }
    const word = /^[A-Za-zÄÖÜäöüß]+/.exec(src.slice(i))?.[0];
    if (!word) return { code: 'char', at: i, what: ch };
    const low = word.toLowerCase();
    const known = Object.prototype.hasOwnProperty.call(WORDS, low) ? WORDS[low]! : null;
    if (known) out.push({ t: known, v: known === 'const' ? (low === 'true' || low === 'wahr' ? '1' : '0') : low, at: i });
    else if (word.length === 1 && 'ABCD'.includes(word.toUpperCase())) out.push({ t: 'var', v: word.toUpperCase(), at: i });
    else return { code: 'word', at: i, what: word };
    i += word.length;
  }
  out.push({ t: 'end', v: '', at: src.length });
  return out;
}

class Stop {
  constructor(public error: ParseError) {}
}

/** Zahl der Verknüpfungen im Baum. */
export function countOps(n: Node): number {
  if (n.k === 'var' || n.k === 'const') return 0;
  if (n.k === 'not') return 1 + countOps(n.a);
  if (n.k === 'imp') return 1 + countOps(n.a) + countOps(n.b);
  return 1 + n.args.reduce((s, a) => s + countOps(a), 0);
}

/**
 * Ausdruck lesen. Rangfolge: nicht, und, entweder-oder, oder, wenn-dann
 * (wenn-dann ist rechtsgebunden). Gleiche Verknüpfungen hintereinander werden
 * zu einer mit mehreren Teilen zusammengefasst.
 */
export function parse(src: string): ParseResult {
  if (!src.trim()) return { ok: false, error: { code: 'empty', at: 0, what: '' } };
  if (src.length > MAX_EXPR) return { ok: false, error: { code: 'long', at: MAX_EXPR, what: '' } };
  const toks = tokenize(src);
  if (!Array.isArray(toks)) return { ok: false, error: toks };
  let p = 0;
  const peek = () => toks[p]!;
  const fail = (code: ParseErrorCode): never => {
    throw new Stop({ code, at: peek().at, what: peek().v });
  };
  const level = (kind: NaryKind, next: () => Node): Node => {
    const args = [next()];
    while (peek().t === kind) {
      p++;
      args.push(next());
    }
    return nary(kind, args);
  };
  const atom = (): Node => {
    const t = peek();
    if (t.t === 'var') {
      p++;
      return V(t.v);
    }
    if (t.t === 'const') {
      p++;
      return C(t.v === '1' ? 1 : 0);
    }
    if (t.t === '(') {
      p++;
      const inner = imp();
      if (peek().t !== ')') fail('paren');
      p++;
      return inner;
    }
    return fail(t.t === 'end' ? 'end' : 'expect');
  };
  const unary = (): Node => {
    if (peek().t === 'not') {
      p++;
      return NOT(unary());
    }
    return atom();
  };
  const and = () => level('and', unary);
  const xor = () => level('xor', and);
  const or = () => level('or', xor);
  const imp = (): Node => {
    const a = or();
    if (peek().t !== 'imp') return a;
    p++;
    return IMP(a, imp());
  };
  try {
    const node = imp();
    if (peek().t !== 'end') fail(peek().t === ')' ? 'paren' : 'expect');
    if (countOps(node) > MAX_OPS) return { ok: false, error: { code: 'many', at: 0, what: '' } };
    return { ok: true, node };
  } catch (e) {
    if (e instanceof Stop) return { ok: false, error: e.error };
    throw e;
  }
}

/* ------------------------------ Ausgabe ------------------------------- */

export type Notation = 'sym' | 'code';
const SYM: Record<NaryKind | 'not' | 'imp', string> = { and: '∧', or: '∨', xor: '⊕', not: '¬', imp: '→' };
const PREC: Record<Node['k'], number> = { imp: 1, or: 2, xor: 3, and: 4, not: 5, var: 6, const: 6 };

/**
 * Als Text. `and` in `or`/`xor` wird immer geklammert, damit niemand die
 * Rangfolge raten muss. `code`: Schreibweise der Lehrsprache.
 */
export function format(n: Node, notation: Notation = 'sym'): string {
  const word = notation === 'code';
  const wrap = (child: Node, parent: number): string => {
    const s = format(child, notation);
    const prec = PREC[child.k];
    return prec <= parent && child.k !== 'not' && child.k !== 'var' && child.k !== 'const' ? `(${s})` : s;
  };
  switch (n.k) {
    case 'var':
      return n.name;
    case 'const':
      return word ? (n.v ? 'True' : 'False') : String(n.v);
    case 'not':
      return (word ? 'not ' : SYM.not) + wrap(n.a, PREC.not - 1);
    case 'imp':
      return `${wrap(n.a, PREC.imp)} → ${n.b.k === 'imp' ? format(n.b, notation) : wrap(n.b, PREC.imp)}`;
    default:
      return n.args.map((a) => wrap(a, PREC[n.k])).join(` ${word ? n.k : SYM[n.k]} `);
  }
}

/* ------------------------------ Auswertung ---------------------------- */

export type Assignment = Record<string, Bit>;

export function evaluate(n: Node, values: Assignment): Bit {
  switch (n.k) {
    case 'var':
      return values[n.name] ?? 0;
    case 'const':
      return n.v;
    case 'not':
      return evaluate(n.a, values) ? 0 : 1;
    case 'imp':
      return !evaluate(n.a, values) || evaluate(n.b, values) ? 1 : 0;
    case 'and':
      return n.args.every((a) => evaluate(a, values) === 1) ? 1 : 0;
    case 'or':
      return n.args.some((a) => evaluate(a, values) === 1) ? 1 : 0;
    case 'xor':
      return (n.args.reduce((s, a) => s + evaluate(a, values), 0) % 2) as Bit;
  }
}

export function variables(...nodes: Node[]): string[] {
  const found = new Set<string>();
  const walk = (n: Node): void => {
    if (n.k === 'var') found.add(n.name);
    else if (n.k === 'not') walk(n.a);
    else if (n.k === 'imp') {
      walk(n.a);
      walk(n.b);
    } else if (n.k !== 'const') n.args.forEach(walk);
  };
  nodes.forEach(walk);
  return VAR_NAMES.filter((v) => found.has(v));
}

export function assignment(vars: readonly string[], row: number): Assignment {
  return Object.fromEntries(vars.map((v, i) => [v, ((row >> (vars.length - 1 - i)) & 1) as Bit]));
}

export function tableOf(n: Node, vars: readonly string[] = variables(n)): Bit[] {
  return Array.from({ length: 1 << vars.length }, (_, row) => evaluate(n, assignment(vars, row)));
}

/** Zeilen, in denen sich zwei Ausdrücke unterscheiden (über alle Variablen beider). */
export function differences(a: Node, b: Node): { vars: string[]; rows: number[]; left: Bit[]; right: Bit[] } {
  const vars = variables(a, b);
  const left = tableOf(a, vars);
  const right = tableOf(b, vars);
  return { vars, left, right, rows: left.flatMap((v, i) => (v !== right[i] ? [i] : [])) };
}

export interface Column {
  node: Node;
  /** Text mit Variablen, z. B. „¬C“. */
  text: string;
  /** Text mit Verweisen auf frühere Spalten, z. B. „A ∧ Z1“. */
  short: string;
  values: Bit[];
}

/** Zwischenspalten und Ergebnisspalte (zuletzt): jeder verschiedene Teilausdruck einmal. */
export function columns(root: Node, vars: readonly string[] = variables(root)): Column[] {
  const list: Column[] = [];
  const index = new Map<string, number>();
  const ref = (n: Node): Node => {
    const i = index.get(format(n));
    return i === undefined ? n : V(`Z${i + 1}`);
  };
  const walk = (n: Node): void => {
    if (n.k === 'var' || n.k === 'const') return;
    if (n.k === 'not') walk(n.a);
    else if (n.k === 'imp') {
      walk(n.a);
      walk(n.b);
    } else n.args.forEach(walk);
    const text = format(n);
    if (index.has(text)) return;
    const shortNode: Node = n.k === 'not' ? NOT(ref(n.a)) : n.k === 'imp' ? IMP(ref(n.a), ref(n.b)) : { k: n.k, args: n.args.map(ref) };
    index.set(text, list.length);
    list.push({ node: n, text, short: format(shortNode), values: tableOf(n, vars) });
  };
  walk(root);
  if (!list.length) list.push({ node: root, text: format(root), short: format(root), values: tableOf(root, vars) });
  return list;
}

/* --------------------------- Selbst ausfüllen ------------------------- */

/** Eingetragene Felder: je Zeile und Spalte `0`, `1` oder `-` (leer). */
export function decodeFill(s: string, rows: number, cols: number): (Bit | null)[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const ch = s[r * cols + c];
      return ch === '0' ? 0 : ch === '1' ? 1 : null;
    }),
  );
}

export const encodeFill = (cells: readonly (readonly (Bit | null)[])[]): string => cells.map((r) => r.map((v) => (v === null ? '-' : v)).join('')).join('');

/** Antippen: leer → 1 → 0 → leer. */
export const cycle = (v: Bit | null): Bit | null => (v === null ? 1 : v === 1 ? 0 : null);

export function checkFill(cells: readonly (readonly (Bit | null)[])[], cols: readonly Column[]): { right: number; wrong: number; open: number; total: number } {
  let right = 0;
  let wrong = 0;
  let open = 0;
  cells.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v === null) open++;
      else if (v === cols[c]!.values[r]) right++;
      else wrong++;
    }),
  );
  return { right, wrong, open, total: right + wrong + open };
}
