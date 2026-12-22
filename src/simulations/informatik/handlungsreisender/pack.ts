/** Rucksackproblem: Gegenstände mit Gewicht und Nutzen, Greedy-Regeln und bestes Ergebnis. */
import { seededRandom } from '../../../sim-core';

export const ITEM_KEYS = ['zelt', 'kanister', 'schlafsack', 'gaskocher', 'kamera', 'buch'] as const;
export type ItemKey = (typeof ITEM_KEYS)[number];
export interface Item {
  key: ItemKey;
  /** Gewicht in Kilogramm. */
  w: number;
  /** Nutzen in Punkten. */
  v: number;
}
export const RULES = ['nutzen', 'leicht', 'quote'] as const;
export type Rule = (typeof RULES)[number];
export const MIN_CAP = 4;
export const MAX_CAP = 16;

const weightsOf = (w: readonly number[], v: readonly number[]): Item[] => ITEM_KEYS.map((key, i) => ({ key, w: w[i]!, v: v[i]! }));
const FIRST = weightsOf([6, 5, 4, 3, 2, 1], [17, 14, 9, 8, 7, 1]);
export const ratio = (it: Item): number => it.v / it.w;
/** Gegenstände Nr. `no`: Nr. 1 ist fest, die anderen gewürfelt. Punkte und Quoten sind verschieden, Gewichte liegen zwischen 1 und 7 kg. */
export function itemsOf(no: number): Item[] {
  if (no === 1) return FIRST;
  const rand = seededRandom(no * 631 + 7);
  for (;;) {
    const w: number[] = [];
    while (w.length < ITEM_KEYS.length) {
      const x = 1 + Math.floor(rand() * 7);
      if (!w.includes(x)) w.push(x);
    }
    const v = w.map((x) => Math.max(2, Math.round(x * (1.4 + rand() * 1.8))));
    const items = weightsOf(w, v);
    if (new Set(v).size === v.length && new Set(items.map(ratio)).size === v.length) return items;
  }
}
export const sumW = (items: readonly Item[], set: readonly number[]): number => set.reduce((s, i) => s + items[i]!.w, 0);
export const sumV = (items: readonly Item[], set: readonly number[]): number => set.reduce((s, i) => s + items[i]!.v, 0);
/** Reihenfolge, in der die Regel zugreift. */
export function orderBy(items: readonly Item[], rule: Rule): number[] {
  const score = (it: Item) => (rule === 'nutzen' ? it.v : rule === 'leicht' ? -it.w : ratio(it));
  return items.map((_, i) => i).sort((a, b) => score(items[b]!) - score(items[a]!) || a - b);
}
/** Greedy: der Reihe nach einpacken, was noch passt. */
export function greedy(items: readonly Item[], cap: number, rule: Rule): number[] {
  const set: number[] = [];
  let free = cap;
  for (const i of orderBy(items, rule))
    if (items[i]!.w <= free) {
      set.push(i);
      free -= items[i]!.w;
    }
  return set.sort((a, b) => a - b);
}
/** Beste Auswahl durch Probieren aller Teilmengen; bei Gleichstand die leichtere. */
export function bestPack(items: readonly Item[], cap: number): number[] {
  let best: number[] = [];
  for (let bits = 0; bits < 2 ** items.length; bits++) {
    const set = items.map((_, i) => i).filter((i) => bits & (1 << i));
    const w = sumW(items, set);
    if (w > cap) continue;
    const d = sumV(items, set) - sumV(items, best);
    if (d > 0 || (d === 0 && w < sumW(items, best))) best = set;
  }
  return best;
}
