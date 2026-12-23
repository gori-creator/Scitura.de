/** Verrauschter Kanal: vier Datenbits, verschieden geschützt, im Vergleich. */
import { seededRandom } from '../../../sim-core';
import { decode, encode } from './hamming';
import { choose, flip, parityOk, withParity, type Bits } from './parity';

export const METHODS = ['ohne', 'paritaet', 'dreifach', 'hamming'] as const;
export type Method = (typeof METHODS)[number];
/** Gesendete Bits für vier Datenbits. */
export const LENGTH: Record<Method, number> = { ohne: 4, paritaet: 5, dreifach: 12, hamming: 7 };
/** right = Daten stimmen; asked = Fehler bemerkt, neu anfordern; wrong = falsch, ohne dass es jemand merkt. */
export type Outcome = 'right' | 'asked' | 'wrong';

export function send(data: Bits, m: Method): number[] {
  if (m === 'paritaet') return withParity(data, 'gerade');
  if (m === 'dreifach') return data.flatMap((b) => [b, b, b]);
  return m === 'hamming' ? encode(data) : [...data];
}
export function receive(word: Bits, m: Method): number[] | null {
  if (m === 'paritaet') return parityOk(word, 'gerade') ? word.slice(0, 4) : null;
  if (m === 'dreifach') return [0, 1, 2, 3].map((i) => (word[3 * i]! + word[3 * i + 1]! + word[3 * i + 2]! >= 2 ? 1 : 0));
  return m === 'hamming' ? decode(word).data : [...word];
}
export function outcome(data: Bits, word: Bits, m: Method): Outcome {
  const got = receive(word, m);
  if (!got) return 'asked';
  return got.every((b, i) => b === data[i]) ? 'right' : 'wrong';
}

export interface Block {
  data: number[];
  /** Gekippte Stellen. */
  errors: number[];
  result: Outcome;
}
/** Schickt `n` Blöcke; gleicher Zufallswert, gleiche Störungen. */
export function transmit(m: Method, percent: number, seed: number, n: number): Block[] {
  const rand = seededRandom(seed * 977 + 13);
  return Array.from({ length: n }, () => {
    const data = [0, 1, 2, 3].map(() => (rand() < 0.5 ? 0 : 1));
    // Immer gleich viele Zufallszahlen ziehen, damit alle Verfahren dieselben Daten schicken
    const noise = Array.from({ length: 12 }, () => rand() * 100 < percent);
    const errors = noise.slice(0, LENGTH[m]).flatMap((hit, i) => (hit ? [i] : []));
    return { data, errors, result: outcome(data, flip(send(data, m), errors), m) };
  });
}
export const tally = (blocks: readonly Block[], r: Outcome): number => blocks.filter((b) => b.result === r).length;

/** Genaue Wahrscheinlichkeiten bei unabhängigen Störungen. */
export function chances(m: Method, percent: number): Record<Outcome, number> {
  const p = percent / 100;
  const n = LENGTH[m];
  const hits = (k: number, of = n) => choose(of, k) * p ** k * (1 - p) ** (of - k);
  if (m === 'ohne') return { right: hits(0), asked: 0, wrong: 1 - hits(0) };
  if (m === 'paritaet') {
    const asked = hits(1) + hits(3) + hits(5);
    return { right: hits(0), asked, wrong: Math.max(0, 1 - hits(0) - asked) };
  }
  // Alle drei gleichen Bits brauchen eine Mehrheit
  const right = m === 'dreifach' ? (hits(0, 3) + hits(1, 3)) ** 4 : hits(0) + hits(1);
  return { right, asked: 0, wrong: 1 - right };
}
