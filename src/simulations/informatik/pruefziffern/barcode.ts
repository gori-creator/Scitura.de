/** Aufbau eines EAN-13-Strichcodes: sieben Streifen je Ziffer, 1 = dunkel. */
export type CodeSet = 'A' | 'B' | 'C';
const A = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'] as const;
const flip = (s: string) => [...s].map((c) => (c === '1' ? '0' : '1')).join('');
const mirror = (s: string) => [...s].reverse().join('');
/** Satz C ist A mit vertauschten Farben, Satz B ist C von hinten gelesen. */
export const SETS: Record<CodeSet, readonly string[]> = { A, B: A.map((s) => mirror(flip(s))), C: A.map(flip) };
/** Die erste Ziffer steckt darin, welche Sätze die linken sechs Ziffern benutzen. */
export const FIRST = ['AAAAAA', 'AABABB', 'AABBAB', 'AABBBA', 'ABAABB', 'ABBAAB', 'ABBBAA', 'ABABAB', 'ABABBA', 'ABBABA'] as const;
export const GUARD = '101';
export const MIDDLE = '01010';

/** Satz der Ziffer an Stelle `i` (1 bis 12); die erste Ziffer hat keinen. */
export const setAt = (digits: readonly number[], i: number): CodeSet | null => (i === 0 ? null : i > 6 ? 'C' : (FIRST[digits[0]!]![i - 1] as CodeSet));
export const patternAt = (digits: readonly number[], i: number): string => {
  const set = setAt(digits, i);
  return set ? SETS[set][digits[i]!]! : '';
};
export interface Piece {
  kind: 'guard' | 'digit';
  /** Stelle der Ziffer in der Nummer. */
  index: number;
  start: number;
  bits: string;
}
/** Teile des Strichcodes von links nach rechts, zusammen 95 Streifen. */
export function pieces(digits: readonly number[]): Piece[] {
  const out: Piece[] = [];
  let start = 0;
  const add = (kind: Piece['kind'], index: number, bits: string) => {
    out.push({ kind, index, start, bits });
    start += bits.length;
  };
  add('guard', -1, GUARD);
  for (let i = 1; i <= 12; i++) {
    add('digit', i, patternAt(digits, i));
    if (i === 6) add('guard', -1, MIDDLE);
  }
  add('guard', -1, GUARD);
  return out;
}
export const barcode = (digits: readonly number[]): string =>
  pieces(digits)
    .map((p) => p.bits)
    .join('');
/** Welche Ziffer bedeutet dieses Muster? `null`, wenn es keines gibt. */
export function readPattern(bits: string): { digit: number; set: CodeSet } | null {
  for (const set of ['A', 'B', 'C'] as const) {
    const digit = SETS[set].indexOf(bits);
    if (digit >= 0) return { digit, set };
  }
  return null;
}
/** Liest alle 95 Streifen; `null`, wenn etwas nicht passt. */
export function decode(all: string): number[] | null {
  if (all.length !== 95 || !all.startsWith(GUARD) || !all.endsWith(GUARD) || all.slice(45, 50) !== MIDDLE) return null;
  const parts = Array.from({ length: 12 }, (_, i) => readPattern(all.slice(3 + i * 7 + (i > 5 ? 5 : 0), 10 + i * 7 + (i > 5 ? 5 : 0))));
  if (parts.some((p) => !p)) return null;
  const first = FIRST.indexOf(
    parts
      .slice(0, 6)
      .map((p) => p!.set)
      .join('') as (typeof FIRST)[number],
  );
  if (first < 0 || parts.slice(6).some((p) => p!.set !== 'C')) return null;
  return [first, ...parts.map((p) => p!.digit)];
}
