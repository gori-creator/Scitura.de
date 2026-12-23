/**
 * Rechenlogik der k-nächsten Nachbarn.
 *
 * Alle Punkte liegen auf einem Raster von 0 bis 50 je Merkmal (ganze Zahlen).
 * Ein Skalierungsmaß ist nur ein Paar ganzzahliger Gewichte: So werden
 * Abstände exakt als ganze Zahlen verglichen (euklidisch als Quadrat), und
 * gleiche Abstände sind wirklich gleich.
 *
 * Zwei feste Regeln:
 * - Gleicher Abstand: Der Punkt mit der kleineren Nummer kommt zuerst.
 * - Gleichstand der Stimmen: Die Klasse des nächsten Nachbarn unter den
 *   gleichauf liegenden Klassen gewinnt.
 */
export const GRID = 50;
export const MAX_POINTS = 40;
export const CLASSES = 3;

export type Cls = 0 | 1 | 2;
export interface Point {
  x: number;
  y: number;
  c: Cls;
}
export type Metric = 'e' | 'm';
/** Skalierung: normiert, in Gramm und Zentimeter, in Kilogramm und Zentimeter. */
export type Scale = 'n' | 'g' | 'kg';

/**
 * Gewichte je Rasterschritt und Faktor zur Anzeige. Ein Schritt in x sind
 * 5 g Masse, ein Schritt in y sind 0,1 cm Durchmesser; normiert zählt ein
 * Schritt in beiden Richtungen 0,2 (Skala 0 bis 10).
 */
export const SCALES: Record<Scale, { wx: number; wy: number; unit: number }> = {
  n: { wx: 1, wy: 1, unit: 0.2 },
  g: { wx: 50, wy: 1, unit: 0.1 },
  kg: { wx: 1, wy: 20, unit: 0.005 },
};

export interface Query {
  x: number;
  y: number;
}
export interface Neighbour {
  /** Index in der Punktliste. */
  i: number;
  c: Cls;
  /** Abstand zum Vergleichen (euklidisch: Quadrat), in Gewichtseinheiten. */
  key: number;
  /** Abstand zur Anzeige. */
  d: number;
}

export function distanceKey(a: Query, b: Query, metric: Metric, scale: Scale): number {
  const { wx, wy } = SCALES[scale];
  const dx = (a.x - b.x) * wx;
  const dy = (a.y - b.y) * wy;
  return metric === 'm' ? Math.abs(dx) + Math.abs(dy) : dx * dx + dy * dy;
}
export const distance = (key: number, metric: Metric, scale: Scale): number => (metric === 'm' ? key : Math.sqrt(key)) * SCALES[scale].unit;

/** Alle Punkte nach Abstand sortiert (bei Gleichstand nach Nummer). */
export function neighbours(points: readonly Point[], q: Query, metric: Metric = 'e', scale: Scale = 'n'): Neighbour[] {
  return points
    .map((p, i) => {
      const key = distanceKey(q, p, metric, scale);
      return { i, c: p.c, key, d: distance(key, metric, scale) };
    })
    .sort((a, b) => a.key - b.key || a.i - b.i);
}

export interface Vote {
  /** Stimmen je Klasse. */
  counts: number[];
  winner: Cls;
  /** Mehrere Klassen mit gleich vielen Stimmen an der Spitze. */
  tie: boolean;
  /** Verwendetes k (höchstens die Zahl der Punkte). */
  k: number;
}
export function vote(sorted: readonly Neighbour[], k: number): Vote {
  const use = Math.max(1, Math.min(sorted.length, Math.floor(k)));
  const counts = new Array<number>(CLASSES).fill(0);
  for (let i = 0; i < use; i++) counts[sorted[i]!.c]!++;
  const top = Math.max(...counts);
  const tie = counts.filter((n) => n === top).length > 1;
  const first = sorted.slice(0, use).find((n) => counts[n.c] === top);
  return { counts, winner: first?.c ?? 0, tie, k: use };
}
export const classify = (points: readonly Point[], q: Query, k: number, metric: Metric = 'e', scale: Scale = 'n'): Cls => vote(neighbours(points, q, metric, scale), k).winner;

/** Zahl der falsch eingeordneten Punkte. */
export function mistakes(train: readonly Point[], test: readonly Point[], k: number, metric: Metric = 'e', scale: Scale = 'n'): number {
  return test.reduce((n, p) => n + (classify(train, p, k, metric, scale) === p.c ? 0 : 1), 0);
}
/** Fehlerzahl für jedes k von 1 bis zur Zahl der Trainingspunkte. */
export function errorCurve(train: readonly Point[], test: readonly Point[], metric: Metric = 'e'): number[] {
  const sorted = test.map((p) => neighbours(train, p, metric));
  return train.map((_, j) => test.reduce((n, p, i) => n + (vote(sorted[i]!, j + 1).winner === p.c ? 0 : 1), 0));
}
/** Kleinstes k mit den wenigsten Fehlern. */
export const bestK = (curve: readonly number[]): number => curve.indexOf(Math.min(...curve)) + 1;

/** Klasse in der Mitte jeder Zelle eines Rasters mit `n` × `n` Zellen (Zeile 0 unten). */
export function classGrid(points: readonly Point[], k: number, metric: Metric, n: number): Uint8Array {
  const out = new Uint8Array(n * n);
  if (!points.length) return out;
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) out[row * n + col] = classify(points, cellCentre(col, row, n), k, metric);
  return out;
}
export const cellCentre = (col: number, row: number, n: number): Query => ({ x: ((col + 0.5) * GRID) / n, y: ((row + 0.5) * GRID) / n });

/* ------------------------------------------------------------------ */
/* Punkte im Link                                                      */
/* ------------------------------------------------------------------ */

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxy';
/** Drei Zeichen je Punkt: x, y, Klasse. */
export const encodePoints = (points: readonly Point[]): string => points.map((p) => `${DIGITS[p.x]}${DIGITS[p.y]}${p.c}`).join('');
/** `null` bei leerem oder kaputtem Text. */
export function decodePoints(s: string): Point[] | null {
  if (!s || s.length % 3 || s.length > 3 * MAX_POINTS) return null;
  const out: Point[] = [];
  for (let i = 0; i < s.length; i += 3) {
    const x = DIGITS.indexOf(s[i]!);
    const y = DIGITS.indexOf(s[i + 1]!);
    const c = '012'.indexOf(s[i + 2]!);
    if (x < 0 || x > GRID || y < 0 || y > GRID || c < 0) return null;
    out.push({ x, y, c: c as Cls });
  }
  return out;
}
export const clampGrid = (v: number): number => Math.max(0, Math.min(GRID, Math.round(v) || 0));

/* ------------------------------------------------------------------ */
/* Aufwand                                                             */
/* ------------------------------------------------------------------ */

/** Zahl der Abstandsberechnungen: je neuem Objekt eine zu jedem gemerkten Beispiel. */
export const distanceCount = (examples: number, queries: number): number => examples * queries;

/* ------------------------------------------------------------------ */
/* Empfehlungen                                                        */
/* ------------------------------------------------------------------ */

/** Bewertungen von 1 bis 5; `0` heißt nicht gesehen. */
export interface Profile {
  name: string;
  stars: readonly number[];
}
/** Abstand zweier Profile: Summe der Unterschiede über die Titel, die beide bewertet haben (Manhattan). */
export function profileDistance(a: readonly number[], b: readonly number[]): number {
  return a.reduce((s, v, i) => (v && b[i] ? s + Math.abs(v - b[i]!) : s), 0);
}
export function nearestProfiles(mine: readonly number[], others: readonly Profile[]): { p: Profile; i: number; d: number }[] {
  return others.map((p, i) => ({ p, i, d: profileDistance(mine, p.stars) })).sort((a, b) => a.d - b.d || a.i - b.i);
}
export interface Tip {
  /** Index des Titels. */
  item: number;
  /** Durchschnitt der Sterne der Nachbarn (nur die, die ihn kennen). */
  mean: number;
}
/** Nicht gesehene Titel, nach dem Durchschnitt bei den k ähnlichsten Profilen sortiert. */
export function recommend(mine: readonly number[], others: readonly Profile[], k: number): Tip[] {
  const near = nearestProfiles(mine, others).slice(0, Math.max(1, Math.min(others.length, k)));
  const tips: Tip[] = [];
  mine.forEach((v, item) => {
    if (v) return;
    const seen = near.map((n) => n.p.stars[item]!).filter((s) => s > 0);
    if (seen.length) tips.push({ item, mean: seen.reduce((a, b) => a + b, 0) / seen.length });
  });
  return tips.sort((a, b) => b.mean - a.mean || a.item - b.item);
}
/** Liest eigene Sterne aus dem Link: eine Ziffer 0–5 je Titel. */
export function parseStars(s: string, n: number, fallback: readonly number[]): number[] {
  return s.length === n && /^[0-5]+$/.test(s) ? [...s].map(Number) : [...fallback];
}
