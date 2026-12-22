/**
 * Interpreter der Lehrsprache (Baum-Durchlauf, kein `eval`).
 *
 * Läuft ein Programm einmal vollständig durch und meldet jeden Schritt über
 * `onEvent`. Simulationen zeichnen daraus ihre Schrittliste auf (Kern:
 * `StepRecorder`) und zeigen sie mit dem Schritt-Player an.
 *
 * Schutzgrenzen (docs/agenten/QUALITAET-INFORMATIK.md 6): Zahl der Schritte,
 * Aufruftiefe, Listenlänge, Textlänge, Zahl der Ausgabezeilen. Jede Grenze
 * endet mit einer verständlichen Meldung, nie mit einem Absturz.
 */
import type { Expr, Program, Stmt, Target } from './ast';
import { walkStmts } from './ast';
import { LangError, type ErrorParams } from './errors';
import { parseProgram } from './parser';
import {
  BoundMethod,
  equals,
  isBuiltin,
  isNumeric,
  MAX_NEST,
  MAX_NESTED_ITEMS,
  nestingOk,
  numOf,
  PyFloat,
  PyList,
  PyRange,
  repr,
  str,
  truthy,
  typeKey,
  UserFunc,
  type Builtin,
  type CallInfo,
  type Value,
} from './values';

type DefStmt = Extract<Stmt, { k: 'def' }>;

/** Ereignisse während des Ablaufs (in der Reihenfolge, in der sie passieren). */
export type TraceEvent =
  /** Einfache Anweisung fertig ausgeführt (Zuweisung, Aufruf, `pass`). */
  | { k: 'stmt'; line: number; stmt: Stmt }
  /** Variable bekommt einen Wert (auch Zählvariable der `for`-Schleife, Angaben beim Aufruf). */
  | { k: 'assign'; line: number; name: string; old: Value | undefined; value: Value; local: boolean }
  /** Element einer Liste geändert. */
  | { k: 'setitem'; line: number; list: PyList; index: number; old: Value; value: Value }
  /** Bedingung von `if`, `elif` oder `while` geprüft. */
  | { k: 'cond'; line: number; kw: 'if' | 'elif' | 'while'; value: boolean }
  /** Keine Bedingung traf zu, `else`-Zweig beginnt. */
  | { k: 'else'; line: number }
  /** Neuer Durchlauf einer `for`-Schleife. */
  | { k: 'for'; line: number; var: string; value: Value; iteration: number; total: number }
  /** Schleife beendet. */
  | { k: 'loop-exit'; line: number; kw: 'for' | 'while'; iterations: number }
  /** Eigener Befehl festgelegt (noch nicht ausgeführt). */
  | { k: 'def'; line: number; name: string }
  /** Eigener Befehl wird aufgerufen (vor dem Körper). */
  | { k: 'call'; line: number; name: string; args: Value[]; depth: number }
  /** Rückkehr aus einem eigenen Befehl. */
  | { k: 'return'; line: number; name: string; value: Value; depth: number; callLine: number; /** Zeile, in der der Befehl endete. */ from: number }
  /** Eingebauter Befehl ausgeführt. */
  | { k: 'builtin'; line: number; name: string; args: Value[]; result: Value }
  | { k: 'print'; line: number; text: string }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number };

export interface InterpOptions {
  /** Zusätzliche eingebaute Befehle (z. B. Roboter-Befehle). */
  builtins?: readonly Builtin[];
  /** Höchstzahl der Schritte (Standard 10 000). */
  maxSteps?: number;
  /** Höchste Aufruftiefe eigener Befehle (Standard 50). */
  maxDepth?: number;
  /** Höchstlänge von Listen (Standard 1000). */
  maxList?: number;
  /** Höchstlänge von Texten (Standard 1000). */
  maxStr?: number;
  /** Höchstzahl der Ausgabezeilen (Standard 500). */
  maxOutput?: number;
  onEvent?: (event: TraceEvent, interp: Interpreter) => void;
}

export interface Frame {
  /** Name des Befehls, `null` = Hauptprogramm. */
  name: string | null;
  vars: Map<string, Value>;
  /** Namen, die im Befehl einen Wert bekommen (lokal), sonst `null`. */
  locals: Set<string> | null;
  /** Zeile des Aufrufs (0 im Hauptprogramm). */
  callLine: number;
}

export interface RunResult {
  ok: boolean;
  error: LangError | null;
  /** Gezählte Schritte (je Anweisung, Bedingung, Schleifendurchlauf). */
  steps: number;
  output: string[];
}

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(readonly value: Value) {}
}

const BREAK = new BreakSignal();
const CONTINUE = new ContinueSignal();

function err(code: string, line: number, params: ErrorParams = {}, kind: 'runtime' | 'limit' = 'runtime'): LangError {
  return new LangError(code, kind, line, params);
}

/** Ähnlicher Name für „Meintest du …?“ (Abstand höchstens 2, Groß/klein egal). */
export function similarName(name: string, candidates: Iterable<string>): string | null {
  let best: string | null = null;
  let bestD = 3;
  const a = name.toLowerCase();
  for (const c of candidates) {
    const b = c.toLowerCase();
    if (Math.abs(a.length - b.length) > 2) continue;
    const d = editDistance(a, b);
    if (d < bestD || (d === bestD && best !== null && c < best)) {
      best = c;
      bestD = d;
    }
  }
  return bestD <= 2 && best !== name ? best : null;
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length]![b.length]!;
}

export class Interpreter {
  readonly frames: Frame[] = [];
  readonly output: string[] = [];
  steps = 0;
  /** Zeile, die gerade ausgeführt wird. */
  line = 0;
  readonly maxSteps: number;
  readonly maxDepth: number;
  readonly maxList: number;
  readonly maxStr: number;
  readonly maxOutput: number;
  private readonly builtins = new Map<string, Builtin>();
  private readonly localsOf = new WeakMap<DefStmt, Set<string>>();
  private readonly onEvent: InterpOptions['onEvent'];

  constructor(
    readonly program: Program,
    options: InterpOptions = {},
  ) {
    this.maxSteps = options.maxSteps ?? 10000;
    this.maxDepth = options.maxDepth ?? 50;
    this.maxList = options.maxList ?? 1000;
    this.maxStr = options.maxStr ?? 1000;
    this.maxOutput = options.maxOutput ?? 500;
    this.onEvent = options.onEvent;
    for (const b of coreBuiltins(this)) this.builtins.set(b.name, b);
    for (const b of options.builtins ?? []) this.builtins.set(b.name, b);
    this.frames.push({ name: null, vars: new Map(), locals: null, callLine: 0 });
  }

  /** Namen aller eingebauten Befehle. */
  get builtinNames(): string[] {
    return [...this.builtins.keys()];
  }

  get globals(): Map<string, Value> {
    return this.frames[0]!.vars;
  }

  get frame(): Frame {
    return this.frames[this.frames.length - 1]!;
  }

  /** Aufruftiefe (0 = Hauptprogramm). */
  get depth(): number {
    return this.frames.length - 1;
  }

  run(): RunResult {
    try {
      this.execBlock(this.program.body);
      return { ok: true, error: null, steps: this.steps, output: this.output };
    } catch (e) {
      if (e instanceof LangError) {
        if (e.line === 0) e.line = this.line;
        return { ok: false, error: e, steps: this.steps, output: this.output };
      }
      if (e instanceof RangeError) {
        // Sicherheitsnetz: zu tiefe Verschachtelung im JS-Stapel
        return { ok: false, error: err('recursionLimit', this.line, { n: this.maxDepth }, 'limit'), steps: this.steps, output: this.output };
      }
      throw e;
    }
  }

  private emit(event: TraceEvent): void {
    this.onEvent?.(event, this);
  }

  private tick(line: number): void {
    this.line = line;
    if (this.steps >= this.maxSteps) throw err('stepLimit', 0, { n: this.maxSteps }, 'limit');
    this.steps++;
  }

  /* ---------------------------- Anweisungen ---------------------------- */

  private execBlock(body: readonly Stmt[]): void {
    for (const s of body) this.exec(s);
  }

  private exec(s: Stmt): void {
    switch (s.k) {
      case 'expr': {
        this.tick(s.line);
        const v = this.eval(s.e);
        if ((s.e.k === 'name' || s.e.k === 'attr') && (v instanceof UserFunc || isBuiltin(v) || v instanceof BoundMethod)) {
          throw err('callNeedsParens', s.line, { name: s.e.k === 'name' ? s.e.id : s.e.name });
        }
        this.emit({ k: 'stmt', line: s.line, stmt: s });
        return;
      }
      case 'assign': {
        this.tick(s.line);
        const values = s.values.map((e) => this.eval(e));
        s.targets.forEach((t, i) => this.store(t, values[i]!, s.line));
        this.emit({ k: 'stmt', line: s.line, stmt: s });
        return;
      }
      case 'aug': {
        this.tick(s.line);
        const current = this.eval(s.target);
        const value = this.binary(s.op.slice(0, -1), current, this.eval(s.value), s.line);
        this.store(s.target, value, s.line);
        this.emit({ k: 'stmt', line: s.line, stmt: s });
        return;
      }
      case 'if': {
        for (let i = 0; i < s.branches.length; i++) {
          const b = s.branches[i]!;
          this.tick(b.line);
          const c = truthy(this.eval(b.cond));
          this.emit({ k: 'cond', line: b.line, kw: i === 0 ? 'if' : 'elif', value: c });
          if (c) {
            this.execBlock(b.body);
            return;
          }
        }
        if (s.orelse) {
          this.emit({ k: 'else', line: s.elseLine });
          this.execBlock(s.orelse);
        }
        return;
      }
      case 'while': {
        let n = 0;
        for (;;) {
          this.tick(s.line);
          const c = truthy(this.eval(s.cond));
          this.emit({ k: 'cond', line: s.line, kw: 'while', value: c });
          if (!c) break;
          n++;
          try {
            this.execBlock(s.body);
          } catch (e) {
            if (e === BREAK) break;
            if (e !== CONTINUE) throw e;
          }
        }
        this.emit({ k: 'loop-exit', line: s.line, kw: 'while', iterations: n });
        return;
      }
      case 'for': {
        this.line = s.line;
        const iter = this.eval(s.iter);
        let n = 0;
        const total = () => (iter instanceof PyRange ? iter.length : iter instanceof PyList ? iter.items.length : typeof iter === 'string' ? iter.length : 0);
        if (!(iter instanceof PyRange || iter instanceof PyList || typeof iter === 'string')) {
          throw err('notIterable', s.line, { a: '@' + typeKey(iter) });
        }
        for (let i = 0; i < total(); i++) {
          this.tick(s.line);
          const v: Value = iter instanceof PyRange ? iter.at(i) : iter instanceof PyList ? iter.items[i]! : (iter as string)[i]!;
          this.assignName(s.var, v, s.line);
          n++;
          this.emit({ k: 'for', line: s.line, var: s.var, value: v, iteration: n, total: total() });
          try {
            this.execBlock(s.body);
          } catch (e) {
            if (e === BREAK) break;
            if (e !== CONTINUE) throw e;
          }
        }
        this.emit({ k: 'loop-exit', line: s.line, kw: 'for', iterations: n });
        return;
      }
      case 'def': {
        this.tick(s.line);
        if (this.builtins.has(s.name)) throw err('redefineBuiltin', s.line, { name: s.name });
        this.globals.set(s.name, new UserFunc(s));
        this.emit({ k: 'def', line: s.line, name: s.name });
        return;
      }
      case 'return': {
        this.tick(s.line);
        const v = s.value ? this.eval(s.value) : null;
        throw new ReturnSignal(v);
      }
      case 'break':
        this.tick(s.line);
        this.emit({ k: 'break', line: s.line });
        throw BREAK;
      case 'continue':
        this.tick(s.line);
        this.emit({ k: 'continue', line: s.line });
        throw CONTINUE;
      case 'pass':
        this.tick(s.line);
        this.emit({ k: 'stmt', line: s.line, stmt: s });
        return;
    }
  }

  private store(t: Target, value: Value, line: number): void {
    if (t.k === 'name') {
      this.assignName(t.id, value, line);
      return;
    }
    const obj = this.eval(t.obj);
    const idx = this.eval(t.index);
    if (!(obj instanceof PyList)) {
      if (typeof obj === 'string') throw err('typeOp', line, { a: '@str', b: '@' + typeKey(value), op: '[ ] =' });
      throw err('notIndexable', line, { a: '@' + typeKey(obj) });
    }
    const i = this.indexOf(obj.items.length, idx, line, '@theList');
    const old = obj.items[i]!;
    obj.items[i] = value;
    if (value instanceof PyList) this.checkNesting(obj, line);
    this.emit({ k: 'setitem', line, list: obj, index: i, old, value });
  }

  /** Name im aktuellen Gültigkeitsbereich setzen (im Befehl lokal wie in Python). */
  assignName(name: string, value: Value, line: number): void {
    if (this.builtins.has(name)) throw err('redefineBuiltin', line, { name });
    const f = this.frame;
    const old = f.vars.get(name);
    f.vars.set(name, value);
    this.emit({ k: 'assign', line, name, old, value, local: f.name !== null });
  }

  /* ----------------------------- Ausdrücke ----------------------------- */

  eval(e: Expr): Value {
    switch (e.k) {
      case 'num':
        return e.float ? new PyFloat(e.v) : e.v;
      case 'str':
        return e.v;
      case 'bool':
        return e.v;
      case 'none':
        return null;
      case 'name':
        return this.lookup(e.id, e.line);
      case 'list': {
        if (e.items.length > this.maxList) throw err('listTooLong', e.line, { max: this.maxList }, 'limit');
        return this.checkNesting(new PyList(e.items.map((x) => this.eval(x))), e.line);
      }
      case 'unary': {
        const a = this.eval(e.a);
        if (e.op === 'not') return !truthy(a);
        if (!isNumeric(a)) throw err('typeUnary', e.line, { op: e.op, a: '@' + typeKey(a) });
        const x = numOf(a);
        if (e.op === '+') return a instanceof PyFloat ? a : x;
        return a instanceof PyFloat ? new PyFloat(-x) : x === 0 ? 0 : -x;
      }
      case 'logic': {
        const a = this.eval(e.a);
        if (e.op === 'and') return truthy(a) ? this.eval(e.b) : a;
        return truthy(a) ? a : this.eval(e.b);
      }
      case 'bin':
        return this.binary(e.op, this.eval(e.a), this.eval(e.b), e.line);
      case 'cmp': {
        let left = this.eval(e.items[0]!);
        for (let i = 0; i < e.ops.length; i++) {
          const right = this.eval(e.items[i + 1]!);
          if (!this.compare(e.ops[i]!, left, right, e.line)) return false;
          left = right;
        }
        return true;
      }
      case 'call': {
        const fn = this.eval(e.fn);
        const args = e.args.map((a) => this.eval(a));
        const name = e.fn.k === 'name' ? e.fn.id : e.fn.k === 'attr' ? e.fn.name : '';
        return this.call(fn, args, e.line, name);
      }
      case 'attr': {
        const obj = this.eval(e.obj);
        const methods = obj instanceof PyList ? LIST_METHODS : typeof obj === 'string' ? STR_METHODS : null;
        if (!methods || !methods.has(e.name)) throw err('noMethod', e.line, { a: '@' + typeKey(obj), name: e.name });
        return new BoundMethod(obj, e.name);
      }
      case 'index': {
        const obj = this.eval(e.obj);
        const idx = this.eval(e.index);
        if (obj instanceof PyList) return obj.items[this.indexOf(obj.items.length, idx, e.line, '@theList')]!;
        if (typeof obj === 'string') return obj[this.indexOf(obj.length, idx, e.line, '@theStr')]!;
        if (obj instanceof PyRange) return obj.at(this.indexOf(obj.length, idx, e.line, '@theRange'));
        throw err('notIndexable', e.line, { a: '@' + typeKey(obj) });
      }
    }
  }

  private indexOf(n: number, idx: Value, line: number, what: string): number {
    if (!(typeof idx === 'number' || typeof idx === 'boolean')) throw err('indexType', line, { a: '@' + typeKey(idx) });
    const raw = numOf(idx);
    const i = raw < 0 ? raw + n : raw;
    if (i < 0 || i >= n) {
      if (n === 0) throw err('indexEmpty', line, { i: raw, what });
      throw err('indexRange', line, { i: raw, n, last: n - 1, what });
    }
    return i;
  }

  lookup(name: string, line: number): Value {
    const f = this.frame;
    if (f.locals) {
      const v = f.vars.get(name);
      if (v !== undefined) return v;
      if (f.locals.has(name)) throw err('unboundLocal', line, { name });
    }
    const g = this.globals.get(name);
    if (g !== undefined) return g;
    const b = this.builtins.get(name);
    if (b) return b;
    const known = new Set<string>([...this.globals.keys(), ...this.builtins.keys(), ...(f.locals ? f.vars.keys() : [])]);
    const hint = similarName(name, known);
    throw err('unknownName', line, hint ? { name, hint, hintKey: 'didYouMean' } : { name });
  }

  private localsFor(def: DefStmt): Set<string> {
    let set = this.localsOf.get(def);
    if (!set) {
      set = new Set(def.params);
      for (const s of walkStmts(def.body)) {
        if (s.k === 'assign') for (const t of s.targets) if (t.k === 'name') set.add(t.id);
        if (s.k === 'aug' && s.target.k === 'name') set.add(s.target.id);
        if (s.k === 'for') set.add(s.var);
      }
      this.localsOf.set(def, set);
    }
    return set;
  }

  /** Aufruf eines Befehls (eigener, eingebauter oder Methode). */
  call(fn: Value, args: Value[], line: number, name: string): Value {
    if (fn instanceof UserFunc) {
      const d = fn.def;
      if (args.length !== d.params.length) throw err('argCount', line, { name: d.name, want: `@count:${d.params.length}`, got: args.length });
      if (this.depth >= this.maxDepth) throw err('recursionLimit', line, { n: this.maxDepth }, 'limit');
      const frame: Frame = { name: d.name, vars: new Map(), locals: this.localsFor(d), callLine: line };
      this.frames.push(frame);
      this.emit({ k: 'call', line, name: d.name, args, depth: this.depth });
      d.params.forEach((p, i) => this.assignName(p, args[i]!, d.line));
      let result: Value = null;
      try {
        this.execBlock(d.body);
      } catch (e) {
        if (e instanceof ReturnSignal) result = e.value;
        else {
          throw e;
        }
      }
      const depth = this.depth;
      this.frames.pop();
      const from = this.line;
      this.line = line;
      this.emit({ k: 'return', line: this.lastLine(d), name: d.name, value: result, depth, callLine: line, from });
      return result;
    }
    if (isBuiltin(fn)) {
      if (args.length < fn.min || args.length > fn.max) {
        const want = fn.min === fn.max ? `@count:${fn.min}` : `@count:${fn.min}-${fn.max}`;
        throw err('argCount', line, { name: fn.name, want, got: args.length });
      }
      let result: Value;
      try {
        result = fn.fn(args, { line });
      } catch (e) {
        if (e instanceof LangError && e.line === 0) e.line = line;
        throw e;
      }
      this.emit({ k: 'builtin', line, name: fn.name, args, result });
      return result;
    }
    if (fn instanceof BoundMethod) return this.callMethod(fn, args, line);
    throw err('notCallable', line, { what: name ? `„${name}“` : '@value' });
  }

  private lastLine(d: DefStmt): number {
    let last = d.line;
    for (const s of walkStmts(d.body)) last = Math.max(last, s.line);
    return last;
  }

  private callMethod(m: BoundMethod, args: Value[], line: number): Value {
    const arity = (min: number, max: number) => {
      if (args.length < min || args.length > max) {
        throw err('argCount', line, { name: m.name, want: min === max ? `@count:${min}` : `@count:${min}-${max}`, got: args.length });
      }
    };
    if (m.obj instanceof PyList) {
      const list = m.obj;
      switch (m.name) {
        case 'append':
          arity(1, 1);
          if (list.items.length >= this.maxList) throw err('listTooLong', line, { max: this.maxList }, 'limit');
          list.items.push(args[0]!);
          if (args[0] instanceof PyList) this.checkNesting(list, line);
          return null;
        case 'pop': {
          arity(0, 1);
          if (list.items.length === 0) throw err('popEmpty', line);
          const i = args.length ? this.indexOf(list.items.length, args[0]!, line, '@theList') : list.items.length - 1;
          return list.items.splice(i, 1)[0]!;
        }
        case 'insert': {
          arity(2, 2);
          if (list.items.length >= this.maxList) throw err('listTooLong', line, { max: this.maxList }, 'limit');
          const idx = args[0]!;
          if (!(typeof idx === 'number' || typeof idx === 'boolean')) throw err('indexType', line, { a: '@' + typeKey(idx) });
          const n = list.items.length;
          let i = numOf(idx);
          if (i < 0) i = Math.max(0, i + n);
          list.items.splice(Math.min(i, n), 0, args[1]!);
          if (args[1] instanceof PyList) this.checkNesting(list, line);
          return null;
        }
        case 'index': {
          arity(1, 1);
          const i = list.items.findIndex((x) => this.same(x, args[0]!, line));
          if (i < 0) throw err('notInList', line, { a: repr(args[0]!) });
          return i;
        }
        case 'count':
          arity(1, 1);
          return list.items.filter((x) => this.same(x, args[0]!, line)).length;
      }
    }
    if (typeof m.obj === 'string') {
      arity(0, 0);
      return m.name === 'upper' ? m.obj.toUpperCase() : m.obj.toLowerCase();
    }
    throw err('noMethod', line, { a: '@' + typeKey(m.obj), name: m.name });
  }

  /* ----------------------------- Rechnen ------------------------------- */

  binary(op: string, a: Value, b: Value, line: number): Value {
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return this.checkStr(a + b, line);
      if (a instanceof PyList && b instanceof PyList) return this.checkList(new PyList([...a.items, ...b.items]), line);
    }
    if (op === '*') {
      const rep = (x: Value, n: Value): Value | undefined => {
        if (typeof n !== 'number' && typeof n !== 'boolean') return undefined;
        const k = Math.max(0, numOf(n));
        if (typeof x === 'string') {
          if (x.length * k > this.maxStr) throw err('strTooLong', line, { max: this.maxStr }, 'limit');
          return x.repeat(k);
        }
        if (x instanceof PyList) {
          if (x.items.length * k > this.maxList) throw err('listTooLong', line, { max: this.maxList }, 'limit');
          const items: Value[] = [];
          for (let i = 0; i < k; i++) items.push(...x.items);
          return this.checkNesting(new PyList(items), line);
        }
        return undefined;
      };
      const r = rep(a, b) ?? rep(b, a);
      if (r !== undefined) return r;
    }
    if (!isNumeric(a) || !isNumeric(b)) {
      const params: ErrorParams = { op, a: '@' + typeKey(a), b: '@' + typeKey(b) };
      if (op === '+' && (typeof a === 'string' || typeof b === 'string') && (isNumeric(a) || isNumeric(b))) params.hintKey = 'strPlusNumber';
      throw err('typeOp', line, params);
    }
    const x = numOf(a);
    const y = numOf(b);
    let float = a instanceof PyFloat || b instanceof PyFloat;
    let r: number;
    switch (op) {
      case '+':
        r = x + y;
        break;
      case '-':
        r = x - y;
        break;
      case '*':
        r = x * y;
        break;
      case '/':
        if (y === 0) throw err('divZero', line);
        r = x / y;
        float = true;
        break;
      case '//':
        if (y === 0) throw err('divZero', line);
        r = Math.floor(x / y);
        break;
      case '%':
        if (y === 0) throw err('divZero', line);
        r = x - y * Math.floor(x / y);
        break;
      case '**':
        if (x === 0 && y < 0) throw err('divZero', line);
        if (!float && y < 0) float = true;
        r = Math.pow(x, y);
        break;
      default:
        throw err('typeOp', line, { op, a: '@' + typeKey(a), b: '@' + typeKey(b) });
    }
    if (float) {
      if (!Number.isFinite(r)) throw err('numberTooBig', line, {}, 'limit');
      return new PyFloat(r);
    }
    if (!Number.isSafeInteger(r)) throw err('numberTooBig', line, {}, 'limit');
    return r === 0 ? 0 : r;
  }

  compare(op: string, a: Value, b: Value, line: number): boolean {
    switch (op) {
      case '==':
        return this.same(a, b, line);
      case '!=':
        return !this.same(a, b, line);
      case 'in':
      case 'not in': {
        let found: boolean;
        if (b instanceof PyList) found = b.items.some((x) => this.same(x, a, line));
        else if (b instanceof PyRange) {
          const x = isNumeric(a) ? numOf(a) : NaN;
          const k = (x - b.start) / b.step;
          found = Number.isInteger(k) && k >= 0 && k < b.length;
        }
        else if (typeof b === 'string') {
          if (typeof a !== 'string') throw err('typeOp', line, { op: 'in', a: '@' + typeKey(a), b: '@str' });
          found = b.includes(a);
        } else throw err('typeOp', line, { op, a: '@' + typeKey(a), b: '@' + typeKey(b) });
        return op === 'in' ? found : !found;
      }
    }
    const c = this.order(a, b, line);
    switch (op) {
      case '<':
        return c < 0;
      case '<=':
        return c <= 0;
      case '>':
        return c > 0;
      default:
        return c >= 0;
    }
  }

  /** Reihenfolge zweier Werte (−1, 0, 1) wie Python `<`. */
  private order(a: Value, b: Value, line: number): number {
    if (isNumeric(a) && isNumeric(b)) return Math.sign(numOf(a) - numOf(b));
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
    if (a instanceof PyList && b instanceof PyList) {
      for (let i = 0; i < Math.min(a.items.length, b.items.length); i++) {
        const x = a.items[i]!;
        const y = b.items[i]!;
        if (!this.same(x, y, line)) return this.order(x, y, line);
      }
      return Math.sign(a.items.length - b.items.length);
    }
    throw err('cannotCompare', line, { a: '@' + typeKey(a), b: '@' + typeKey(b) });
  }

  checkStr(s: string, line: number): string {
    if (s.length > this.maxStr) throw err('strTooLong', line, { max: this.maxStr }, 'limit');
    return s;
  }

  checkList(l: PyList, line: number): PyList {
    if (l.items.length > this.maxList) throw err('listTooLong', line, { max: this.maxList }, 'limit');
    return this.checkNesting(l, line);
  }

  /** Listen in Listen begrenzen: Tiefe und Gesamtzahl, sonst wächst eine Liste in wenigen Schritten ins Unermessliche. */
  checkNesting(l: PyList, line: number): PyList {
    if (!nestingOk(l)) throw err('nestLimit', line, { max: MAX_NEST, n: MAX_NESTED_ITEMS }, 'limit');
    return l;
  }

  /** Gleichheit; auch hier gelten die Grenzen (innere Listen können nachträglich gewachsen sein). */
  private same(a: Value, b: Value, line: number): boolean {
    if (a instanceof PyList) this.checkNesting(a, line);
    if (b instanceof PyList) this.checkNesting(b, line);
    return equals(a, b);
  }

  /** Ausgabe einer Zeile (für `print`). */
  print(text: string, line: number): void {
    if (this.output.length >= this.maxOutput) throw err('outputLimit', line, { max: this.maxOutput }, 'limit');
    this.output.push(text);
    this.emit({ k: 'print', line, text });
  }
}

const LIST_METHODS = new Set(['append', 'pop', 'insert', 'index', 'count']);
const STR_METHODS = new Set(['upper', 'lower']);

/** Rundet wie Python `round(x)`: bei genau .5 zur geraden Zahl. */
export function roundHalfEven(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

function builtin(name: string, min: number, max: number, fn: (args: Value[], info: CallInfo) => Value): Builtin {
  return { kind: 'builtin', name, min, max, fn };
}

/** Eingebaute Befehle der Lehrsprache. */
function coreBuiltins(it: Interpreter): Builtin[] {
  const need = (cond: boolean, code: string, params: ErrorParams, line: number) => {
    if (!cond) throw err(code, line, params);
  };
  const items = (v: Value, line: number): Value[] => {
    if (v instanceof PyList) return v.items;
    if (v instanceof PyRange) {
      if (v.length > it.maxList) throw err('listTooLong', line, { max: it.maxList }, 'limit');
      return Array.from({ length: v.length }, (_, i) => v.at(i));
    }
    if (typeof v === 'string') return [...v];
    throw err('notIterable', line, { a: '@' + typeKey(v) });
  };
  const extreme = (name: string, sign: number) =>
    builtin(name, 1, 20, (args, { line }) => {
      const list = args.length === 1 ? items(args[0]!, line) : args;
      if (list.length === 0) throw err('emptyArgs', line, { name });
      let best: Value = list[0] as Value;
      for (const x of list.slice(1)) {
        const smaller = it.compare('<', x, best, line);
        const bigger = it.compare('>', x, best, line);
        if ((sign < 0 && smaller) || (sign > 0 && bigger)) best = x;
      }
      return best;
    });
  return [
    builtin('print', 0, 20, (args, { line }) => {
      it.print(it.checkStr(args.map(str).join(' '), line), line);
      return null;
    }),
    builtin('len', 1, 1, ([v], { line }) => {
      if (v instanceof PyList) return v.items.length;
      if (typeof v === 'string') return v.length;
      if (v instanceof PyRange) return v.length;
      throw err('notIndexable', line, { a: '@' + typeKey(v!) });
    }),
    builtin('range', 1, 3, (args, { line }) => {
      for (const a of args) need(typeof a === 'number' || typeof a === 'boolean', 'badConvert', { a: '@' + typeKey(a), b: '@int' }, line);
      const n = args.map((a) => numOf(a as number));
      const [start, stop, step] = n.length === 1 ? [0, n[0]!, 1] : [n[0]!, n[1]!, n[2] ?? 1];
      need(step !== 0, 'rangeStep', {}, line);
      return new PyRange(start, stop, step);
    }),
    builtin('abs', 1, 1, ([v], { line }) => {
      need(isNumeric(v!), 'typeUnary', { op: 'abs', a: '@' + typeKey(v!) }, line);
      return v instanceof PyFloat ? new PyFloat(Math.abs(v.v)) : Math.abs(numOf(v as number));
    }),
    extreme('min', -1),
    extreme('max', 1),
    builtin('int', 1, 1, ([v], { line }) => {
      if (typeof v === 'number') return v;
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (v instanceof PyFloat) return Math.trunc(v.v);
      if (typeof v === 'string' && /^\s*[+-]?\d+\s*$/.test(v)) return Number(v.trim());
      throw err('badConvert', line, { a: typeof v === 'string' ? `'${v}'` : '@' + typeKey(v!), b: '@int' });
    }),
    builtin('float', 1, 1, ([v], { line }) => {
      if (isNumeric(v!)) return new PyFloat(numOf(v as number));
      if (typeof v === 'string' && /^\s*[+-]?(\d+\.?\d*|\.\d+)\s*$/.test(v)) return new PyFloat(Number(v.trim()));
      throw err('badConvert', line, { a: typeof v === 'string' ? `'${v}'` : '@' + typeKey(v!), b: '@float' });
    }),
    builtin('str', 0, 1, (args, { line }) => (args.length ? it.checkStr(str(args[0]!), line) : '')),
    builtin('bool', 0, 1, (args) => (args.length ? truthy(args[0]!) : false)),
    builtin('round', 1, 2, ([v, d], { line }) => {
      need(isNumeric(v!), 'typeUnary', { op: 'round', a: '@' + typeKey(v!) }, line);
      const x = numOf(v as number);
      if (d === undefined) return roundHalfEven(x);
      need(typeof d === 'number', 'badConvert', { a: '@' + typeKey(d), b: '@int' }, line);
      const f = Math.pow(10, d as number);
      const r = roundHalfEven(x * f) / f;
      return v instanceof PyFloat ? new PyFloat(r) : r;
    }),
    builtin('sum', 1, 1, ([v], { line }) => {
      let total: Value = 0;
      for (const x of items(v!, line)) total = it.binary('+', total, x, line);
      return total;
    }),
    builtin('list', 0, 1, (args, { line }) => it.checkList(new PyList(args.length ? [...items(args[0]!, line)] : []), line)),
  ];
}

/** Bequem: Quelltext lesen und ausführen. Schreibfehler erscheinen als `error` (Art `syntax`). */
export function runSource(source: string, options: InterpOptions = {}): RunResult & { program: Program | null } {
  let program: Program;
  try {
    program = parseProgram(source);
  } catch (e) {
    if (e instanceof LangError) return { ok: false, error: e, steps: 0, output: [], program: null };
    throw e;
  }
  return { ...new Interpreter(program, options).run(), program };
}
