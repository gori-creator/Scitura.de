/**
 * Formeln einer kleinen Tabellenkalkulation: lesen, rechnen, in beiden
 * Schreibweisen ausgeben und beim Kopieren verschieben. Gelesen werden die
 * Funktionsnamen beider Sprachen; das Semikolon trennt immer, das Komma ist
 * im Deutschen das Dezimalzeichen und im Englischen ein Trennzeichen.
 */
export type Lang = 'de' | 'en';
export const FUNCTIONS = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'IF', 'ROUND'] as const;
export type Fn = (typeof FUNCTIONS)[number];
const GERMAN: Record<Fn, string> = { SUM: 'SUMME', AVERAGE: 'MITTELWERT', MAX: 'MAX', MIN: 'MIN', COUNT: 'ANZAHL', IF: 'WENN', ROUND: 'RUNDEN' };
export const fnName = (f: Fn, lang: Lang): string => (lang === 'de' ? GERMAN[f] : f);

export interface Ref {
  /** Spalte ab 0 (A = 0) und Zeile ab 1. */
  col: number;
  row: number;
  absCol: boolean;
  absRow: boolean;
}
export type Op = '+' | '-' | '*' | '/' | '=' | '<>' | '<' | '<=' | '>' | '>=';
export type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'text'; value: string }
  | { kind: 'ref'; ref: Ref }
  | { kind: 'range'; from: Ref; to: Ref }
  | { kind: 'neg'; arg: Expr }
  | { kind: 'bin'; op: Op; left: Expr; right: Expr }
  | { kind: 'call'; fn: Fn; args: Expr[] };

/** Warum eine Formel nicht gelesen werden kann (Schlüssel der Texte `f_…`). */
export type Problem = 'start' | 'empty' | 'char' | 'end' | 'fn' | 'args' | 'paren' | 'range' | 'cell' | 'quote';
export type Parsed = { ok: true; expr: Expr } | { ok: false; problem: Problem; word: string };

export const COLS = 6;
export const ROWS = 8;
export const colName = (c: number): string => String.fromCharCode(65 + c);
export const addr = (c: number, r: number): string => `${colName(c)}${r}`;
export const inSheet = (c: number, r: number): boolean => c >= 0 && c < COLS && r >= 1 && r <= ROWS;

type Token = { t: 'num'; v: number } | { t: 'str'; v: string } | { t: 'word'; v: string } | { t: 'sym'; v: string };
class Stop extends Error {
  constructor(
    readonly problem: Problem,
    readonly word = '',
  ) {
    super(problem);
  }
}
function tokens(src: string, lang: Lang): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (c === ' ') {
      i++;
      continue;
    }
    if (c === '"' || c === '„' || c === '“' || c === '”') {
      let j = i + 1;
      while (j < src.length && !'"“”'.includes(src[j]!)) j++;
      if (j >= src.length) throw new Stop('quote');
      out.push({ t: 'str', v: src.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    if (c >= '0' && c <= '9') {
      const m = /^\d+/.exec(src.slice(i))![0];
      let j = i + m.length;
      const sep = src[j];
      // Punkt gilt in beiden Sprachen als Dezimalzeichen, das Komma nur im Deutschen
      const frac = sep === '.' || (sep === ',' && lang === 'de') ? /^\d+/.exec(src.slice(j + 1))?.[0] : undefined;
      if (frac) j += 1 + frac.length;
      out.push({ t: 'num', v: Number(frac ? `${m}.${frac}` : m) });
      i = j;
      continue;
    }
    const word = /^[A-Za-zÄÖÜäöü$][A-Za-zÄÖÜäöü$0-9]*/.exec(src.slice(i))?.[0];
    if (word) {
      out.push({ t: 'word', v: word.toUpperCase() });
      i += word.length;
      continue;
    }
    const two = src.slice(i, i + 2);
    const sym = ['<=', '>=', '<>'].includes(two) ? two : c;
    const plain = { '·': '*', '×': '*', ':': ':', '−': '-', '≤': '<=', '≥': '>=', '≠': '<>' }[sym] ?? sym;
    if (!['+', '-', '*', '/', '=', '<', '>', '<=', '>=', '<>', '(', ')', ':', ';', ','].includes(plain)) throw new Stop('char', c);
    out.push({ t: 'sym', v: plain === ',' ? ';' : plain });
    i += sym.length;
  }
  return out;
}
function readRef(word: string): Ref | null {
  const m = /^(\$?)([A-Z])(\$?)(\d{1,2})$/.exec(word);
  if (!m) return null;
  const col = m[2]!.charCodeAt(0) - 65;
  const row = Number(m[4]);
  if (!inSheet(col, row)) throw new Stop('cell', word);
  return { col, row, absCol: m[1] === '$', absRow: m[3] === '$' };
}
const LEVELS: readonly (readonly string[])[] = [
  ['=', '<>', '<', '<=', '>', '>='],
  ['+', '-'],
  ['*', '/'],
];
/** Anzahl der Argumente: mindestens, höchstens. */
const ARITY: Record<Fn, readonly [number, number]> = { SUM: [1, 9], AVERAGE: [1, 9], MAX: [1, 9], MIN: [1, 9], COUNT: [1, 9], IF: [3, 3], ROUND: [2, 2] };

export function parse(src: string, lang: Lang): Parsed {
  try {
    const s = src.trim();
    if (!s) throw new Stop('empty');
    if (!s.startsWith('=')) throw new Stop('start');
    const list = tokens(s.slice(1), lang);
    let i = 0;
    const isSym = (v: string) => list[i]?.t === 'sym' && list[i]!.v === v;
    const level = (n: number): Expr => {
      if (n === LEVELS.length) return unary();
      let left = level(n + 1);
      while (list[i]?.t === 'sym' && LEVELS[n]!.includes(String(list[i]!.v))) {
        const op = list[i++]!.v as Op;
        left = { kind: 'bin', op, left, right: level(n + 1) };
      }
      return left;
    };
    const unary = (): Expr => {
      if (!isSym('-')) return atom();
      i++;
      return { kind: 'neg', arg: unary() };
    };
    const atom = (): Expr => {
      const t = list[i++];
      if (!t) throw new Stop('end');
      if (t.t === 'num') return { kind: 'num', value: t.v };
      if (t.t === 'str') return { kind: 'text', value: t.v };
      if (t.t === 'word') return word(t.v);
      if (t.v !== '(') throw new Stop('char', t.v);
      const e = level(0);
      if (!isSym(')')) throw new Stop('paren');
      i++;
      return e;
    };
    const word = (w: string): Expr => {
      if (isSym('(')) {
        const fn = FUNCTIONS.find((f) => f === w || GERMAN[f] === w);
        if (!fn) throw new Stop('fn', w);
        i++;
        const args: Expr[] = [];
        while (!isSym(')')) {
          if (args.length) {
            if (!isSym(';')) throw new Stop(i >= list.length ? 'paren' : 'char', String(list[i]?.v ?? ''));
            i++;
          }
          args.push(level(0));
        }
        i++;
        const [min, max] = ARITY[fn];
        if (args.length < min || args.length > max) throw new Stop('args', w);
        // Bereiche nur dort, wo viele Werte erlaubt sind
        if ((fn === 'IF' || fn === 'ROUND') && args.some((a) => a.kind === 'range')) throw new Stop('range');
        return { kind: 'call', fn, args };
      }
      const from = readRef(w);
      if (!from) throw new Stop('fn', w);
      if (!isSym(':')) return { kind: 'ref', ref: from };
      i++;
      const next = list[i++];
      const to = next?.t === 'word' ? readRef(next.v) : null;
      if (!to) throw new Stop('range');
      return { kind: 'range', from, to };
    };
    const expr = level(0);
    if (i < list.length) throw new Stop(isSym(')') ? 'paren' : 'char', String(list[i]!.v));
    // Ein Bereich ergibt nur in einer Funktion einen Wert
    if (strayRange(expr)) throw new Stop('range');
    return { ok: true, expr };
  } catch (e) {
    if (e instanceof Stop) return { ok: false, problem: e.problem, word: e.word };
    throw e;
  }
}
function strayRange(e: Expr): boolean {
  if (e.kind === 'range') return true;
  if (e.kind === 'neg') return strayRange(e.arg);
  if (e.kind === 'bin') return strayRange(e.left) || strayRange(e.right);
  return e.kind === 'call' && e.args.some((a) => a.kind !== 'range' && strayRange(a));
}

/* ---------------- Ausgeben ---------------- */
export const refText = (r: Ref): string => `${r.absCol ? '$' : ''}${inSheet(r.col, r.row) ? colName(r.col) : '?'}${r.absRow ? '$' : ''}${r.row}`;
const rank = (e: Expr): number => (e.kind === 'bin' ? LEVELS.findIndex((l) => l.includes(e.op)) : e.kind === 'neg' ? 2.5 : 3);
/** Schreibweise: `link` ist in beiden Sprachen lesbar (englische Namen, Semikolon, Punkt) und steht in geteilten Adressen. */
export type Style = Lang | 'link';
export function show(e: Expr, lang: Style): string {
  switch (e.kind) {
    case 'num':
      return lang === 'de' ? String(e.value).replace('.', ',') : String(e.value);
    case 'text':
      return `"${e.value}"`;
    case 'ref':
      return inSheet(e.ref.col, e.ref.row) ? refText(e.ref) : errorText('ref', lang === 'de' ? 'de' : 'en');
    case 'range':
      return inSheet(e.from.col, e.from.row) && inSheet(e.to.col, e.to.row) ? `${refText(e.from)}:${refText(e.to)}` : errorText('ref', lang === 'de' ? 'de' : 'en');
    case 'neg':
      return `-${rank(e.arg) < 2.5 ? `(${show(e.arg, lang)})` : show(e.arg, lang)}`;
    case 'bin': {
      const me = rank(e);
      const l = rank(e.left) < me ? `(${show(e.left, lang)})` : show(e.left, lang);
      const r = rank(e.right) <= me ? `(${show(e.right, lang)})` : show(e.right, lang);
      return `${l}${e.op}${r}`;
    }
    case 'call':
      return `${fnName(e.fn, lang === 'de' ? 'de' : 'en')}(${e.args.map((a) => show(a, lang)).join(lang === 'en' ? ',' : ';')})`;
  }
}
export const formulaText = (e: Expr, lang: Style): string => `=${show(e, lang)}`;

/** Beim Kopieren: relative Teile wandern mit, mit `$` festgehaltene bleiben. */
export const shiftRef = (r: Ref, dc: number, dr: number): Ref => ({ ...r, col: r.absCol ? r.col : r.col + dc, row: r.absRow ? r.row : r.row + dr });
export function shift(e: Expr, dc: number, dr: number): Expr {
  switch (e.kind) {
    case 'ref':
      return { kind: 'ref', ref: shiftRef(e.ref, dc, dr) };
    case 'range':
      return { kind: 'range', from: shiftRef(e.from, dc, dr), to: shiftRef(e.to, dc, dr) };
    case 'neg':
      return { kind: 'neg', arg: shift(e.arg, dc, dr) };
    case 'bin':
      return { ...e, left: shift(e.left, dc, dr), right: shift(e.right, dc, dr) };
    case 'call':
      return { ...e, args: e.args.map((a) => shift(a, dc, dr)) };
    default:
      return e;
  }
}
/** Alle Zellen, die eine Formel benutzt (Bereiche ausgeschrieben, ohne Doppelte). */
export function usedCells(e: Expr): string[] {
  const out = new Set<string>();
  const go = (x: Expr): void => {
    if (x.kind === 'ref') out.add(addr(x.ref.col, x.ref.row));
    else if (x.kind === 'range') for (const [c, r] of cellsOf(x.from, x.to)) out.add(addr(c, r));
    else if (x.kind === 'neg') go(x.arg);
    else if (x.kind === 'bin') {
      go(x.left);
      go(x.right);
    } else if (x.kind === 'call') x.args.forEach(go);
  };
  go(e);
  return [...out];
}
export function cellsOf(a: Ref, b: Ref): [number, number][] {
  const out: [number, number][] = [];
  for (let r = Math.min(a.row, b.row); r <= Math.max(a.row, b.row); r++) for (let c = Math.min(a.col, b.col); c <= Math.max(a.col, b.col); c++) out.push([c, r]);
  return out;
}

/* ---------------- Rechnen ---------------- */
export type ErrorKind = 'div' | 'value' | 'ref' | 'cycle' | 'syntax';
export interface Failure {
  error: ErrorKind;
}
export type Value = number | string | boolean | null | Failure;
export const failed = (v: Value): v is Failure => typeof v === 'object' && v !== null;
export const errorText = (k: ErrorKind, lang: Lang): string =>
  ({
    div: '#DIV/0!',
    value: lang === 'de' ? '#WERT!' : '#VALUE!',
    ref: lang === 'de' ? '#BEZUG!' : '#REF!',
    cycle: lang === 'de' ? '#ZIRKEL!' : '#CYCLE!',
    syntax: '#NAME?',
  })[k];
const fail = (error: ErrorKind): Failure => ({ error });
/** Rechenrauschen entfernen: 0,1 + 0,2 soll 0,3 sein. */
const tidy = (x: number): number => Number(x.toPrecision(12));

function number(v: Value): number | Failure {
  if (failed(v)) return v;
  if (v === null) return 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  return typeof v === 'number' ? v : fail('value');
}
function compare(op: Op, a: Value, b: Value): Value {
  // Leere Zellen zählen neben Zahlen als 0, neben Texten als leerer Text
  const x = a === null ? (typeof b === 'string' ? '' : 0) : a;
  const y = b === null ? (typeof a === 'string' ? '' : 0) : b;
  if (typeof x !== typeof y) return op === '<>' ? true : op === '=' ? false : fail('value');
  const [p, q] = typeof x === 'string' ? [x.toLowerCase(), (y as string).toLowerCase()] : [x as number, y as number];
  return { '=': p === q, '<>': p !== q, '<': p < q, '<=': p <= q, '>': p > q, '>=': p >= q }[op as '='];
}
export function evaluate(e: Expr, cell: (c: number, r: number) => Value): Value {
  const at = (r: Ref): Value => (inSheet(r.col, r.row) ? cell(r.col, r.row) : fail('ref'));
  switch (e.kind) {
    case 'num':
    case 'text':
      return e.value;
    case 'ref':
      return at(e.ref);
    case 'range':
      return fail('value');
    case 'neg': {
      const v = number(evaluate(e.arg, cell));
      return failed(v) ? v : -v;
    }
    case 'bin': {
      const a = evaluate(e.left, cell);
      const b = evaluate(e.right, cell);
      if (failed(a)) return a;
      if (failed(b)) return b;
      if (LEVELS[0]!.includes(e.op)) return compare(e.op, a, b);
      const x = number(a);
      const y = number(b);
      if (failed(x)) return x;
      if (failed(y)) return y;
      if (e.op === '/') return y === 0 ? fail('div') : tidy(x / y);
      return tidy(e.op === '+' ? x + y : e.op === '-' ? x - y : x * y);
    }
    case 'call':
      return call(e.fn, e.args, cell, at);
  }
}
function call(fn: Fn, args: readonly Expr[], cell: (c: number, r: number) => Value, at: (r: Ref) => Value): Value {
  if (fn === 'IF') {
    const test = evaluate(args[0]!, cell);
    if (failed(test)) return test;
    if (typeof test === 'string') return fail('value');
    return evaluate(args[test ? 1 : 2]!, cell);
  }
  if (fn === 'ROUND') {
    const x = number(evaluate(args[0]!, cell));
    const n = number(evaluate(args[1]!, cell));
    if (failed(x)) return x;
    if (failed(n)) return n;
    const f = 10 ** Math.max(-6, Math.min(6, Math.trunc(n)));
    return tidy((Math.sign(x) * Math.round(tidy(Math.abs(x) * f))) / f);
  }
  const list: number[] = [];
  for (const a of args) {
    const many = a.kind === 'range' || a.kind === 'ref';
    const values = a.kind === 'range' ? (inSheet(a.from.col, a.from.row) && inSheet(a.to.col, a.to.row) ? cellsOf(a.from, a.to).map(([c, r]) => cell(c, r)) : [fail('ref')]) : [a.kind === 'ref' ? at(a.ref) : evaluate(a, cell)];
    for (const v of values) {
      if (failed(v)) return v;
      // Texte und leere Zellen in Bereichen werden übergangen
      if (typeof v === 'number') list.push(v);
      else if (!many) {
        const x = number(v);
        if (failed(x)) return x;
        list.push(x);
      }
    }
  }
  const sum = list.reduce((a, b) => a + b, 0);
  if (fn === 'SUM') return tidy(sum);
  if (fn === 'COUNT') return list.length;
  if (fn === 'AVERAGE') return list.length ? tidy(sum / list.length) : fail('div');
  return list.length ? (fn === 'MAX' ? Math.max(...list) : Math.min(...list)) : 0;
}

/* ---------------- Tabelle ---------------- */
/** Inhalt einer Zelle: Zahl, Text oder Formel (als gelesener Ausdruck). */
export type Content = number | string | Expr;
export type Sheet = ReadonlyMap<string, Content>;
export const isFormula = (c: Content | undefined): c is Expr => typeof c === 'object';
/** Alle Werte einer Tabelle; Formeln, die sich im Kreis brauchen, ergeben einen Fehler. */
export function calculate(sheet: Sheet): (c: number, r: number) => Value {
  const done = new Map<string, Value>();
  const busy = new Set<string>();
  const cell = (c: number, r: number): Value => {
    const key = addr(c, r);
    if (done.has(key)) return done.get(key)!;
    const content = sheet.get(key);
    // Eine Formel, die nicht gelesen werden konnte, steht noch als Text da
    if (typeof content === 'string' && content.startsWith('=')) return fail('syntax');
    if (!isFormula(content)) return content ?? null;
    if (busy.has(key)) return fail('cycle');
    busy.add(key);
    const v = evaluate(content, cell);
    busy.delete(key);
    done.set(key, v);
    return v;
  };
  return cell;
}
