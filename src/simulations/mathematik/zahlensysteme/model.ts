/**
 * Zahlen und Zahlschreibweisen: Stellenwertsysteme zur Basis 2 bis 16,
 * Bündeln, zwei Verfahren zum Umrechnen, römische, ägyptische, babylonische
 * und Maya-Zahlzeichen. Reine Rechenlogik ohne Zeichnung.
 */

export const DIGIT_CHARS = '0123456789ABCDEF';
export const MIN_BASE = 2;
export const MAX_BASE = 16;

export const digitChar = (d: number): string => DIGIT_CHARS[d] ?? '?';

/** Ziffern von n zur Basis b, höchste Stelle zuerst; 0 ergibt [0]. */
export function toDigits(n: number, base: number): number[] {
  let v = Math.max(0, Math.floor(n));
  const out: number[] = [];
  do {
    out.unshift(v % base);
    v = Math.floor(v / base);
  } while (v > 0);
  return out;
}

export const toBase = (n: number, base: number): string => toDigits(n, base).map(digitChar).join('');

/** Zeichenkette zur Basis b lesen; null bei leerer Eingabe oder ungültiger Ziffer. */
export function parseBase(s: string, base: number): number | null {
  if (!s.length) return null;
  let v = 0;
  for (const ch of s.toUpperCase()) {
    const d = DIGIT_CHARS.indexOf(ch);
    if (d < 0 || d >= base) return null;
    v = v * base + d;
  }
  return v;
}

export const valueOf = (digits: readonly number[], base: number): number => digits.reduce((v, d) => v * base + d, 0);

/** Kleinste Basis, in der alle Ziffern der Zeichenkette erlaubt sind (mindestens 2). */
export function minBase(s: string): number | null {
  let max = 0;
  for (const ch of s.toUpperCase()) {
    const d = DIGIT_CHARS.indexOf(ch);
    if (d < 0) return null;
    max = Math.max(max, d);
  }
  return s.length ? Math.max(MIN_BASE, max + 1) : null;
}

/* ---------------- Bündeln ---------------- */

/** Höchste Bündelstufe, die gezeichnet wird (Einzelne, Päckchen, Kisten, Container). */
export const LEVELS = 4;

export interface Bundles {
  /** Anzahl je Stufe: [Einzelne, Stufe 1, Stufe 2, Stufe 3 …] nach `steps` Bündelschritten. */
  count: number[];
  steps: number;
}

/** Bündelt n Gegenstände `steps`-mal zu je b Stück der vorigen Stufe. */
export function bundle(n: number, base: number, steps: number): Bundles {
  const count = [Math.max(0, Math.floor(n))];
  const max = Math.max(0, Math.min(steps, LEVELS - 1));
  for (let k = 0; k < max; k++) {
    const rest = count[k]! % base;
    count.push((count[k]! - rest) / base);
    count[k] = rest;
  }
  while (count.length < LEVELS) count.push(0);
  return { count, steps: max };
}

/** Wert einer Bündelung: Anzahl mal Stufengröße, addiert. */
export const bundleValue = (count: readonly number[], base: number): number => count.reduce((v, c, k) => v + c * base ** k, 0);

/** Größte sinnvolle Zahl für das Bündelbild (nach drei Schritten weniger als b Stufe-3-Bündel oder höchstens 9). */
export const bundleMax = (base: number): number => Math.min(2000, base ** LEVELS - 1);

/* ---------------- Umrechnen ---------------- */

export interface DivStep {
  n: number;
  q: number;
  r: number;
}

/** Fortgesetztes Teilen durch die Basis; die Reste von unten nach oben sind die Ziffern. */
export function divisionSteps(n: number, base: number): DivStep[] {
  const steps: DivStep[] = [];
  let v = Math.max(0, Math.floor(n));
  do {
    steps.push({ n: v, q: Math.floor(v / base), r: v % base });
    v = Math.floor(v / base);
  } while (v > 0);
  return steps;
}

export interface PowerStep {
  /** Hochzahl und Wert der Potenz */
  k: number;
  power: number;
  before: number;
  digit: number;
  rest: number;
}

/** Größte Potenz zuerst: Wie oft passt sie in den Rest? */
export function powerSteps(n: number, base: number): PowerStep[] {
  const len = toDigits(n, base).length;
  const out: PowerStep[] = [];
  let rest = Math.max(0, Math.floor(n));
  for (let k = len - 1; k >= 0; k--) {
    const power = base ** k;
    const digit = Math.floor(rest / power);
    out.push({ k, power, before: rest, digit, rest: rest - digit * power });
    rest -= digit * power;
  }
  return out;
}

export interface HornerStep {
  before: number;
  digit: number;
  after: number;
}

/** Zurück ins Zehnersystem: Ziffer für Ziffer, „bisher mal Basis plus Ziffer“. */
export function hornerSteps(digits: readonly number[], base: number): HornerStep[] {
  let v = 0;
  return digits.map((digit) => {
    const before = v;
    v = v * base + digit;
    return { before, digit, after: v };
  });
}

/* ---------------- Römisch ---------------- */

export const ROMAN_MAX = 3999;
export const ROMAN_VALUES: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const TABLE: readonly (readonly [number, string])[] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export interface RomanPart {
  s: string;
  value: number;
  /** Subtraktionspaar wie IV oder CM */
  minus: boolean;
}

/** Bausteine der römischen Schreibweise; null außerhalb von 1 bis 3999. */
export function romanParts(n: number): RomanPart[] | null {
  if (!Number.isInteger(n) || n < 1 || n > ROMAN_MAX) return null;
  const out: RomanPart[] = [];
  let v = n;
  for (const [value, s] of TABLE) {
    while (v >= value) {
      out.push({ s, value, minus: s.length === 2 });
      v -= value;
    }
  }
  return out;
}

export const toRoman = (n: number): string | null => romanParts(n)?.map((p) => p.s).join('') ?? null;

/** Nur die heute übliche Schreibweise wird angenommen (also nicht IIII oder IC); sonst null. */
export function fromRoman(s: string): number | null {
  const t = s.toUpperCase();
  let total = 0;
  for (let i = 0; i < t.length; i++) {
    const a = ROMAN_VALUES[t[i]!];
    if (a === undefined) return null;
    const b = ROMAN_VALUES[t[i + 1] ?? ''] ?? 0;
    total += a < b ? -a : a;
  }
  return toRoman(total) === t ? total : null;
}

/* ---------------- Ägypten ---------------- */

/** Zeichen für 1, 10, 100, 1000, 10 000 und 100 000. */
export const EGYPT_VALUES = [1, 10, 100, 1000, 10000, 100000] as const;
export const EGYPT_MAX = 999999;

/** Anzahl jedes Zeichens, Reihenfolge wie EGYPT_VALUES. */
export function egyptCounts(n: number): number[] {
  let v = Math.max(0, Math.min(EGYPT_MAX, Math.floor(n)));
  return EGYPT_VALUES.map(() => {
    const d = v % 10;
    v = Math.floor(v / 10);
    return d;
  });
}

export const egyptValue = (counts: readonly number[]): number => counts.reduce((v, c, i) => v + c * (EGYPT_VALUES[i] ?? 0), 0);
export const egyptSigns = (n: number): number => egyptCounts(n).reduce((a, b) => a + b, 0);

/* ---------------- Babylon und Maya ---------------- */

export interface BabylonDigit {
  value: number;
  /** Winkelkeile (je 10) */
  tens: number;
  /** senkrechte Keile (je 1) */
  ones: number;
}

export const BABYLON_MAX = 60 ** 3 - 1;

export const babylonDigits = (n: number): BabylonDigit[] => toDigits(n, 60).map((value) => ({ value, tens: Math.floor(value / 10), ones: value % 10 }));

/** Zahl der Keile (ohne ein späteres Lückenzeichen). */
export const babylonSigns = (n: number): number => babylonDigits(n).reduce((a, d) => a + d.tens + d.ones, 0);

export interface MayaDigit {
  value: number;
  bars: number;
  dots: number;
}

/** Reine Zwanzigerzählung (nicht die Kalenderzählung mit 18 · 20 = 360). */
export const mayaDigits = (n: number): MayaDigit[] => toDigits(n, 20).map((value) => ({ value, bars: Math.floor(value / 5), dots: value % 5 }));

export const MAYA_MAX = 20 ** 3 - 1;

/** Zeichen: Punkte und Striche, je leere Stelle eine Muschel. */
export const mayaSigns = (n: number): number => mayaDigits(n).reduce((a, d) => a + (d.value === 0 ? 1 : d.bars + d.dots), 0);

/* ---------------- Zeit ---------------- */

export const toSeconds = (h: number, m: number, s: number): number => h * 3600 + m * 60 + s;

export function fromSeconds(total: number): { h: number; m: number; s: number } {
  const t = Math.max(0, Math.floor(total));
  return { h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}
