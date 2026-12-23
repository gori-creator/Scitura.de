/**
 * k-Means (Lloyd-Verfahren) als reine Funktionen: Zuordnen, Mittelpunkte,
 * Fehlersumme, Ablauf in Schritten, mehrere Starts und Fehler gegen k.
 *
 * Feste Regeln (stehen auch im Lernmaterial):
 * - Abstand: euklidisch; verglichen wird das Quadrat des Abstands.
 * - Gleich weit entfernte Zentren: Der Punkt bleibt in seiner Gruppe, sonst
 *   gewinnt das Zentrum mit der kleineren Nummer.
 * - Leere Gruppe: Ihr Zentrum bleibt stehen.
 * - Ende: Beim Zuordnen wechselt kein Punkt die Gruppe.
 */
import { seededRandom } from '../../../sim-core';

export type Pt = readonly number[];

/** Größte Zahl an Runden; bei den kleinen Datensätzen hier wird sie nie erreicht. */
export const MAX_ROUNDS = 60;
export const MAX_K = 6;

export const dist2 = (a: Pt, b: Pt): number => a.reduce((s, x, i) => s + (x - b[i]!) ** 2, 0);

/** Nummer des nächsten Zentrums je Punkt. */
export function assign(points: readonly Pt[], centers: readonly Pt[], previous: readonly number[] | null = null): number[] {
  return points.map((p, n) => {
    const own = previous?.[n];
    let best = own ?? 0;
    let d = dist2(p, centers[best]!);
    centers.forEach((c, i) => {
      const e = dist2(p, c);
      if (e < d - 1e-12) [best, d] = [i, e];
    });
    return best;
  });
}

/** Mittelpunkte der Gruppen; eine leere Gruppe behält ihr altes Zentrum. */
export function means(points: readonly Pt[], labels: readonly number[], old: readonly Pt[]): { centers: number[][]; counts: number[] } {
  const counts = old.map(() => 0);
  const sums = old.map((c) => c.map(() => 0));
  points.forEach((p, n) => {
    const i = labels[n]!;
    counts[i] = counts[i]! + 1;
    p.forEach((x, d) => (sums[i]![d] = sums[i]![d]! + x));
  });
  const centers = old.map((c, i) => (counts[i] ? sums[i]!.map((s) => s / counts[i]!) : [...c]));
  return { centers, counts };
}

export const countsOf = (labels: readonly number[], k: number): number[] => Array.from({ length: k }, (_, i) => labels.filter((l) => l === i).length);

/** Fehlersumme: Quadrate der Abstände aller Punkte zu ihrem Zentrum. */
export function sse(points: readonly Pt[], centers: readonly Pt[], labels: readonly number[]): number {
  return points.reduce((s, p, n) => s + dist2(p, centers[labels[n]!]!), 0);
}

export type Phase = 'start' | 'assign' | 'move' | 'done';

export interface Step {
  phase: Phase;
  round: number;
  centers: number[][];
  /** Zentren vor dem Verschieben (nur bei „move“). */
  before: number[][] | null;
  labels: number[] | null;
  /** Wie viele Punkte beim Zuordnen die Gruppe gewechselt haben. */
  changed: number;
  counts: number[];
  sse: number | null;
}

/** Ganzer Ablauf von den Startzentren bis zum Ende. */
export function run(points: readonly Pt[], init: readonly Pt[]): Step[] {
  let centers = init.map((c) => [...c]);
  let labels: number[] | null = null;
  const steps: Step[] = [{ phase: 'start', round: 0, centers, before: null, labels: null, changed: 0, counts: centers.map(() => 0), sse: null }];
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const next: number[] = assign(points, centers, labels);
    const changed: number = next.filter((l, n) => l !== labels?.[n]).length;
    const counts = countsOf(next, centers.length);
    const done = changed === 0;
    steps.push({ phase: done ? 'done' : 'assign', round, centers, before: null, labels: next, changed, counts, sse: sse(points, centers, next) });
    labels = next;
    if (done) break;
    const before: number[][] = centers;
    centers = means(points, labels, centers).centers;
    steps.push({ phase: 'move', round, centers, before, labels, changed: 0, counts, sse: sse(points, centers, labels) });
  }
  return steps;
}

export const last = (steps: readonly Step[]): Step => steps[steps.length - 1]!;

/** Anzahl verschiedener Punkte: So viele Gruppen können höchstens besetzt sein. */
export const distinctPoints = (points: readonly Pt[]): Pt[] => {
  const seen = new Set<string>();
  return points.filter((p) => !seen.has(p.join('|')) && seen.add(p.join('|')));
};

/** k verschiedene Datenpunkte als Startzentren (reproduzierbar). */
export function startFromPoints(points: readonly Pt[], k: number, seed: number): number[][] {
  const rand = seededRandom(seed * 977 + k);
  const pool = distinctPoints(points).map((p) => [...p]);
  const out: number[][] = [];
  while (out.length < k && pool.length) out.push(...pool.splice(Math.floor(rand() * pool.length), 1));
  while (out.length < k) out.push([...points[0]!]);
  return out;
}

/** k beliebige Orte als Startzentren; sie müssen keine Datenpunkte sein. */
export function startAnywhere(domain: number, k: number, seed: number): number[][] {
  const rand = seededRandom(seed * 7919 + k);
  return Array.from({ length: k }, () => [Math.round(rand() * domain * 10) / 10, Math.round(rand() * domain * 10) / 10]);
}

/** Eigene Zentren aus dem Link („2,5|3 7|8“); Unsinniges wird verworfen. */
export function parseCenters(s: string, domain: number, k: number): number[][] {
  const out: number[][] = [];
  for (const part of String(s).trim().split(/\s+/)) {
    const m = /^(\d{1,3}(?:[.,]\d{1,2})?)\|(\d{1,3}(?:[.,]\d{1,2})?)$/.exec(part);
    if (!m) continue;
    const p = [Number(m[1]!.replace(',', '.')), Number(m[2]!.replace(',', '.'))];
    if (p.every((x) => x <= domain)) out.push(p);
    if (out.length >= k) break;
  }
  return out;
}
export const formatCenters = (centers: readonly Pt[]): string => centers.map((c) => c.map((x) => String(Math.round(x * 10) / 10).replace('.', ',')).join('|')).join(' ');

export interface Result {
  centers: number[][];
  labels: number[];
  sse: number;
  rounds: number;
  /** Startnummer; 0 = Start aus dem Ergebnis für k − 1. */
  seed: number;
}

export function result(points: readonly Pt[], init: readonly Pt[], seed: number): Result {
  const end = last(run(points, init));
  return { centers: end.centers, labels: end.labels!, sse: end.sse!, rounds: end.round, seed };
}

/** Start „bisheriges Ergebnis plus der Punkt, der am weitesten von seinem Zentrum liegt“. */
export function extendStart(points: readonly Pt[], r: Result): number[][] {
  let far = 0;
  points.forEach((p, n) => {
    if (dist2(p, r.centers[r.labels[n]!]!) > dist2(points[far]!, r.centers[r.labels[far]!]!)) far = n;
  });
  return [...r.centers.map((c) => [...c]), [...points[far]!]];
}

export const STARTS = 10;

/**
 * Bestes Ergebnis für jedes k von 1 bis `maxK`: zehn Starts an Datenpunkten und
 * zusätzlich einer aus dem Ergebnis für k − 1. Dadurch steigt die Fehlersumme
 * mit wachsendem k nie.
 */
export function bestSeries(points: readonly Pt[], maxK: number, starts = STARTS): Result[] {
  const out: Result[] = [];
  for (let k = 1; k <= maxK; k++) {
    let best: Result | null = null;
    const tries: [number[][], number][] = Array.from({ length: starts }, (_, i) => [startFromPoints(points, k, i + 1), i + 1]);
    if (out.length) tries.push([extendStart(points, out[out.length - 1]!), 0]);
    for (const [init, seed] of tries) {
      const r = result(points, init, seed);
      if (!best || r.sse < best.sse - 1e-9) best = r;
    }
    out.push(best!);
  }
  return out;
}

/** Gleiche Einteilung, auch wenn die Gruppennummern verschieden sind. */
export function samePartition(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((x, i) => a.every((y, j) => (x === y) === (b[i] === b[j])));
}

/** Kleinste Zahl falsch getroffener Punkte, wenn man die Gruppen bestmöglich benennt. */
export function mismatches(found: readonly number[], truth: readonly number[]): number {
  const names = [...new Set(found)];
  const targets = [...new Set(truth)];
  let best = found.length;
  const go = (i: number, used: Set<number>, map: Map<number, number>): void => {
    if (i === names.length) {
      best = Math.min(best, found.filter((f, n) => map.get(f) !== truth[n]).length);
      return;
    }
    for (const t of [...targets, -1]) {
      if (t >= 0 && used.has(t)) continue;
      map.set(names[i]!, t);
      used.add(t);
      go(i + 1, used, map);
      used.delete(t);
    }
  };
  go(0, new Set(), new Map());
  return best;
}
