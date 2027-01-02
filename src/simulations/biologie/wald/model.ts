/** Rechnungen „Der Wald im Jahr“: Licht am Boden, Abbau von Laub, Ausbreitung des Borkenkäfers. */
import { seededRandom } from '../../../sim-core';

/* ---------- Stockwerke ---------- */
export const LAYERS = ['b', 's', 'k', 'm', 'w'] as const;
export type Layer = (typeof LAYERS)[number];

/* ---------- Licht am Boden ---------- */
export type Tree = 'buche' | 'fichte';
/** Blattfläche je Bodenfläche, Mitte des Monats (Modellwerte) */
const BEECH = [0, 0, 0, 0.6, 4.5, 6, 6, 6, 5.5, 3, 0.5, 0] as const;
export const LEAF_MAX = 6;
export function leafArea(tree: Tree, month: number): number {
  if (tree === 'fichte') return LEAF_MAX;
  const m = (((month - 1) % 12) + 12) % 12;
  const i = Math.floor(m);
  const q = m - i;
  return BEECH[i]! * (1 - q) + BEECH[(i + 1) % 12]! * q;
}
/** Anteil des Lichts über dem Wald, der am Boden ankommt */
export const groundLight = (tree: Tree, month: number): number => 0.5 * Math.exp(-0.54 * leafArea(tree, month));
/** Buschwindröschen: 0 nicht zu sehen, 1 in voller Blüte */
const FLOWERS = [0, 0, 0.4, 1, 0.5, 0, 0, 0, 0, 0, 0, 0] as const;
export const flowers = (tree: Tree, month: number): number => (tree === 'fichte' ? 0 : FLOWERS[Math.round(month) - 1]!);

/* ---------- Laub ---------- */
export const LEAVES = ['esche', 'buche', 'fichte'] as const;
export type Leaf = (typeof LEAVES)[number];
export const BAGS = ['grob', 'fein', 'steril'] as const;
export type Bag = (typeof BAGS)[number];
/** Abbau je Jahr mit allen Bodenlebewesen (Modellwerte; belegt ist die Reihenfolge) */
export const DECAY: Record<Leaf, number> = { esche: 1.2, buche: 0.5, fichte: 0.3 };
/** ohne Lebewesen */
export const DECAY_NONE = 0.03;
export const rate = (leaf: Leaf, bag: Bag): number => (bag === 'steril' ? DECAY_NONE : DECAY[leaf] * (bag === 'fein' ? 0.45 : 1));
/** Anteil, der nach t Jahren übrig ist */
export const remaining = (leaf: Leaf, bag: Bag, years: number): number => Math.exp(-rate(leaf, bag) * years);
export const YEARS = 3;

/* ---------- Forst ---------- */
export const N = 10;
/** Reihenfolge, in der die Plätze mit Fichten besetzt werden: mehr Fichten behalten die alten Plätze */
export function order(seed: number): number[] {
  const r = seededRandom(seed * 977 + 13);
  const a = Array.from({ length: N * N }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
export function spruces(share: number, seed: number): boolean[] {
  const out = new Array<boolean>(N * N).fill(false);
  order(seed)
    .slice(0, Math.round((share / 100) * N * N))
    .forEach((i) => (out[i] = true));
  return out;
}
/** Schritte, bis der Käfer einen Platz erreicht; −1: nie. Er springt nur auf direkte Nachbarfichten. */
export function spread(trees: readonly boolean[], start: number, size = N): number[] {
  const d = new Array<number>(trees.length).fill(-1);
  if (!trees[start]) return d;
  d[start] = 0;
  const queue = [start];
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q]!;
    const x = i % size;
    for (const j of [x > 0 ? i - 1 : -1, x < size - 1 ? i + 1 : -1, i - size, i + size]) {
      if (j < 0 || j >= trees.length || !trees[j] || d[j] !== -1) continue;
      d[j] = d[i]! + 1;
      queue.push(j);
    }
  }
  return d;
}
/** erster befallener Baum: der angetippte, sonst der erste Fichtenplatz */
export const startOf = (trees: readonly boolean[], start: number, seed: number): number => (start >= 0 && trees[start] ? start : order(seed)[0]!);

/* ---------- Baum und Pilz ---------- */
/** Höhe junger Buchen im Vergleich (Modellwerte, 1 = mit Pilz in feuchtem Boden) */
export const growth = (fungus: boolean, dry: boolean): number => (fungus ? (dry ? 0.8 : 1) : dry ? 0.35 : 0.65);
