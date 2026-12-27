/** Rechenlogik „Gesetz der großen Zahlen“ (ohne Zeichnen). */
import { joinThousands, seededRandom } from '../../../sim-core';
export type ExperimentId = 'coin' | 'die' | 'tack';

/** Wahrscheinlichkeiten der Ergebnisse eines Experiments. */
export function probabilities(experiment: ExperimentId, pTack: number): number[] {
  switch (experiment) {
    case 'coin':
      return [0.5, 0.5];
    case 'die':
      return [1, 1, 1, 1, 1, 1].map((x) => x / 6);
    case 'tack':
      return [pTack, 1 - pTack];
  }
}

/** Ein Ergebnis gemäß den Wahrscheinlichkeiten ziehen (Index). */
export function drawOutcome(probs: readonly number[], random: () => number): number {
  let u = random();
  for (let i = 0; i < probs.length; i++) {
    u -= probs[i]!;
    if (u < 0) return i;
  }
  return probs.length - 1;
}

/** Ungefähr 95 % der relativen Häufigkeiten liegen nach n Versuchen in p ± 1,96·√(p(1−p)/n). */
export function funnelHalfWidth(p: number, n: number): number {
  return n > 0 ? 1.96 * Math.sqrt((p * (1 - p)) / n) : 1;
}

/** Eine Versuchsreihe mit Trefferwahrscheinlichkeit p: Treffer k und Verlauf der relativen Häufigkeit. */
export function simulateRun(p: number, n: number, random: () => number): { k: number; history: number[] } {
  let k = 0;
  const history: number[] = [];
  for (let i = 1; i <= n; i++) {
    if (random() < p) k++;
    history.push(k / i);
  }
  return { k, history };
}

/** Wie viele relative Häufigkeiten liegen im 95-%-Trichter um p? */
export function insideFunnel(values: readonly number[], p: number, n: number): number {
  const w = funnelHalfWidth(p, n);
  return values.filter((h) => Math.abs(h - p) <= w).length;
}

// ───────────────────────── Üben ─────────────────────────

export interface LawTask {
  /** erwartete absolute Häufigkeit n · p oder Wahrscheinlichkeit aus einer Versuchsreihe schätzen */
  kind: 'expected' | 'estimate';
  exp: ExperimentId;
  /** beobachtete Augenzahl (nur Würfel) */
  face: number;
  n: number;
  p: number;
  /** beobachtete Treffer (nur „estimate“) */
  k: number;
  answer: number;
  /** Verlauf der relativen Häufigkeit (nur „estimate“) */
  history?: number[];
}

const N_EXPECTED = [60, 120, 300, 600, 1200, 3000] as const;
const N_ESTIMATE = [200, 500, 1000, 2000] as const;
const P_TACK = [0.55, 0.6, 0.65, 0.7, 0.75] as const;

/**
 * Reproduzierbare Aufgabe Nr. q: ungerade Nummern fragen die erwartete Anzahl
 * (Münze oder Würfel), gerade die Schätzung der Wahrscheinlichkeit beim
 * Reißnagel aus einer simulierten Versuchsreihe.
 */
export function lawTask(q: number, rand: () => number): LawTask {
  if (q % 2 === 1) {
    const exp: ExperimentId = rand() < 0.5 ? 'coin' : 'die';
    const n = N_EXPECTED[Math.floor(rand() * N_EXPECTED.length)]!;
    const face = 1 + Math.floor(rand() * 6);
    const p = exp === 'coin' ? 0.5 : 1 / 6;
    return { kind: 'expected', exp, face, n, p, k: 0, answer: n * p };
  }
  const n = N_ESTIMATE[Math.floor(rand() * N_ESTIMATE.length)]!;
  const p = P_TACK[Math.floor(rand() * P_TACK.length)]!;
  const run = simulateRun(p, n, rand);
  return { kind: 'estimate', exp: 'tack', face: 1, n, p, k: run.k, answer: run.k / n, history: run.history };
}

/** Erste Zahl in der Eingabe; mit „%“ oder größer als 1 als Prozent gelesen (bei „estimate“). */
export function parseLawAnswer(task: LawTask, text: string): number | null {
  const m = text.replace(/\s/g, '').match(/\d+(?:[.,]\d+)?/);
  if (!m) return null;
  const v = Number(m[0].replace(',', '.'));
  if (task.kind === 'estimate' && (text.includes('%') || v > 1)) return v / 100;
  return v;
}

/** Erwartung: genau (± 0,5); Schätzung: höchstens 0,005 neben k/n. */
export function checkLaw(task: LawTask, text: string): { ok: boolean; got: number | null } {
  const got = parseLawAnswer(task, joinThousands(text, task.answer));
  if (got === null) return { ok: false, got };
  const tol = task.kind === 'expected' ? 0.5 : 0.0051;
  return { ok: Math.abs(got - task.answer) <= tol, got };
}

// ───────────────────────── Münzreihen ─────────────────────────

/** Reproduzierbarer Zufall zur Reihe Nr. `nr` eines Zwecks `salt` (die ersten Werte verworfen). */
export function seriesRandom(nr: number, salt: number): () => number {
  const r = seededRandom((Math.round(nr) * 7919 + salt * 104729) >>> 0);
  r();
  r();
  return r;
}

/** Münzreihe: 1 = Kopf, 0 = Zahl. */
export function coinSeries(n: number, random: () => number): Uint8Array {
  const out = new Uint8Array(Math.max(0, n));
  for (let i = 0; i < out.length; i++) out[i] = random() < 0.5 ? 1 : 0;
  return out;
}

/** Laufende Anzahl „Kopf“: Eintrag i gilt nach i + 1 Würfen. */
export function cumulativeHeads(series: Uint8Array): Int32Array {
  const out = new Int32Array(series.length);
  let k = 0;
  for (let i = 0; i < series.length; i++) {
    k += series[i]!;
    out[i] = k;
  }
  return out;
}

/** Abstände nach n Würfen: Anzahl |k − n/2| und relative Häufigkeit |k/n − 0,5|. */
export function gaps(k: number, n: number): { abs: number; rel: number } {
  const abs = Math.abs(k - n / 2);
  return { abs, rel: n > 0 ? abs / n : 0 };
}

export interface StreakStats {
  /** Stellen (ab 0), vor denen `len` Mal „Kopf“ in Folge lag */
  positions: number[];
  heads: number;
  tails: number;
}

/** Alle Würfe direkt nach `len`-mal „Kopf“ auszählen (überlappende Serien zählen mit), bis Wurf `upto`. */
export function afterStreak(series: Uint8Array, len: number, upto = series.length): StreakStats {
  const positions: number[] = [];
  let heads = 0;
  let run = 0;
  for (let i = 0; i < Math.min(upto, series.length); i++) {
    if (run >= len) {
      positions.push(i);
      if (series[i] === 1) heads++;
    }
    run = series[i] === 1 ? run + 1 : 0;
  }
  return { positions, heads, tails: positions.length - heads };
}

export interface RunStats {
  /** Länge der längsten Serie gleicher Ergebnisse und ihr Beginn */
  longest: number;
  start: number;
  /** Zahl der Wechsel zwischen Kopf und Zahl */
  changes: number;
}

export function runStats(series: ArrayLike<number>): RunStats {
  let longest = 0;
  let start = 0;
  let changes = 0;
  let from = 0;
  for (let i = 0; i < series.length; i++) {
    if (i > 0 && series[i] !== series[i - 1]) {
      changes++;
      from = i;
    }
    if (i - from + 1 > longest) {
      longest = i - from + 1;
      start = from;
    }
  }
  return { longest, start, changes };
}

/**
 * Modell einer „ausgedachten“ Folge, wie Menschen sie oft schreiben: Sie wechselt
 * mit 65 % (statt 50 %) und lässt nie mehr als drei Gleiche hintereinander zu.
 */
export function madeUpSeries(n: number, random: () => number): Uint8Array {
  const out = new Uint8Array(n);
  let run = 0;
  for (let i = 0; i < n; i++) {
    if (i === 0) out[i] = random() < 0.5 ? 1 : 0;
    else {
      const change = run >= 3 || random() < 0.65;
      out[i] = change ? 1 - out[i - 1]! : out[i - 1]!;
    }
    run = i > 0 && out[i] === out[i - 1] ? run + 1 : 1;
  }
  return out;
}

export const PAIR_LENGTH = 50;

export interface Pair {
  a: Uint8Array;
  b: Uint8Array;
  /** Welche Folge ist echt geworfen? */
  real: 'a' | 'b';
}

export function fakePair(nr: number): Pair {
  const r = seriesRandom(nr, 3);
  const real: 'a' | 'b' = r() < 0.5 ? 'a' : 'b';
  const thrown = coinSeries(PAIR_LENGTH, r);
  const made = madeUpSeries(PAIR_LENGTH, r);
  return real === 'a' ? { a: thrown, b: made, real } : { a: made, b: thrown, real };
}

/** Exakt: Wahrscheinlichkeit für eine Serie (Kopf oder Zahl) der Länge ≥ r in n fairen Münzwürfen. */
export function probRunAtLeast(n: number, r: number): number {
  if (r <= 1) return n > 0 ? 1 : 0;
  if (n < r) return 0;
  // state[l − 1]: noch keine Serie der Länge r, aktuelle Serie hat die Länge l < r
  let state = Array.from({ length: r - 1 }, () => 0);
  state[0] = 1;
  for (let i = 1; i < n; i++) {
    const next = Array.from({ length: r - 1 }, () => 0);
    for (let l = 0; l < state.length; l++) {
      next[0]! += state[l]! / 2;
      if (l + 1 < state.length) next[l + 1]! += state[l]! / 2;
    }
    state = next;
  }
  return 1 - state.reduce((a, b) => a + b, 0);
}

// ───────────────────────── Fair oder gezinkt? ─────────────────────────

export type Strength = 'l' | 'm' | 's';
/** Wahrscheinlichkeit der Sechs beim gezinkten Würfel; die Eins (gegenüber) wird entsprechend seltener. */
export const LOADED_SIX: Record<Strength, number> = { l: 0.21, m: 0.24, s: 0.28 };

export function loadedProbs(strength: Strength): number[] {
  const six = LOADED_SIX[strength];
  return [1 / 3 - six, 1 / 6, 1 / 6, 1 / 6, 1 / 6, six];
}

export interface SecretDie {
  loaded: boolean;
  /** Augenzahlen 0–5 */
  throws: Uint8Array;
}

/** Würfel Nr. `nr`: ob er gezinkt ist, hängt nur von der Nummer ab; 3000 Würfe, die kürzeren Reihen sind ihr Anfang. */
export function secretDie(nr: number, strength: Strength): SecretDie {
  const r = seriesRandom(nr, 5);
  const loaded = r() < 0.5;
  const probs = loaded ? loadedProbs(strength) : probabilities('die', 0);
  const throws = new Uint8Array(3000);
  for (let i = 0; i < throws.length; i++) throws[i] = drawOutcome(probs, r);
  return { loaded, throws };
}

export function faceCounts(throws: Uint8Array, upto: number): number[] {
  const c = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < Math.min(upto, throws.length); i++) c[throws[i]!]!++;
  return c;
}

/** P(X = k) der Binomialverteilung (über Logarithmen, für große n). */
export function binomialPmf(n: number, p: number): number[] {
  const out: number[] = [];
  let log = n * Math.log(1 - p);
  for (let k = 0; k <= n; k++) {
    out.push(Math.exp(log));
    log += Math.log((n - k) / (k + 1)) + Math.log(p / (1 - p));
  }
  return out;
}

export function probBetween(n: number, p: number, from: number, to: number): number {
  const pmf = binomialPmf(n, p);
  let s = 0;
  for (let k = Math.max(0, from); k <= Math.min(n, to); k++) s += pmf[k]!;
  return s;
}

/** Wie oft liegt die Sechs eines so gezinkten Würfels oberhalb der üblichen Schwankung eines fairen? */
export function detectChance(strength: Strength, n: number): number {
  const limit = n * (1 / 6 + funnelHalfWidth(1 / 6, n));
  return probBetween(n, LOADED_SIX[strength], Math.floor(limit) + 1, n);
}

// ───────────────────────── Augensumme ─────────────────────────

/** Anzahl der Möglichkeiten für die Summe s zweier Würfel (von 36). */
export const sumWays = (s: number): number => (s >= 2 && s <= 12 ? 6 - Math.abs(s - 7) : 0);

/** Faustregel für p = 0,5: 95 % der relativen Häufigkeiten liegen etwa in 0,5 ± 1/√n. */
export const ruleOfThumb = (n: number): number => 1 / Math.sqrt(n);
