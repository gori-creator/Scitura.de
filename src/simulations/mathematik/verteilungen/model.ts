/**
 * Rechenlogik der Simulation „Weitere Verteilungen“: Poisson (auch als
 * Näherung der Binomialverteilung), hypergeometrisch (Ziehen ohne
 * Zurücklegen), geometrisch (Warten auf den ersten Treffer) und
 * Exponentialverteilung (Wartezeit). Ohne Zeichnen.
 *
 * Große Binomialkoeffizienten werden über Logarithmen gerechnet; sonst
 * liefe schon (100 über 50) aus dem genauen Zahlenbereich.
 */
import { seededRandom } from '../../../sim-core';

/* ---------------- Fakultät und Binomialkoeffizient ---------------- */

const LN_FACT: number[] = [0];

/** ln(n!) für ganze n ≥ 0. */
export function lnFact(n: number): number {
  for (let i = LN_FACT.length; i <= n; i++) LN_FACT[i] = LN_FACT[i - 1]! + Math.log(i);
  return LN_FACT[n]!;
}

export function lnChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return lnFact(n) - lnFact(k) - lnFact(n - k);
}

/** (n über k), für kleine Werte auf die ganze Zahl gerundet. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const v = Math.exp(lnChoose(n, k));
  return v < 1e15 ? Math.round(v) : v;
}

/* ---------------- diskrete Verteilungen ---------------- */

/** Binomialverteilung B(n; p). */
export function binomialPmf(n: number, p: number, k: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lnChoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p));
}

/** Poisson-Verteilung mit Erwartungswert λ. */
export function poissonPmf(lambda: number, k: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return Math.exp(-lambda + k * Math.log(lambda) - lnFact(k));
}

/** Kleinste und größte mögliche Trefferzahl beim Ziehen ohne Zurücklegen. */
export function hyperRange(N: number, M: number, n: number): [number, number] {
  return [Math.max(0, n - (N - M)), Math.min(n, M)];
}

/** Hypergeometrisch: N Kugeln, davon M Treffer, n gezogen, genau k Treffer. */
export function hyperPmf(N: number, M: number, n: number, k: number): number {
  const [lo, hi] = hyperRange(N, M, n);
  if (k < lo || k > hi || !Number.isInteger(k)) return 0;
  return Math.exp(lnChoose(M, k) + lnChoose(N - M, n - k) - lnChoose(N, n));
}

/** Geometrisch: X = Nummer des Versuchs mit dem ersten Treffer (ab 1). */
export function geoPmf(p: number, k: number): number {
  if (k < 1 || !Number.isInteger(k)) return 0;
  if (p >= 1) return k === 1 ? 1 : 0;
  if (p <= 0) return 0;
  return Math.exp((k - 1) * Math.log1p(-p)) * p;
}

/** Andere Zählweise: Y = Anzahl der Fehlversuche vor dem ersten Treffer (ab 0). */
export const failsPmf = (p: number, k: number): number => geoPmf(p, k + 1);

/** P(X ≤ k) für X ab 1: 1 − (1−p)^k. */
export function geoCdf(p: number, k: number): number {
  if (k < 1) return 0;
  return -Math.expm1(k * Math.log1p(-Math.min(p, 1 - 1e-12)));
}

/** Gedächtnislosigkeit: P(X > m + k | X > m). Ist gleich (1−p)^k. */
export function geoMemory(p: number, m: number, k: number): number {
  const before = 1 - geoCdf(p, m);
  return (1 - geoCdf(p, m + k)) / before;
}

/** Kleinste Versuchszahl n mit P(X ≤ n) ≥ q. */
export function geoMinTrials(p: number, q: number): number {
  return Math.max(1, Math.ceil(Math.log(1 - q) / Math.log1p(-p) - 1e-9));
}

/* ---------------- Summen ---------------- */

/** P(X ≤ k). */
export function cdf(pmf: (i: number) => number, k: number): number {
  let s = 0;
  for (let i = 0; i <= k; i++) s += pmf(i);
  return Math.min(1, s);
}

/** P(X ≥ k). */
export const atLeast = (pmf: (i: number) => number, k: number): number => Math.max(0, 1 - cdf(pmf, k - 1));

/**
 * Tabelle in Prozent: Einzelwert und Summe werden jeweils für sich gerundet,
 * damit jeder Wert so dasteht, wie man ihn mit dem Taschenrechner erhält
 * (Lotto, 3 Richtige: 1,77 %). Die Spalten können deshalb in der letzten
 * Stelle voneinander abweichen; darauf weisen Text und Lernmaterial hin.
 */
export interface Row {
  k: number;
  /** P(X = k) in Prozent (gerundet) */
  p: number;
  /** P(X ≤ k) in Prozent (gerundet) */
  c: number;
}

export function roundedRows(pmf: (i: number) => number, kMax: number, digits = 2): Row[] {
  const f = 10 ** digits;
  const rows: Row[] = [];
  const pc = (x: number): number => Math.round(Math.min(1, x) * 100 * f + 1e-9) / f;
  let sum = 0;
  for (let k = 0; k <= kMax; k++) {
    const p = pmf(k);
    sum += p;
    rows.push({ k, p: pc(p), c: pc(sum) });
  }
  return rows;
}

/** Zeile k der gerundeten Tabelle (auch für k außerhalb des Bereichs). */
export function roundedAt(pmf: (i: number) => number, k: number, digits = 2): Row {
  return roundedRows(pmf, Math.max(0, k), digits)[Math.max(0, k)]!;
}

/** P(X ≥ k) passend zur gerundeten Tabelle. */
export function roundedAtLeast(pmf: (i: number) => number, k: number, digits = 2): number {
  if (k <= 0) return 100;
  const f = 10 ** digits;
  return (100 * f - Math.round(roundedAt(pmf, k - 1, digits).c * f)) / f;
}

/* ---------------- Kenngrößen ---------------- */

export type Kind = 'binomial' | 'poisson' | 'hyper' | 'geometric' | 'exponential';

export interface Moments {
  mean: number;
  variance: number;
  sd: number;
}

const moments = (mean: number, variance: number): Moments => ({ mean, variance, sd: Math.sqrt(variance) });

export const binomialMoments = (n: number, p: number): Moments => moments(n * p, n * p * (1 - p));
export const poissonMoments = (l: number): Moments => moments(l, l);
export function hyperMoments(N: number, M: number, n: number): Moments {
  const p = M / N;
  const corr = N > 1 ? (N - n) / (N - 1) : 0;
  return moments(n * p, n * p * (1 - p) * corr);
}
export const geoMoments = (p: number): Moments => moments(1 / p, (1 - p) / (p * p));
export const expMoments = (l: number): Moments => moments(1 / l, 1 / (l * l));

/* ---------------- Exponentialverteilung ---------------- */

/** Dichte λ·e^(−λt). Keine Wahrscheinlichkeit: Sie darf größer als 1 sein. */
export const expDensity = (l: number, t: number): number => (t < 0 ? 0 : l * Math.exp(-l * t));
/** P(T ≤ t). */
export const expCdf = (l: number, t: number): number => (t <= 0 ? 0 : -Math.expm1(-l * t));
/** P(T > t). */
export const expTail = (l: number, t: number): number => (t <= 0 ? 1 : Math.exp(-l * t));
/** P(a ≤ T ≤ b). */
export const expInterval = (l: number, a: number, b: number): number => Math.max(0, expCdf(l, b) - expCdf(l, a));
/** Zeit, bis zu der das Ereignis mit Wahrscheinlichkeit q eingetreten ist. */
export const expQuantile = (l: number, q: number): number => -Math.log1p(-q) / l;
export const expMedian = (l: number): number => Math.LN2 / l;
/** P(T > s + t | T > s). Ist gleich P(T > t). */
export const expMemory = (l: number, s: number, t: number): number => expTail(l, s + t) / expTail(l, s);

/* ---------------- Poisson als Grenzfall ---------------- */

export interface Approx {
  /** p = λ/n */
  p: number;
  /** größter Betrag von B(n; p)(k) − Poisson(k) */
  maxDiff: number;
  /** k, bei dem der größte Unterschied auftritt */
  atK: number;
  /** Summe aller Beträge |B − P| */
  sumDiff: number;
  /** Schranke von Le Cam: Summe ≤ 2·n·p² */
  bound: number;
}

export function approxError(lambda: number, n: number): Approx {
  const p = lambda / n;
  let maxDiff = 0;
  let atK = 0;
  let sumDiff = 0;
  const kMax = Math.min(n, Math.ceil(lambda + 12 * Math.sqrt(lambda) + 12));
  for (let k = 0; k <= kMax; k++) {
    const d = Math.abs(binomialPmf(n, p, k) - poissonPmf(lambda, k));
    sumDiff += d;
    if (d > maxDiff) {
      maxDiff = d;
      atK = k;
    }
  }
  // Rest der Poisson-Verteilung jenseits von n (dort ist B = 0)
  let tail = 1;
  for (let k = 0; k <= kMax; k++) tail -= poissonPmf(lambda, k);
  sumDiff += Math.max(0, tail);
  return { p, maxDiff, atK, sumDiff, bound: 2 * n * p * p };
}

/** Faustregel (keine Grenze mit Beweis): n ≥ 50 und p ≤ 0,05. */
export const poissonRuleOk = (n: number, p: number): boolean => n >= 50 && p <= 0.05 + 1e-12;
/** Faustregel für „hypergeometrisch ≈ binomial“: Stichprobe höchstens 5 % der Urne. */
export const hyperRuleOk = (N: number, n: number): boolean => n <= 0.05 * N + 1e-12;

/* ---------------- Simulation mit festem Startwert ---------------- */

export interface PoissonRun {
  /** Ereigniszahl je Abschnitt */
  counts: number[];
  /** Lage der Ereignisse (0 … 1) der ersten `keep` Abschnitte */
  events: number[][];
}

/**
 * Poisson-Strom: Die Abstände zwischen Ereignissen sind exponentialverteilt.
 * Jeder Abschnitt hat die Länge 1 und im Mittel λ Ereignisse. Die ersten m
 * Abschnitte sind für jedes m dieselben (fester Startwert).
 */
export function simulatePoisson(lambda: number, m: number, seed: number, keep = 6): PoissonRun {
  const rnd = seededRandom(seed * 7919 + 17);
  const counts: number[] = [];
  const events: number[][] = [];
  let next = -Math.log(1 - rnd()) / lambda;
  for (let i = 0; i < m; i++) {
    let c = 0;
    const list: number[] = [];
    while (next < i + 1) {
      c++;
      if (i < keep) list.push(next - i);
      next += -Math.log(1 - rnd()) / lambda;
    }
    counts.push(c);
    if (i < keep) events.push(list);
  }
  return { counts, events };
}

/** Häufigkeit je Trefferzahl 0 … kMax; größere Werte landen in `over`. */
export function histogram(values: readonly number[], kMax: number): { freq: number[]; over: number } {
  const freq = Array.from({ length: kMax + 1 }, () => 0);
  let over = 0;
  for (const v of values) {
    if (v <= kMax) freq[v] = freq[v]! + 1;
    else over++;
  }
  return { freq, over };
}

export const mean = (values: readonly number[]): number => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);

/** Ziehen ohne Zurücklegen: Kugeln 0 … M−1 sind Treffer. */
export function drawUrn(N: number, n: number, seed: number): number[] {
  const rnd = seededRandom(seed * 6151 + 3);
  const balls = Array.from({ length: N }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rnd() * (N - i));
    const t = balls[i]!;
    balls[i] = balls[j]!;
    balls[j] = t;
  }
  return balls.slice(0, n);
}

/** Versuche bis zum ersten Treffer (höchstens `cap`). */
export function trialsUntilHit(p: number, seed: number, cap = 200): boolean[] {
  const rnd = seededRandom(seed * 4421 + 5);
  const out: boolean[] = [];
  for (let i = 0; i < cap; i++) {
    const hit = rnd() < p;
    out.push(hit);
    if (hit) break;
  }
  return out;
}

/** `count` Lebensdauern einer Exponentialverteilung. */
export function lifetimes(rate: number, count: number, seed: number): number[] {
  const rnd = seededRandom(seed * 3571 + 11);
  return Array.from({ length: count }, () => -Math.log(1 - rnd()) / rate);
}

export const survivors = (times: readonly number[], t: number): number => times.filter((x) => x > t).length;

/* ---------------- gemeinsame Stufen ---------------- */

/** Anzahl beobachteter Abschnitte je Stufe (Ansicht „Zählen“). */
export const INTERVALS = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500] as const;
/** n je Stufe (Ansicht „Grenzfall“). */
export const N_STEPS = [10, 20, 50, 100, 200, 500, 1000] as const;

/** Sinnvolle obere Grenze der Trefferzahl im Diagramm. */
export function poissonKMax(lambda: number): number {
  return Math.min(30, Math.max(8, Math.ceil(lambda + 3.2 * Math.sqrt(lambda) + 1)));
}
