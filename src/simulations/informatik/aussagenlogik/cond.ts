/**
 * Bedingungen aus Programmen (Python-nah): Vergleiche, Rechnen mit ganzen
 * Zahlen, `not`, `and`, `or`. Ausgewertet wie in Python: von links, mit
 * Kurzschluss; Zahlen ungleich 0 zählen als wahr, `and`/`or` geben den Wert
 * eines Operanden weiter. Jeder Schritt wird festgehalten.
 */
export type CmpOp = '==' | '!=' | '<' | '<=' | '>' | '>=';
export type ArithOp = '+' | '-' | '*' | '//' | '%';
export type Value = number | boolean;

export type CNode =
  | { k: 'num'; v: number }
  | { k: 'bool'; v: boolean }
  | { k: 'name'; name: string }
  | { k: 'arith'; op: ArithOp; a: CNode; b: CNode }
  | { k: 'cmp'; op: CmpOp; a: CNode; b: CNode }
  | { k: 'not'; a: CNode }
  | { k: 'and' | 'or'; a: CNode; b: CNode };

export const MAX_COND = 60;
/** Meiste Bausteine eines Ausdrucks, damit die Schritte auf die Bühne passen. */
const MAX_NODES = 21;

export type CondErrorCode = 'empty' | 'long' | 'char' | 'name' | 'assign' | 'chain' | 'expect' | 'paren' | 'end' | 'many';
export interface CondError {
  code: CondErrorCode;
  what: string;
}
export type CondParse = { ok: true; node: CNode } | { ok: false; error: CondError };

class Stop {
  constructor(public error: CondError) {}
}

const TOKEN = /^(\s+|\d+|[A-Za-z_][A-Za-z_0-9]*|==|!=|<=|>=|\/\/|[<>+\-*%()=])/;

export function parseCond(src: string, names: readonly string[]): CondParse {
  const bad = (code: CondErrorCode, what = ''): CondParse => ({ ok: false, error: { code, what } });
  if (!src.trim()) return bad('empty');
  if (src.length > MAX_COND) return bad('long');
  const toks: string[] = [];
  for (let rest = src; rest; ) {
    const m = TOKEN.exec(rest)?.[0];
    if (!m) return bad('char', rest[0]);
    if (m.trim()) toks.push(m);
    rest = rest.slice(m.length);
  }
  let p = 0;
  let nodes = 0;
  const peek = () => toks[p] ?? '';
  const fail = (code: CondErrorCode, what = peek()): never => {
    throw new Stop({ code, what });
  };
  const make = <T extends CNode>(n: T): T => {
    if (++nodes > MAX_NODES) fail('many');
    return n;
  };
  const atom = (): CNode => {
    const t = peek();
    if (!t) return fail('end');
    p++;
    if (/^\d+$/.test(t)) return t.length > 6 ? fail('long', t) : make({ k: 'num', v: Number(t) });
    if (t === 'True' || t === 'False') return make({ k: 'bool', v: t === 'True' });
    if (t === '-') {
      const a = atom();
      return a.k === 'num' ? { k: 'num', v: -a.v } : fail('expect', t);
    }
    if (t === '(') {
      const inner = or();
      if (peek() !== ')') fail('paren');
      p++;
      return inner;
    }
    if (/^[A-Za-z_]/.test(t) && !['and', 'or', 'not'].includes(t)) return names.includes(t) ? make({ k: 'name', name: t }) : fail('name', t);
    return fail('expect', t);
  };
  const term = (): CNode => {
    let a = atom();
    while (peek() === '*' || peek() === '//' || peek() === '%') {
      const op = toks[p++] as ArithOp;
      a = make({ k: 'arith', op, a, b: atom() });
    }
    return a;
  };
  const sum = (): CNode => {
    let a = term();
    while (peek() === '+' || peek() === '-') {
      const op = toks[p++] as ArithOp;
      a = make({ k: 'arith', op, a, b: term() });
    }
    return a;
  };
  const isCmp = (t: string) => ['==', '!=', '<', '<=', '>', '>='].includes(t);
  const cmp = (): CNode => {
    const a = sum();
    if (peek() === '=') return fail('assign');
    if (!isCmp(peek())) return a;
    const op = toks[p++] as CmpOp;
    const node = make({ k: 'cmp', op, a, b: sum() });
    if (isCmp(peek())) return fail('chain');
    return node;
  };
  const not = (): CNode => {
    if (peek() !== 'not') return cmp();
    p++;
    return make({ k: 'not', a: not() });
  };
  const and = (): CNode => {
    let a = not();
    while (peek() === 'and') {
      p++;
      a = make({ k: 'and', a, b: not() });
    }
    return a;
  };
  const or = (): CNode => {
    let a = and();
    while (peek() === 'or') {
      p++;
      a = make({ k: 'or', a, b: and() });
    }
    return a;
  };
  try {
    const node = or();
    if (p < toks.length) fail(peek() === ')' ? 'paren' : peek() === '=' ? 'assign' : 'expect');
    return { ok: true, node };
  } catch (e) {
    if (e instanceof Stop) return { ok: false, error: e.error };
    throw e;
  }
}

const PREC = { or: 1, and: 2, not: 3, cmp: 4, sum: 5, term: 6, atom: 7 };
const precOf = (n: CNode): number =>
  n.k === 'or' || n.k === 'and' || n.k === 'not' || n.k === 'cmp' ? PREC[n.k] : n.k === 'arith' ? (n.op === '+' || n.op === '-' ? PREC.sum : PREC.term) : PREC.atom;

/** Als Programmtext; `full` klammert jede logische Verknüpfung (zeigt die Rangfolge). */
export function formatCond(n: CNode, full = false): string {
  const wrap = (c: CNode, min: number): string => {
    const s = formatCond(c, full);
    const logic = c.k === 'and' || c.k === 'or' || c.k === 'not';
    return precOf(c) < min || (full && logic) ? `(${s})` : s;
  };
  switch (n.k) {
    case 'num':
      return String(n.v);
    case 'bool':
      return n.v ? 'True' : 'False';
    case 'name':
      return n.name;
    case 'not':
      return `not ${wrap(n.a, PREC.not)}`;
    case 'and':
    case 'or':
      return `${wrap(n.a, PREC[n.k])} ${n.k} ${wrap(n.b, PREC[n.k] + 1)}`;
    case 'cmp':
      return `${wrap(n.a, PREC.sum)} ${n.op} ${wrap(n.b, PREC.sum)}`;
    case 'arith':
      return `${wrap(n.a, precOf(n))} ${n.op} ${wrap(n.b, precOf(n) + 1)}`;
  }
}

export const truthy = (v: Value): boolean => v !== false && v !== 0;
export const showValue = (v: Value): string => (typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

export interface CondStep {
  /** `cmp` Vergleich, `not`, `and`, `or`, `value` einzelner Wert als Bedingung, `skip` übersprungen, `error`. */
  kind: 'cmp' | 'not' | 'and' | 'or' | 'value' | 'skip' | 'error';
  /** Teilausdruck, wie er im Programm steht. */
  source: string;
  /** Derselbe Ausdruck mit eingesetzten Werten. */
  filled: string;
  value: Value | null;
}

export interface CondRun {
  steps: CondStep[];
  /** `null` bei Laufzeitfehler (Division durch 0). */
  result: Value | null;
  /** Zahl der ausgewerteten Vergleiche. */
  comparisons: number;
  skipped: number;
}

export function runCond(node: CNode, env: Readonly<Record<string, Value>>): CondRun {
  const steps: CondStep[] = [];
  let comparisons = 0;
  let skipped = 0;
  class DivZero {
    constructor(public node: CNode) {}
  }
  const num = (v: Value): number => (typeof v === 'boolean' ? Number(v) : v);
  const arith = (n: CNode): { value: Value; text: string } => {
    if (n.k === 'arith') {
      const a = arith(n.a);
      const b = arith(n.b);
      const x = num(a.value);
      const y = num(b.value);
      if ((n.op === '//' || n.op === '%') && y === 0) throw new DivZero(n);
      const value = n.op === '+' ? x + y : n.op === '-' ? x - y : n.op === '*' ? x * y : n.op === '//' ? Math.floor(x / y) : ((x % y) + y) % y;
      return { value, text: `${a.text} ${n.op} ${b.text}` };
    }
    if (n.k === 'name') return { value: env[n.name]!, text: showValue(env[n.name]!) };
    if (n.k === 'num' || n.k === 'bool') return { value: n.v, text: showValue(n.v) };
    const value = go(n);
    return { value, text: showValue(value) };
  };
  /** Wert eines Teils, der direkt logisch verwendet wird: eigener Schritt, wenn er nur ein Wert ist. */
  const operand = (n: CNode): Value => {
    if (n.k === 'cmp' || n.k === 'and' || n.k === 'or' || n.k === 'not') return go(n);
    const r = arith(n);
    if (n.k !== 'bool') steps.push({ kind: 'value', source: formatCond(n), filled: r.text, value: r.value });
    return r.value;
  };
  const go = (n: CNode): Value => {
    if (n.k === 'cmp') {
      const a = arith(n.a);
      const b = arith(n.b);
      const x = num(a.value);
      const y = num(b.value);
      const value = n.op === '==' ? x === y : n.op === '!=' ? x !== y : n.op === '<' ? x < y : n.op === '<=' ? x <= y : n.op === '>' ? x > y : x >= y;
      comparisons++;
      steps.push({ kind: 'cmp', source: formatCond(n), filled: `${a.text} ${n.op} ${b.text}`, value });
      return value;
    }
    if (n.k === 'not') {
      const a = operand(n.a);
      const value = !truthy(a);
      steps.push({ kind: 'not', source: formatCond(n), filled: `not ${showValue(a)}`, value });
      return value;
    }
    if (n.k === 'and' || n.k === 'or') {
      const a = operand(n.a);
      const decided = n.k === 'and' ? !truthy(a) : truthy(a);
      if (decided) {
        skipped++;
        steps.push({ kind: 'skip', source: formatCond(n.b), filled: '', value: null });
        steps.push({ kind: n.k, source: formatCond(n), filled: `${showValue(a)} ${n.k} …`, value: a });
        return a;
      }
      const b = operand(n.b);
      steps.push({ kind: n.k, source: formatCond(n), filled: `${showValue(a)} ${n.k} ${showValue(b)}`, value: b });
      return b;
    }
    return arith(n).value;
  };
  try {
    const result = operand(node);
    return { steps, result, comparisons, skipped };
  } catch (e) {
    if (!(e instanceof DivZero)) throw e;
    steps.push({ kind: 'error', source: formatCond(e.node), filled: '', value: null });
    return { steps, result: null, comparisons, skipped };
  }
}
