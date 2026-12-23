/** Rechenmodelle der vier Maschinen: Abakus, Rechenstäbchen, Staffelwalze und Relais-Addierer. */

/* ---------------- Ziffern ---------------- */
/** Ziffer an der Stelle `place` (0 = Einer). */
export const digitAt = (n: number, place: number): number => Math.floor(n / 10 ** place) % 10;
/** Ziffern von links nach rechts, mindestens `min` Stellen. */
export const digitsOf = (n: number, min = 1): number[] =>
  String(Math.max(0, Math.floor(n)))
    .padStart(min, '0')
    .split('')
    .map(Number);
/** Liest eine Zahl aus einem Textfeld des Links; Unlesbares wird 0. */
export function readNumber(s: unknown, max: number): number {
  const raw = String(s ?? '').trim();
  return /^\d{1,9}$/.test(raw) ? Math.min(max, Number(raw)) : 0;
}

/* ---------------- Abakus ---------------- */
export const RODS = 6;
export const ABACUS_MAX = 10 ** RODS - 1;
/** Größte Zahl, die sich Stelle für Stelle addieren lässt. */
export const SUMMAND_MAX = 9999;
export interface Rod {
  digit: number;
  five: boolean;
  /** Anliegende Einerperlen (0–4). */
  ones: number;
}
/** Stäbe von links nach rechts. */
export const rodsOf = (n: number): Rod[] => digitsOf(n, RODS).map((digit) => ({ digit, five: digit >= 5, ones: digit % 5 }));
/** Zahl nach dem Antippen einer Perle: `bead` 0 ist die Fünferperle, 1–4 sind die Einerperlen vom Steg aus. */
export function tapBead(n: number, rod: number, bead: number): number {
  const r = rodsOf(n)[rod];
  if (!r) return n;
  const place = 10 ** (RODS - 1 - rod);
  const ones = bead === 0 ? r.ones : bead <= r.ones ? bead - 1 : bead;
  const five = bead === 0 ? !r.five : r.five;
  return n + ((five ? 5 : 0) + ones - r.digit) * place;
}
/** Perlen, die für eine Zahl am Steg anliegen. */
export const beadsUsed = (n: number): number => rodsOf(n).reduce((a, r) => a + r.ones + (r.five ? 1 : 0), 0);

export interface AddStep {
  place: number;
  /** Ziffer auf dem Stab vorher, Ziffer der zweiten Zahl und Summe beider. */
  before: number;
  add: number;
  sum: number;
  carry: boolean;
  /** Zahl auf dem Abakus nach diesem Schritt (Übertrag schon weitergegeben). */
  value: number;
}
/** Addition Stelle für Stelle von rechts. */
export function addSteps(a: number, b: number): AddStep[] {
  let value = a;
  return digitsOf(b)
    .reverse()
    .map((add, place) => {
      const before = digitAt(value, place);
      value += add * 10 ** place;
      return { place, before, add, sum: before + add, carry: before + add > 9, value };
    });
}

/* ---------------- Rechenstäbchen ---------------- */
export const NAPIER_MAX = 9999;
export interface Cell {
  tens: number;
  ones: number;
}
export interface NapierRow {
  factor: number;
  /** Felder von links nach rechts, je Ziffer der Zahl. */
  cells: Cell[];
  /** Diagonalen von rechts: Zahlen im Streifen, Übertrag aus dem Streifen davor, Summe, Ziffer. */
  diagonals: { parts: number[]; carry: number; sum: number; digit: number }[];
  product: number;
}
export function napierRow(n: number, factor: number): NapierRow {
  const cells = digitsOf(n).map((d) => ({ tens: Math.floor((d * factor) / 10), ones: (d * factor) % 10 }));
  const diagonals: NapierRow['diagonals'] = [];
  let carry = 0;
  for (let k = 0; k <= cells.length; k++) {
    const right = cells[cells.length - k];
    const here = cells[cells.length - 1 - k];
    const parts = [...(here ? [here.ones] : []), ...(right ? [right.tens] : [])];
    const sum = parts.reduce((a, b) => a + b, carry);
    diagonals.push({ parts, carry, sum, digit: sum % 10 });
    carry = Math.floor(sum / 10);
  }
  return { factor, cells, diagonals, product: n * factor };
}
export interface NapierView {
  n: number;
  factor: number;
  rows: { row: NapierRow; shift: number; value: number }[];
  product: number;
}
/** Zeilen für die Ziffern des Faktors, Einer zuerst; Nullen brauchen keine Zeile. */
export function napierOf(n: number, factor: number): NapierView {
  const rows = digitsOf(factor)
    .reverse()
    .map((f, shift) => ({ row: napierRow(n, f), shift, value: n * f * 10 ** shift }))
    .filter((x) => x.row.factor > 0);
  return { n, factor, rows, product: n * factor };
}

/* ---------------- Staffelwalze ---------------- */
export const SET_PLACES = 3;
export const RESULT_PLACES = 6;
export const RESULT_MAX = 10 ** RESULT_PLACES - 1;
export const COUNT_MAX = 999;
export interface Drum {
  setting: number;
  /** Stellung des Schlittens: 0 Einer, 1 Zehner, 2 Hunderter. */
  shift: number;
  result: number;
  counter: number;
}
/** Eine Umdrehung vorwärts (+1) oder rückwärts (−1); `null`, wenn das Werk überläuft. */
export function turn(d: Drum, dir: 1 | -1): Drum | null {
  const result = d.result + dir * d.setting * 10 ** d.shift;
  const counter = d.counter + dir * 10 ** d.shift;
  return result < 0 || result > RESULT_MAX || counter < 0 || counter > COUNT_MAX ? null : { ...d, result, counter };
}
/** Trifft das Zahnrad in Stellung `digit` den Zahn `tooth` (1–9)? Zahn 1 ist der längste. */
export const meets = (digit: number, tooth: number): boolean => tooth <= digit;
export const teethMet = (digit: number): number => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((t) => meets(digit, t)).length;
/** Umdrehungen beim Multiplizieren mit Schlitten: die Quersumme des Faktors. */
export const turnsFor = (factor: number): number => digitsOf(factor).reduce((a, b) => a + b, 0);

/* ---------------- Relais-Addierer ---------------- */
export const BITS = 4;
export interface Stage {
  a: number;
  b: number;
  /** Übertrag von rechts. */
  carryIn: number;
  /** Anzahl der Einsen = Bahn, auf der der Strom endet. */
  level: number;
  sum: number;
  carryOut: number;
}
/** Stellen von rechts (Index 0 = Wert 1). */
export function relayAdd(a: number, b: number): Stage[] {
  let carryIn = 0;
  return Array.from({ length: BITS }, (_, i) => {
    const bits = { a: (a >> i) & 1, b: (b >> i) & 1, carryIn };
    const level = bits.a + bits.b + carryIn;
    carryIn = level >> 1;
    return { ...bits, level, sum: level & 1, carryOut: carryIn };
  });
}
/** Bahn des Stroms vor und nach jedem Relais. */
export const pathOf = (s: Stage): number[] => [0, s.a, s.a + s.b, s.level];
export const binary = (n: number, places: number): string => n.toString(2).padStart(places, '0');
/** Angezogene Relais in der ganzen Schaltung. */
export const relaysOn = (a: number, b: number): number => relayAdd(a, b).reduce((n, s) => n + s.a + s.b + s.carryIn, 0);
