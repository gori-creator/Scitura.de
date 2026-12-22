/**
 * Rundreisen: Karte mit Städten auf einem Raster, Längen, alle Rundreisen,
 * Nearest Neighbour und das Auflösen von Umwegen (2-opt).
 */
import { seededRandom } from '../../../sim-core';

export interface City {
  x: number;
  y: number;
}
/** Raster der Karte; ein Kästchen steht für 10 km. */
export const GRID_W = 18;
export const GRID_H = 13;
export const MIN_CITIES = 4;
export const MAX_CITIES = 9;
/** Mindestabstand in Kästchen, damit sich die Tippflächen nicht überdecken. */
export const GAP = 3;

export const letter = (k: number): string => String.fromCharCode(65 + k);
export const indexOf = (c: string): number => c.charCodeAt(0) - 65;
export const names = (tour: readonly number[], sep = '–'): string => tour.map(letter).join(sep);
/** Rundreise mit Rückkehr: A–C–B–A. */
export const roundName = (tour: readonly number[]): string => (tour.length ? names([...tour, tour[0]!]) : '');

/** Luftlinie in ganzen Kilometern. */
export const distance = (a: City, b: City): number => Math.round(10 * Math.hypot(a.x - b.x, a.y - b.y));
export type Matrix = readonly (readonly number[])[];
export const matrixOf = (cities: readonly City[]): number[][] => cities.map((a) => cities.map((b) => distance(a, b)));

const FIRST: readonly City[] = [
  { x: 6, y: 6 },
  { x: 9, y: 7 },
  { x: 2, y: 3 },
  { x: 12, y: 4 },
  { x: 1, y: 10 },
  { x: 16, y: 9 },
  { x: 7, y: 1 },
  { x: 16, y: 1 },
  { x: 8, y: 11 },
];
export const far = (a: City, b: City): boolean => Math.hypot(a.x - b.x, a.y - b.y) >= GAP;
/** Karte Nr. `no`; Nr. 1 ist fest, die anderen sind gewürfelt und wiederholbar. Je Stadt sind alle Entfernungen verschieden. */
export function cityMap(no: number, n: number): City[] {
  if (no === 1) return FIRST.slice(0, n);
  const rand = seededRandom(no * 977 + 13);
  for (;;) {
    const out: City[] = [];
    for (let tries = 0; out.length < MAX_CITIES && tries < 400; tries++) {
      const c = { x: Math.floor(rand() * GRID_W), y: Math.floor(rand() * GRID_H) };
      if (out.every((o) => far(o, c))) out.push(c);
    }
    if (out.length === MAX_CITIES && matrixOf(out).every((row) => new Set(row).size === row.length)) return out.slice(0, n);
  }
}
/** Lage als Text für den Link: je Stadt zwei Zeichen (Spalte, Zeile) zur Basis 36. */
export const writeCities = (cities: readonly City[]): string => cities.map((c) => c.x.toString(36) + c.y.toString(36)).join('');
/** Liest die Lage aus dem Link; `null`, wenn etwas nicht passt. */
export function parseCities(raw: string, n: number): City[] | null {
  if (raw.length !== 2 * n) return null;
  const out: City[] = [];
  for (let i = 0; i < n; i++) {
    const c = { x: parseInt(raw[2 * i]!, 36), y: parseInt(raw[2 * i + 1]!, 36) };
    if (!(c.x < GRID_W && c.y < GRID_H) || !out.every((o) => far(o, c))) return null;
    out.push(c);
  }
  return out;
}
/** Verschiebt Stadt `k`, wenn dort Platz ist; sonst bleibt alles gleich. */
export function moveCity(cities: readonly City[], k: number, to: City): City[] {
  const c = { x: Math.min(GRID_W - 1, Math.max(0, Math.round(to.x))), y: Math.min(GRID_H - 1, Math.max(0, Math.round(to.y))) };
  return cities.map((o, i) => (i === k && cities.every((q, j) => j === k || far(q, c)) ? c : o));
}

/** Länge der Rundreise mit dem Weg zurück zum Anfang. */
export const tourLength = (m: Matrix, tour: readonly number[]): number => tour.reduce((s, k, i) => s + m[k]![tour[(i + 1) % tour.length]!]!, 0);
/** Länge eines offenen Wegs. */
export const pathLength = (m: Matrix, path: readonly number[]): number => path.reduce((s, k, i) => (i ? s + m[path[i - 1]!]![k]! : 0), 0);
export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
/** Zahl der verschiedenen Rundreisen durch n Städte: (n − 1)! : 2. */
export const tourCount = (n: number): number => (n < 3 ? 1 : factorial(n - 1) / 2);

const tourCache = new Map<number, number[][]>();
/** Alle Rundreisen ab A der Reihe nach; hin und zurück zählt nur einmal. */
export function allTours(n: number): number[][] {
  const known = tourCache.get(n);
  if (known) return known;
  const out: number[][] = [];
  const go = (tour: number[], free: number[]) => {
    if (!free.length) {
      if (tour[1]! <= tour[n - 1]!) out.push(tour);
      return;
    }
    free.forEach((k, i) => go([...tour, k], [...free.slice(0, i), ...free.slice(i + 1)]));
  };
  go(
    [0],
    Array.from({ length: n - 1 }, (_, i) => i + 1),
  );
  tourCache.set(n, out);
  return out;
}
export interface Scan {
  /** Geprüfte Rundreisen. */
  step: number;
  total: number;
  current: number[] | null;
  best: number[] | null;
  bestLength: number;
  worstLength: number;
}
/** Stand nach den ersten `step` Rundreisen. */
export function scanTours(m: Matrix, step: number): Scan {
  const tours = allTours(m.length);
  const k = Math.min(tours.length, Math.max(0, step));
  let best: number[] | null = null;
  let bestLength = Infinity;
  let worstLength = 0;
  for (let i = 0; i < k; i++) {
    const len = tourLength(m, tours[i]!);
    if (len < bestLength) {
      best = tours[i]!;
      bestLength = len;
    }
    worstLength = Math.max(worstLength, len);
  }
  return { step: k, total: tours.length, current: k ? tours[k - 1]! : null, best, bestLength, worstLength };
}
let optKey = '';
let optVal: { tour: number[]; length: number } = { tour: [], length: 0 };
/** Kürzeste Rundreise (durch Probieren aller). */
export function bestTour(m: Matrix): { tour: number[]; length: number } {
  const key = m.map((r) => r.join()).join(';');
  if (key !== optKey) {
    const s = scanTours(m, Infinity);
    optKey = key;
    optVal = { tour: s.best!, length: s.bestLength };
  }
  return optVal;
}
/** Verteilung der Längen auf gleich breite Klassen. */
export function histogram(m: Matrix, step: number, bins: number): { from: number; width: number; counts: number[] } {
  const all = scanTours(m, Infinity);
  const from = Math.floor(all.bestLength / 10) * 10;
  const width = Math.max(1, Math.ceil((all.worstLength + 1 - from) / bins / 10)) * 10;
  const counts = Array.from({ length: bins }, () => 0);
  allTours(m.length)
    .slice(0, step)
    .forEach((t) => counts[Math.floor((tourLength(m, t) - from) / width)]!++);
  return { from, width, counts };
}

/** Noch nicht besuchte Städte mit ihrer Entfernung, die nächste zuerst. */
export const openFrom = (m: Matrix, path: readonly number[]): { k: number; d: number }[] => {
  const here = path[path.length - 1]!;
  return m
    .map((_, k) => ({ k, d: m[here]![k]! }))
    .filter((o) => !path.includes(o.k))
    .sort((a, b) => a.d - b.d || a.k - b.k);
};
/** Nearest Neighbour: immer zur nächsten Stadt, die noch fehlt. */
export function nearest(m: Matrix, start: number): number[] {
  const path = [start];
  while (path.length < m.length) path.push(openFrom(m, path)[0]!.k);
  return path;
}
export interface Swap {
  tour: number[];
  gain: number;
  /** Die beiden Strecken, die wegfallen. */
  out: [[number, number], [number, number]];
}
/** Beste Verbesserung durch Umdrehen eines Teilstücks (2-opt); `null`, wenn keine hilft. */
export function bestSwap(m: Matrix, tour: readonly number[]): Swap | null {
  const n = tour.length;
  const before = tourLength(m, tour);
  let found: Swap | null = null;
  for (let i = 0; i < n - 1; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const next = [...tour.slice(0, i + 1), ...tour.slice(i + 1, j + 1).reverse(), ...tour.slice(j + 1)];
      const gain = before - tourLength(m, next);
      if (gain > (found?.gain ?? 0))
        found = {
          tour: next,
          gain,
          out: [
            [tour[i]!, tour[i + 1]!],
            [tour[j]!, tour[(j + 1) % n]!],
          ],
        };
    }
  return found;
}
/** Wie viel Prozent länger als die kürzeste, auf ganze Prozent gerundet. */
export const percentMore = (len: number, best: number): number => Math.round((100 * (len - best)) / best);
/** Rundreisen, die ein Rechner in der Beispielrechnung je Sekunde prüft. */
export const RATE = 1_000_000;
