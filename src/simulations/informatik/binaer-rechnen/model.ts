/**
 * Rechnen mit Binärzahlen: reine Rechenlogik ohne Zeichnen. Alle Zahlen sind
 * Bitmuster fester Breite (4 bis 16 Bit); ob sie mit oder ohne Vorzeichen
 * gelesen werden, ist eine Frage der Deutung. Die Ansichten lesen nur diese
 * Ergebnisse und rechnen nichts selbst.
 */
import { fromTwos, toTwos, twosRange, unsignedRange } from '../../../sim-core/info';

export const MIN_WIDTH = 4;
export const MAX_WIDTH = 16;

/** Ganze Zahl in den Bereich bringen (kaputte Links: NaN, Kommazahlen, Riesenwerte). */
export function clampInt(v: unknown, lo: number, hi: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return Math.max(lo, Math.min(hi, 0));
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

export const clampWidth = (n: unknown): number => clampInt(n, MIN_WIDTH, MAX_WIDTH);

/** Bit `i` eines Musters (0 = ganz rechts). */
export const bitAt = (pattern: number, i: number): 0 | 1 => (Math.floor(pattern / 2 ** i) % 2 ? 1 : 0);

/** Bits eines Musters, höchstes zuerst. */
export const bitList = (pattern: number, n: number): (0 | 1)[] => Array.from({ length: n }, (_, k) => bitAt(pattern, n - 1 - k));

/** Wert eines Musters im Bereich der Breite. */
export const mask = (value: number, n: number): number => ((value % 2 ** n) + 2 ** n) % 2 ** n;

export const readUnsigned = (pattern: number, n: number): number => mask(pattern, n);
export const readSigned = (pattern: number, n: number): number => fromTwos(pattern, n);

/** Bereich der gelesenen Zahlen: mit oder ohne Vorzeichen. */
export const range = (n: number, signed: boolean): { min: number; max: number } => (signed ? twosRange(n) : unsignedRange(n));

/** Zahl in den Bereich der Breite begrenzen (nicht abschneiden). */
export const clampValue = (v: unknown, n: number, signed: boolean): number => {
  const r = range(n, signed);
  return clampInt(v, r.min, r.max);
};

/** Bitmuster zu einer Zahl im Bereich. */
export const patternOf = (value: number, n: number): number => toTwos(value, n).pattern;

/* -------------------------------- Addition ------------------------------- */

export interface Column {
  /** Stelle (0 = rechts). */
  i: number;
  a: 0 | 1;
  b: 0 | 1;
  /** Übertrag von rechts in diese Stelle. */
  cin: 0 | 1;
  /** Ziffer im Ergebnis. */
  sum: 0 | 1;
  /** Übertrag in die nächste Stelle. */
  cout: 0 | 1;
}

export interface Addition {
  n: number;
  a: number;
  b: number;
  /** Spalten von rechts nach links. */
  columns: Column[];
  /** Ergebnis auf n Bit abgeschnitten. */
  result: number;
  /** Übertrag aus der höchsten Stelle. */
  carry: 0 | 1;
  /** Exaktes Ergebnis mit dem Übertrag als n-tem Bit. */
  total: number;
}

export function addColumns(a: number, b: number, n: number, cin: 0 | 1 = 0): Addition {
  const x = mask(a, n);
  const y = mask(b, n);
  const columns: Column[] = [];
  let carry: 0 | 1 = cin;
  let result = 0;
  for (let i = 0; i < n; i++) {
    const s = bitAt(x, i) + bitAt(y, i) + carry;
    const cout: 0 | 1 = s >= 2 ? 1 : 0;
    columns.push({ i, a: bitAt(x, i), b: bitAt(y, i), cin: carry, sum: s % 2 ? 1 : 0, cout });
    result += (s % 2) * 2 ** i;
    carry = cout;
  }
  return { n, a: x, b: y, columns, result, carry, total: result + carry * 2 ** n };
}

/** Überlauf im Zweierkomplement: beide Summanden gleiches Vorzeichen, Ergebnis anderes. */
export function signedOverflow(a: number, b: number, result: number, n: number): boolean {
  const sa = bitAt(mask(a, n), n - 1);
  const sb = bitAt(mask(b, n), n - 1);
  const sr = bitAt(mask(result, n), n - 1);
  return sa === sb && sr !== sa;
}

export interface Flags {
  add: Addition;
  carry: boolean;
  overflow: boolean;
  /** Lesart ohne Vorzeichen: Summanden, richtige Summe, gespeicherter Wert. */
  unsigned: { a: number; b: number; exact: number; stored: number; ok: boolean };
  signed: { a: number; b: number; exact: number; stored: number; ok: boolean };
}

export function flags(a: number, b: number, n: number): Flags {
  const add = addColumns(a, b, n);
  const sa = readSigned(add.a, n);
  const sb = readSigned(add.b, n);
  const stored = readSigned(add.result, n);
  return {
    add,
    carry: add.carry === 1,
    overflow: signedOverflow(add.a, add.b, add.result, n),
    unsigned: { a: add.a, b: add.b, exact: add.a + add.b, stored: add.result, ok: add.a + add.b === add.result },
    signed: { a: sa, b: sb, exact: sa + sb, stored, ok: sa + sb === stored },
  };
}

/** Beispiel je Feld der Vierfeldertafel (Bitmuster) für die Breite n. */
export function flagExample(carry: boolean, overflow: boolean, n: number): { a: number; b: number } {
  const max = 2 ** (n - 1) - 1;
  const min = 2 ** (n - 1);
  const all = 2 ** n - 1;
  if (!carry && !overflow) return { a: 1, b: 2 };
  if (carry && !overflow) return { a: all, b: all };
  if (!carry && overflow) return { a: max, b: 1 };
  return { a: min, b: min };
}

/* ----------------------------- Zweierkomplement -------------------------- */

export interface Negation {
  n: number;
  /** Zahl mit Vorzeichen, deren Gegenzahl gesucht wird. */
  value: number;
  pattern: number;
  inverted: number;
  /** Invertiert plus 1: Muster der Gegenzahl. */
  negated: number;
  /** Gelesene Zahl nach dem Kippen nur des höchsten Bits (falscher Weg). */
  wrongPattern: number;
  wrongValue: number;
  /** Kleinste Zahl: ihre Gegenzahl gibt es nicht. */
  isMin: boolean;
}

export function negate(value: number, n: number): Negation {
  const v = clampValue(value, n, true);
  const pattern = patternOf(v, n);
  const inverted = 2 ** n - 1 - pattern;
  const negated = mask(inverted + 1, n);
  const wrongPattern = bitAt(pattern, n - 1) ? pattern - 2 ** (n - 1) : pattern + 2 ** (n - 1);
  return { n, value: v, pattern, inverted, negated, wrongPattern, wrongValue: readSigned(wrongPattern, n), isMin: v === twosRange(n).min };
}

export interface Subtraction {
  n: number;
  a: number;
  b: number;
  neg: Negation;
  /** a + Gegenzahl von b. */
  add: Addition;
  result: number;
  exact: number;
  stored: number;
  overflow: boolean;
}

/** a − b als a + (invertiertes b + 1). */
export function subtract(a: number, b: number, n: number): Subtraction {
  const x = clampValue(a, n, true);
  const y = clampValue(b, n, true);
  const neg = negate(y, n);
  const add = addColumns(patternOf(x, n), neg.negated, n);
  const stored = readSigned(add.result, n);
  return { n, a: x, b: y, neg, add, result: add.result, exact: x - y, stored, overflow: stored !== x - y };
}

/** Stellenwerte: ohne Vorzeichen 2ⁱ, mit Vorzeichen zählt die höchste Stelle negativ. */
export function placeValue(i: number, n: number, signed: boolean): number {
  return signed && i === n - 1 ? -(2 ** i) : 2 ** i;
}

/* --------------------------------- Shift --------------------------------- */

export interface Shift {
  n: number;
  k: number;
  before: number;
  after: number;
  /** Bits, die aus der Breite hinausfallen, in der Reihenfolge ihrer Stellen (höchste zuerst). */
  lost: (0 | 1)[];
  /** Zuletzt hinausgeschobenes Bit (bei Prozessoren das Carry-Bit). */
  carry: 0 | 1;
  /** Eingeschobenes Bit. */
  filled: 0 | 1;
  unsigned: { before: number; after: number; exact: number };
  signed: { before: number; after: number; exact: number };
}

export function shiftLeft(pattern: number, k: number, n: number): Shift {
  const p = mask(pattern, n);
  const s = clampInt(k, 0, n);
  const after = mask(p * 2 ** s, n);
  const lost = bitList(p, n).slice(0, s);
  return {
    n,
    k: s,
    before: p,
    after,
    lost,
    carry: s ? bitAt(p, n - s) : 0,
    filled: 0,
    unsigned: { before: p, after, exact: p * 2 ** s },
    signed: { before: readSigned(p, n), after: readSigned(after, n), exact: readSigned(p, n) * 2 ** s },
  };
}

export function shiftRight(pattern: number, k: number, n: number, arithmetic: boolean): Shift {
  const p = mask(pattern, n);
  const s = clampInt(k, 0, n);
  const filled: 0 | 1 = arithmetic ? bitAt(p, n - 1) : 0;
  let after = Math.floor(p / 2 ** s);
  if (filled) after += 2 ** n - 2 ** (n - s);
  const lost = s ? bitList(p, n).slice(n - s) : [];
  const sv = readSigned(p, n);
  return {
    n,
    k: s,
    before: p,
    after,
    lost,
    carry: s ? bitAt(p, s - 1) : 0,
    filled,
    // Exakt ist der Bruch; der Shift rundet ab (arithmetisch: nach unten, auch bei negativen Zahlen)
    unsigned: { before: p, after, exact: p / 2 ** s },
    signed: { before: sv, after: readSigned(after, n), exact: sv / 2 ** s },
  };
}

/** Ganzzahlige Division Richtung 0 (wie in vielen Sprachen), zum Vergleich. */
export const towardZero = (x: number, k: number): number => Math.trunc(x / 2 ** k) + 0;

/* ------------------------------ Multiplikation ---------------------------- */

export interface MulRow {
  /** Stelle des Faktorbits (0 = rechts). */
  i: number;
  bit: 0 | 1;
  /** Verschobene Zeile: a · bit · 2ⁱ. */
  value: number;
  /** Zwischensumme nach dieser Zeile. */
  total: number;
}

export interface Multiplication {
  a: number;
  b: number;
  /** Stellen der beiden Faktoren (mindestens 1). */
  widthA: number;
  widthB: number;
  rows: MulRow[];
  product: number;
  /** Stellen des Produkts. */
  width: number;
}

export const bitLength = (v: number): number => (v <= 0 ? 1 : v.toString(2).length);

export function multiply(a: number, b: number): Multiplication {
  const x = clampInt(a, 0, 63);
  const y = clampInt(b, 0, 63);
  const widthB = bitLength(y);
  const rows: MulRow[] = [];
  let total = 0;
  for (let i = 0; i < widthB; i++) {
    const bit = bitAt(y, i);
    const value = bit * x * 2 ** i;
    total += value;
    rows.push({ i, bit, value, total });
  }
  return { a: x, b: y, widthA: bitLength(x), widthB, rows, product: x * y, width: Math.max(bitLength(x * y), bitLength(x) + widthB - 1) };
}

/* -------------------------------- Eingaben ------------------------------- */

/** Binärzahl lesen („1010 1111“, ohne Basis); `null` bei anderen Zeichen. */
export function parseBits(input: string): number | null {
  const s = input.replace(/[\s_]/g, '').replace(/₂$/, '');
  if (!/^[01]{1,32}$/.test(s)) return null;
  return parseInt(s, 2);
}

/** Ganze Zahl mit Minus (auch „−“); `null` bei allem anderen. */
export function parseSigned(input: string): number | null {
  const s = input.replace(/\s/g, '').replace(/[−–]/g, '-');
  if (!/^-?\d{1,9}$/.test(s)) return null;
  return Number(s) + 0;
}

/** Lage einer Zahl auf dem Zahlenkreis: Winkel in Radiant, 0 oben, im Uhrzeigersinn. */
export const circleAngle = (pattern: number, n: number): number => (mask(pattern, n) / 2 ** n) * Math.PI * 2;
