/** Rechnungen „Populationen wachsen“: Teich, Geburten und Todesfälle, Faktoren, Nachkommen, Fang, Rentiere. */
import { seededRandom } from '../../../sim-core';

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/* ---------- Teich ---------- */
/** Nach so vielen Verdopplungen ist der Teich voll; am Anfang ist 1/1024 bedeckt */
export const DOUBLINGS = 10;
export const fullDay = (d: number): number => DOUBLINGS * d;
export const halfDay = (d: number): number => (DOUBLINGS - 1) * d;
/** bedeckter Anteil 0 … 1 am Tag t bei Verdopplungszeit d */
export const cover = (t: number, d: number): number => Math.min(1, 2 ** (t / d - DOUBLINGS));

/* ---------- Geburten und Todesfälle je Tier und Jahr ---------- */
export const birthRate = (b0: number, n: number): number => Math.max(0, b0 - 0.0004 * n);
export const deathRate = (d0: number, n: number): number => d0 + 0.0006 * n;
export const capacity = (b0: number, d0: number): number => Math.max(0, (b0 - d0) / 0.001);
/** Bestand nach t Jahren (begrenztes Wachstum mit r = b0 − d0) */
export function grow(n: number, b0: number, d0: number, t: number): number {
  const r = b0 - d0;
  const k = capacity(b0, d0);
  if (n <= 0) return 0;
  if (k <= 0) return n / (1 + 0.001 * n * t);
  return k / (1 + (k / n - 1) * Math.exp(-r * t));
}

/* ---------- Was trifft wen? ---------- */
export const FACTORS = ['kaelte', 'seuche', 'revier', 'flut', 'hunger'] as const;
export type Factor = (typeof FACTORS)[number];
/** Verluste in Zehnteln: dünn, dicht (Modellwerte) */
export const LOSS: Record<Factor, readonly [number, number]> = { kaelte: [3, 3], seuche: [1, 6], revier: [1, 4], flut: [5, 5], hunger: [0, 5] };
export const dense = (f: Factor): boolean => LOSS[f][0] !== LOSS[f][1];

/* ---------- Viele oder wenige Junge ---------- */
/** Überlebende von 100 Neugeborenen; x Anteil der Lebenszeit, care Pflege 0 … 10 */
export const survivors = (x: number, care: number): number => 100 * Math.exp(-3 * Math.max(0, x) ** (10 ** (-0.5 + 0.12 * care)));
/** Anteil der Lebenszeit, nach dem ein Tier erwachsen ist */
export const ADULT = 0.3;
export const adults = (young: number, care: number): number => (young * survivors(ADULT, care)) / 100;
export const SPECIES = { maus: { care: 2, young: 30 }, elefant: { care: 10, young: 5 } } as const;

/* ---------- Fischen ---------- */
export const R = 0.4;
export const K = 1000;
export const YEARS = 30;
export const gain = (n: number): number => R * n * (1 - n / K);
export const BEST = (R * K) / 4;
/** Fangmengen als Text: ein Zeichen je Jahr, Schritte von 5 */
export const encode = (q: number): string => Math.round(clamp(q, 0, 175) / 5).toString(36);
export const decode = (log: string): number[] => [...log].map((c) => 5 * (parseInt(c, 36) || 0));
/** Bestand vor jedem Jahr und am Ende, dazu der wirkliche Fang je Jahr */
export function fishery(log: string): { stock: number[]; caught: number[] } {
  const stock = [K];
  const caught: number[] = [];
  for (const q of decode(log)) {
    const n = stock.at(-1)!;
    const before = n + gain(n);
    const h = Math.min(q, before);
    caught.push(h);
    const next = before - h;
    stock.push(next < 1 ? 0 : next);
  }
  return { stock, caught };
}
/** ungenaue Zählung: bis zu 20 % daneben */
export const estimate = (n: number, year: number): number => Math.round((n * (0.8 + 0.4 * seededRandom(year * 13 + 7)())) / 10) * 10;

/* ---------- Rentiere ---------- */
export const COUNTS: readonly (readonly [number, number])[] = [
  [1944, 29],
  [1957, 1350],
  [1963, 6000],
  [1966, 42],
];
/** Verbindung zwischen den Zählungen: gleiches prozentuales Wachstum; Einbruch im Winter 1963/64 */
export function herd(year: number): number {
  if (year >= 1964) return 42;
  const i = year < 1957 ? 0 : 1;
  const [a, na] = COUNTS[i]!;
  const [b, nb] = COUNTS[i + 1]!;
  if (year > b) return nb + (42 - nb) * (year - b);
  return na * (nb / na) ** ((year - a) / (b - a));
}
/** Flechten als Winterfutter, Anteil vom Anfang (Modell) */
export function lichen(year: number): number {
  let x = 1;
  for (let y = 1944; y < Math.min(year, 1966); y++) x = clamp(x + 0.02 * x * (1 - x) - herd(y) / 22000, 0.02, 1);
  return x;
}
