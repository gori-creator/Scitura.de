/**
 * Modelle zur Artenvielfalt: Probeflächen, Vielfaltsindex, Arten-Areal-Beziehung,
 * verbundene Teiche, eingeführte Arten und Maßnahmen in der Feldflur.
 * Alle Anzahlen sind Modellwerte.
 */
import { seededRandom } from '../../../sim-core';

/* ---------- Probeflächen ---------- */

export type Habitat = 'wiese' | 'rasen' | 'acker';
export const HABITATS: readonly Habitat[] = ['wiese', 'rasen', 'acker'];
/** Art → Anzahl auf der ganzen Fläche (10 m × 10 m) */
export const STOCK: Readonly<Record<Habitat, readonly (readonly [string, number])[]>> = {
  wiese: [['graeser', 22], ['klee', 12], ['loewenzahn', 9], ['heuschrecke', 7], ['honigbiene', 5], ['schnecke', 4], ['schmetterling', 3], ['spinne', 2], ['grasfrosch', 1], ['zauneidechse', 1]],
  rasen: [['graeser', 44], ['klee', 5], ['loewenzahn', 3], ['amsel', 1]],
  acker: [['weizenaehren', 52], ['schnecke', 3], ['feldmaus', 2]],
};
/** Felder je Seite der Fläche */
export const GRID = 4;
export const CELLS = GRID * GRID;

export interface Item {
  sp: string;
  /** Ort auf der Fläche, 0 … 1 */
  x: number;
  y: number;
  cell: number;
}

const cache: Partial<Record<Habitat, Item[]>> = {};
/** feste, unregelmäßige Verteilung; Plätze halten Abstand, damit nichts verdeckt ist */
export function items(h: Habitat): Item[] {
  if (cache[h]) return cache[h];
  const r = seededRandom(h === 'wiese' ? 41 : h === 'rasen' ? 77 : 105);
  const n = 9;
  const spots: { x: number; y: number }[] = [];
  for (let i = 0; i < n * n; i++) spots.push({ x: ((i % n) + 0.5 + (r() - 0.5) * 0.44) / n, y: (Math.floor(i / n) + 0.5 + (r() - 0.5) * 0.44) / n });
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [spots[i], spots[j]] = [spots[j]!, spots[i]!];
  }
  const list = STOCK[h].flatMap(([sp, k]) => Array.from({ length: k }, () => sp));
  const out = list.map((sp, i) => {
    const { x, y } = spots[i]!;
    return { sp, x, y, cell: Math.floor(y * GRID) * GRID + Math.floor(x * GRID) };
  });
  return (cache[h] = out.sort((a, b) => a.y - b.y));
}

/** Anzahl je Art in den gewählten Feldern */
export function counted(h: Habitat, cells: ReadonlySet<number>): Map<string, number> {
  const m = new Map<string, number>();
  for (const it of items(h)) if (cells.has(it.cell)) m.set(it.sp, (m.get(it.sp) ?? 0) + 1);
  return m;
}

const choose = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
};
/** im Mittel gefundene Arten, wenn `k` der 16 Felder zufällig gewählt werden */
export function expectedSpecies(h: Habitat, k: number): number {
  let sum = 0;
  for (const [sp] of STOCK[h]) {
    const used = new Set(items(h).filter((i) => i.sp === sp).map((i) => i.cell)).size;
    sum += 1 - choose(CELLS - used, k) / choose(CELLS, k);
  }
  return sum;
}

/* ---------- Vielfalt: Artenzahl und Gleichmäßigkeit ---------- */

/** 40 Tiere auf `s` Arten verteilt; `d` in Prozent: 0 alle gleich häufig, 100 fast nur eine Art */
export const ANIMALS = 40;
export function shares(s: number, d: number): number[] {
  const top = (1 / s) * (1 - d / 100) + ((ANIMALS - s + 1) / ANIMALS) * (d / 100);
  const raw = Array.from({ length: s }, (_, i) => (i === 0 ? top : s > 1 ? (1 - top) / (s - 1) : 0) * ANIMALS);
  const n = raw.map((x) => Math.max(1, Math.floor(x + 1e-9)));
  let rest = ANIMALS - n.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0; i = (i + 1) % s, rest--) n[i]!++;
  return n;
}
/** Shannon-Index mit natürlichem Logarithmus */
export function shannon(n: readonly number[]): number {
  const sum = n.reduce((a, b) => a + b, 0);
  return 0 - n.reduce((h, x) => (x > 0 ? h + (x / sum) * Math.log(x / sum) : h), 0);
}
/** Gleichmäßigkeit (Evenness): Anteil am größtmöglichen Index, bei einer Art nicht definiert */
export const evenness = (n: readonly number[]): number | null => (n.length > 1 ? shannon(n) / Math.log(n.length) : null);

/* ---------- Arten-Areal-Beziehung ---------- */

/** S = c · A^z mit z = 0,25 (übliche Werte 0,2 … 0,35), 100 Arten auf der ganzen Fläche */
export const Z = 0.25;
export const speciesLeft = (percent: number): number => 100 * (Math.max(0, percent) / 100) ** Z;

/* ---------- Verbundene Teiche ---------- */

export interface Pond {
  x: number;
  y: number;
  /** groß oder klein: Aussterberisiko im Jahr */
  risk: number;
}
export const PONDS: readonly Pond[] = [
  { x: 0.18, y: 0.24, risk: 0.1 },
  { x: 0.62, y: 0.17, risk: 0.24 },
  { x: 0.84, y: 0.5, risk: 0.24 },
  { x: 0.52, y: 0.62, risk: 0.24 },
  { x: 0.17, y: 0.78, risk: 0.24 },
];
/** mögliche Verbindungen: Tunnel unter der Straße oder feuchte Gräben */
export const LINKS: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4], [0, 3]];
/** Chance im Jahr, dass ein leerer Teich von einem verbundenen besetzten aus besiedelt wird */
export const SPREAD = 0.35;
export const YEARS = 40;

/** Besetzte Teiche Jahr für Jahr (Jahr 0: alle) */
export function ponds(links: ReadonlySet<number>, seed: number): boolean[][] {
  const r = seededRandom(seed * 97 + 13);
  let now = PONDS.map(() => true);
  const out = [now];
  for (let y = 1; y <= YEARS; y++) {
    const survive = now.map((on, i) => {
      const u = r();
      return on && u >= PONDS[i]!.risk;
    });
    now = survive.map((on, i) => {
      // für jede Verbindung eine eigene Zufallszahl, damit Läufe mit gleicher Nummer vergleichbar bleiben
      let got = on;
      LINKS.forEach(([a, b], k) => {
        if (a !== i && b !== i) return;
        const u = r();
        if (links.has(k) && survive[a === i ? b : a] && u < SPREAD) got = true;
      });
      return got;
    });
    out.push(now);
  }
  return out;
}
const chance = new Map<string, number>();
/** Anteil von 300 Läufen, in denen nach 40 Jahren noch Frösche da sind */
export function survival(links: ReadonlySet<number>): number {
  const key = [...links].sort().join('');
  let c = chance.get(key);
  if (c === undefined) {
    let n = 0;
    for (let s = 1; s <= 300; s++) if (ponds(links, s)[YEARS]!.some(Boolean)) n++;
    chance.set(key, (c = n / 300));
  }
  return c;
}

/* ---------- Eingeführte Arten ---------- */

/** grobe Faustregel (Williamson und Fitter 1996): je etwa ein Zehntel schafft die nächste Stufe */
export const TENS = [1000, 100, 10, 1] as const;

/* ---------- Maßnahmen in der Feldflur ---------- */

export const MEASURES = ['blueh', 'hecke', 'teich', 'baum', 'steine', 'mahd'] as const;
export type Measure = (typeof MEASURES)[number];
export const COST: Readonly<Record<Measure, number>> = { blueh: 2, hecke: 3, teich: 3, baum: 2, steine: 1, mahd: 1 };
export const BUDGET = 6;
/** Was eine Art mindestens braucht (Auswahl, vereinfacht) */
export const NEEDS: Readonly<Record<string, readonly Measure[]>> = {
  feldmaus: [],
  reh: [],
  honigbiene: ['blueh'],
  feldhase: ['blueh'],
  schmetterling: ['blueh', 'hecke'],
  amsel: ['hecke'],
  spinne: ['hecke'],
  grasfrosch: ['teich'],
  storch: ['teich'],
  blaumeise: ['baum'],
  waldkauz: ['baum'],
  fledermaus: ['baum', 'blueh'],
  zauneidechse: ['steine'],
  heuschrecke: ['mahd'],
  klee: ['mahd'],
};
export const cost = (m: ReadonlySet<Measure>): number => [...m].reduce((s, k) => s + COST[k], 0);
export const residents = (m: ReadonlySet<Measure>): string[] => Object.keys(NEEDS).filter((sp) => NEEDS[sp]!.every((k) => m.has(k)));
/** größte Artenzahl, die mit höchstens `budget` Punkten möglich ist */
export function best(budget: number): { n: number; sets: Measure[][] } {
  let n = 0;
  let sets: Measure[][] = [];
  for (let b = 0; b < 1 << MEASURES.length; b++) {
    const s = new Set(MEASURES.filter((_, i) => b & (1 << i)));
    if (cost(s) > budget) continue;
    const k = residents(s).length;
    if (k > n) [n, sets] = [k, []];
    if (k === n) sets.push([...s]);
  }
  return { n, sets };
}
