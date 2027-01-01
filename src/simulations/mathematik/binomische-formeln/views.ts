/** Rechenlogik der neuen Ansichten: Malkreuz, Terrasse, Würfel und Puzzle. */
import type { Lang } from './text';
import { sumText } from './text';

/** Malkreuz zu (c₁x + d₁)(c₂x + d₂) = A x² + (m₁ + m₂) x + C. */
export interface Cross {
  xx: number;
  /** Rechts oben: c₁x · d₂ */
  m1: number;
  /** Links unten: d₁ · c₂x */
  m2: number;
  c: number;
}

export const cross = (c1: number, d1: number, c2: number, d2: number): Cross => ({ xx: c1 * c2, m1: c1 * d2, m2: d1 * c2, c: d1 * d2 || 0 });

export type Kind = 'plus' | 'minus' | 'third' | 'none';

/** Welche binomische Formel passt zum Produkt? */
export function kindOf(c1: number, d1: number, c2: number, d2: number): Kind {
  if (d1 === 0 || d2 === 0) return 'none';
  if (c1 === c2 && d1 === d2) return d1 > 0 ? 'plus' : 'minus';
  return c1 === c2 && d1 === -d2 ? 'third' : 'none';
}

export const polyOf = (k: Cross, l: Lang): string => sumText([[k.xx, 'x²'], [k.m1 + k.m2, 'x'], [k.c, '']], l);
export const linear = (c: number, d: number, l: Lang): string => sumText([[c, 'x'], [d, '']], l);

/** Terrasse n × n wird um k Reihen an zwei Seiten größer. */
export const patio = (n: number, k: number) => ({ old: n * n, strip: n * k, corner: k * k, added: 2 * n * k + k * k, total: (n + k) ** 2 });

/** Teile von (a + b)³: drei Achsen, je Achse Länge a oder b. */
export interface Block {
  /** Je Achse 0: Länge a, 1: Länge b. */
  i: [number, number, number];
  /** Anzahl der Kanten b: 0 → a³, 1 → a²b, 2 → ab², 3 → b³. */
  n: number;
  volume: number;
}

export function blocks(a: number, b: number): Block[] {
  const out: Block[] = [];
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) out.push({ i: [x, y, z], n: x + y + z, volume: [x, y, z].reduce((v, q) => v * (q ? b : a), 1) });
  return out;
}

/** Puzzle zu x² + px + q: p Streifen und q Plättchen zu einem Quadrat legen. */
export interface Puzzle {
  /** Streifen je Seite. */
  h: number;
  /** Ein Streifen bleibt übrig (p ungerade). */
  odd: boolean;
  need: number;
  /** Fehlende (positiv) oder überzählige (negativ) Plättchen. */
  missing: number;
  perfect: boolean;
}

export function puzzle(p: number, q: number): Puzzle {
  const h = Math.floor(p / 2);
  const odd = p % 2 === 1;
  const need = h * h;
  return { h, odd, need, missing: need - q, perfect: !odd && need === q };
}
