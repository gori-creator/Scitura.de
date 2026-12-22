/**
 * Werte der Lehrsprache und ihre Schreibweise wie in Python.
 *
 * - ganze Zahl: JS-`number` (immer ganzzahlig, höchstens 2⁵³)
 * - Kommazahl: `PyFloat` (damit `4 / 2` als `2.0` erscheint wie in Python)
 * - Wahrheitswert: `boolean`, Text: `string`, `None`: `null`
 * - Liste: `PyList` (veränderlich, Verweis wie in Python)
 * - Bereich: `PyRange` (`range(a, b, s)` ohne die Zahlen einzeln anzulegen)
 * - Befehle: `UserFunc` (aus `def`), `Builtin`, `BoundMethod` (`liste.append`)
 */
import type { Stmt } from './ast';

export class PyFloat {
  constructor(readonly v: number) {}
}

let listIds = 0;

export class PyList {
  /** Laufende Nummer (für Anzeigen „dieselbe Liste“). */
  readonly id = ++listIds;
  constructor(public items: Value[]) {}
}

export class PyRange {
  constructor(
    readonly start: number,
    readonly stop: number,
    readonly step: number,
  ) {}

  get length(): number {
    if (this.step > 0) return Math.max(0, Math.ceil((this.stop - this.start) / this.step));
    return Math.max(0, Math.ceil((this.start - this.stop) / -this.step));
  }

  at(i: number): number {
    return this.start + i * this.step;
  }
}

export class UserFunc {
  constructor(readonly def: Extract<Stmt, { k: 'def' }>) {}
  get name(): string {
    return this.def.name;
  }
}

/** Angaben, die ein eingebauter Befehl zur Laufzeit bekommt. */
export interface CallInfo {
  line: number;
}

export interface Builtin {
  readonly kind: 'builtin';
  name: string;
  /** Kleinste und größte Zahl der Angaben in den Klammern. */
  min: number;
  max: number;
  fn: (args: Value[], info: CallInfo) => Value;
}

export class BoundMethod {
  constructor(
    readonly obj: Value,
    readonly name: string,
  ) {}
}

export type Value = number | boolean | string | null | PyFloat | PyList | PyRange | UserFunc | Builtin | BoundMethod;

export function isBuiltin(v: Value): v is Builtin {
  return typeof v === 'object' && v !== null && (v as Builtin).kind === 'builtin';
}

/** Art des Werts als Schlüssel für Meldungen (`@int` usw., siehe errors.ts). */
export function typeKey(v: Value): string {
  if (v === null) return 'none';
  switch (typeof v) {
    case 'number':
      return 'int';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'str';
  }
  if (v instanceof PyFloat) return 'float';
  if (v instanceof PyList) return 'list';
  if (v instanceof PyRange) return 'range';
  return 'func';
}

export function isNumeric(v: Value): v is number | boolean | PyFloat {
  return typeof v === 'number' || typeof v === 'boolean' || v instanceof PyFloat;
}

/** Zahlenwert (Wahrheitswerte zählen wie in Python als 0 und 1). */
export function numOf(v: number | boolean | PyFloat): number {
  if (typeof v === 'boolean') return v ? 1 : 0;
  return typeof v === 'number' ? v : v.v;
}

/** Wahrheitswert eines Werts wie in Python (0, leerer Text, leere Liste, None → falsch). */
export function truthy(v: Value): boolean {
  if (v === null) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (v instanceof PyFloat) return v.v !== 0;
  if (v instanceof PyList) return v.items.length > 0;
  if (v instanceof PyRange) return v.length > 0;
  return true;
}

/** Kommazahl wie Python `repr(float)`: 2.0, 0.1, 1e-05, 1e+16. */
export function formatFloat(x: number): string {
  if (Number.isNaN(x)) return 'nan';
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const ax = Math.abs(x);
  if (ax >= 1e16 || ax < 1e-4) {
    // Python: Exponentschreibweise mit mindestens zwei Ziffern im Exponenten
    const [mant, exp] = x.toExponential().split('e') as [string, string];
    const sign = exp.startsWith('-') ? '-' : '+';
    const digits = exp.replace(/^[+-]/, '').padStart(2, '0');
    return `${mant}e${sign}${digits}`;
  }
  const s = String(x);
  return Number.isInteger(x) ? `${s}.0` : s;
}

/** Schreibweise für `print` und `str(…)`. */
export function str(v: Value): string {
  if (typeof v === 'string') return v;
  return repr(v);
}

/** Höchste Verschachtelungstiefe und Gesamtzahl der Elemente einer Liste samt ihrer inneren Listen. */
export const MAX_NEST = 20;
export const MAX_NESTED_ITEMS = 5000;

/**
 * Passt eine Liste samt inneren Listen in die Grenzen? Eine Liste, die sich
 * selbst enthält, ist unendlich tief und fällt damit ebenfalls heraus.
 */
export function nestingOk(list: PyList): boolean {
  let left = MAX_NESTED_ITEMS;
  const visit = (l: PyList, depth: number): boolean => {
    if (depth > MAX_NEST || (left -= l.items.length) < 0) return false;
    return l.items.every((x) => !(x instanceof PyList) || visit(x, depth + 1));
  };
  return visit(list, 1);
}

/** Schreibweise in Listen und Variablentabellen (Texte mit Anführungszeichen); zu große Listen erscheinen als `[...]`. */
export function repr(v: Value): string {
  return v instanceof PyList && !nestingOk(v) ? '[...]' : reprInner(v);
}

function reprInner(v: Value): string {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return quote(v);
  if (v instanceof PyFloat) return formatFloat(v.v);
  if (v instanceof PyList) return `[${v.items.map(reprInner).join(', ')}]`;
  if (v instanceof PyRange) return v.step === 1 ? (v.start === 0 ? `range(${v.stop})` : `range(${v.start}, ${v.stop})`) : `range(${v.start}, ${v.stop}, ${v.step})`;
  if (v instanceof UserFunc) return `<def ${v.name}>`;
  if (v instanceof BoundMethod) return `<${v.name}>`;
  return `<${v.name}>`;
}

/** Text in Anführungszeichen wie Python (einfache, außer der Text enthält welche). */
export function quote(s: string): string {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  const body = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(new RegExp(q, 'g'), `\\${q}`);
  return q + body + q;
}

/** Gleichheit wie Python `==` (Listen elementweise, 1 == 1.0 == True). */
export function equals(a: Value, b: Value): boolean {
  if (isNumeric(a) && isNumeric(b)) return numOf(a) === numOf(b);
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  if (a === null || b === null) return a === b;
  if (a instanceof PyList && b instanceof PyList) {
    if (a === b) return true;
    if (a.items.length !== b.items.length) return false;
    return a.items.every((x, i) => equals(x, b.items[i]!));
  }
  if (a instanceof PyRange && b instanceof PyRange) {
    const n = a.length;
    if (n !== b.length) return false;
    return n === 0 || (a.start === b.start && (n === 1 || a.step === b.step));
  }
  return a === b;
}
