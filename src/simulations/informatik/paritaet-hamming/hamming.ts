/**
 * Hamming-Code: vier Datenbits, drei Prüfbits an den Stellen 1, 2 und 4.
 * Stellen zählen hier ab 1; auf Wunsch kommt an Stelle 8 ein Paritätsbit über
 * alle sieben dazu.
 */
import { flip, ones, type Bits } from './parity';

/** Stellen der Datenbits d1 bis d4. */
export const DATA_AT = [3, 5, 6, 7] as const;
export const CHECKS = [1, 2, 4] as const;
export type Check = (typeof CHECKS)[number];
export const isCheck = (pos: number): boolean => pos === 1 || pos === 2 || pos === 4 || pos === 8;
/** Stellen, die ein Prüfbit überwacht: alle, in deren Binärzahl es vorkommt. */
export const covers = (check: Check): number[] => [1, 2, 3, 4, 5, 6, 7].filter((p) => (p & check) !== 0);

export function encode(data: Bits, extra = false): number[] {
  const w = Array<number>(7).fill(0);
  DATA_AT.forEach((p, i) => (w[p - 1] = data[i]!));
  for (const c of CHECKS) w[c - 1] = ones(covers(c).map((p) => w[p - 1]!)) % 2;
  return extra ? [...w, ones(w) % 2] : w;
}
/** Prüfgruppen mit ungerader Zahl an Einsen. */
export const failed = (word: Bits): Check[] => CHECKS.filter((c) => ones(covers(c).map((p) => word[p - 1]!)) % 2 === 1);
/** Fehlerstelle: Summe der Nummern der fehlgeschlagenen Prüfgruppen (0 = keine). */
export const syndrome = (word: Bits): number => failed(word).reduce((s, c) => s + c, 0);
export const dataOf = (word: Bits): number[] => DATA_AT.map((p) => word[p - 1]!);

export interface Decoded {
  syndrome: number;
  /** Stelle, die der Empfänger zurückkippt (0 = keine). */
  fix: number;
  /** Zwei Fehler gemeldet (nur mit dem zusätzlichen Bit möglich). */
  double: boolean;
  word: number[];
  data: number[];
}
export function decode(word: Bits): Decoded {
  const s = syndrome(word);
  let fix = s;
  let double = false;
  if (word.length === 8) {
    const odd = ones(word) % 2 === 1;
    // Zahl der Einsen insgesamt gerade, aber Prüfgruppen schlagen an: zwei Fehler
    if (!odd && s) {
      double = true;
      fix = 0;
    } else if (odd && !s) fix = 8;
  }
  const fixed = fix ? flip(word, [fix - 1]) : [...word];
  return { syndrome: s, fix, double, word: fixed, data: dataOf(fixed) };
}
/** Alle 16 Codewörter mit sieben Bits. */
export const allWords = (): number[][] => Array.from({ length: 16 }, (_, n) => encode([(n >> 3) & 1, (n >> 2) & 1, (n >> 1) & 1, n & 1]));
/** An wie vielen Stellen unterscheiden sich zwei Bitfolgen? */
export const distance = (a: Bits, b: Bits): number => a.filter((x, i) => x !== b[i]).length;
