/** Rechenmodelle „Wie Sucht entsteht“. Alle Zahlen sind vereinfachte Modellwerte, ohne Zeichnen. */
import { seededRandom } from '../../../sim-core';

/* ---------- Erwartung und Überraschung ---------- */
export const TRIALS = 20;
export const ALPHA = 0.2;
export const PLANS = ['immer', 'manchmal', 'nie'] as const;
export type Plan = (typeof PLANS)[number];
/** feste Folge für „manchmal“: 10 von 20 Durchgängen mit Belohnung */
const SOMETIMES = [1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0] as const;

export function reward(plan: Plan, i: number): 0 | 1 {
  return plan === 'immer' ? 1 : plan === 'nie' ? 0 : SOMETIMES[i % TRIALS]!;
}

/** Erwartung nach 0 … n Durchgängen: V steigt oder fällt um 0,2 · (Belohnung − V) */
export function expectations(plan: Plan, n: number): number[] {
  const out = [0];
  for (let i = 0; i < n; i++) out.push(out[i]! + ALPHA * (reward(plan, i) - out[i]!));
  return out;
}

export const expectation = (plan: Plan, n: number): number => expectations(plan, n)[n]!;

/* ---------- Gewöhnung ---------- */
export const REPEATS = 20;
export const PAUSE_MAX = 10;
const FLOOR = 0.15;
const DECAY = 0.75;
const RECOVER = 0.75;

/** Antwort auf den Ton, nachdem er `k`-mal ohne Pause zu hören war (1 = volle Antwort) */
export const response = (k: number): number => FLOOR + (1 - FLOOR) * DECAY ** k;

/** Antwort auf den nächsten Ton nach `n` Tönen und einer Pause: Sie erholt sich teilweise */
export const recovered = (n: number, pause: number): number => 1 - (1 - response(n)) * RECOVER ** pause;

/* ---------- Auslöser-Schleife ---------- */
export const PLACES = ['sofa', 'bus', 'tisch'] as const;
export const TIMES = ['abend', 'mittag', 'morgen'] as const;
export const MOODS = ['langeweile', 'stress', 'froh'] as const;
export const CHANGES = ['nichts', 'ausloeser', 'warten', 'handlung'] as const;
export type Change = (typeof CHANGES)[number];
/** In dieser Lage wurde die Gewohnheit gelernt (im Modell) */
export const LEARNED = { ort: 'sofa', zeit: 'abend', stimmung: 'langeweile' } as const;

export function matches(ort: string, zeit: string, stimmung: string): number {
  return Number(ort === LEARNED.ort) + Number(zeit === LEARNED.zeit) + Number(stimmung === LEARNED.stimmung);
}

/** Stärke des Verlangens (Modell, 0 bis 1): je mehr die Lage der gelernten gleicht, desto stärker */
export function craving(ort: string, zeit: string, stimmung: string, change: Change): number {
  const base = 0.1 + 0.3 * matches(ort, zeit, stimmung);
  // Auslöser wegräumen und Abwarten schwächen das Verlangen; eine andere Handlung setzt erst danach an
  return change === 'ausloeser' ? base * 0.35 : change === 'warten' ? base * 0.5 : base;
}

/* ---------- Glücksspiel ---------- */
export const ROUNDS = 1000;
export const PRIZE = 5;
export const PLAYERS = 100;

/** Gewinn oder Verlust nach jeder Runde (Einsatz 1 Punkt, Gewinn `PRIZE` Punkte, Quote `q` %) */
export function account(seed: number, q: number, rounds = ROUNDS): number[] {
  const rnd = seededRandom(seed * 7907 + 11);
  const p = q / 100 / PRIZE;
  const out = [0];
  for (let i = 0; i < rounds; i++) out.push(out[i]! - 1 + (rnd() < p ? PRIZE : 0));
  return out;
}

/** mittlerer Verlust nach `n` Runden */
export const meanLoss = (n: number, q: number): number => (n * (100 - q)) / 100;

const cache = new Map<string, number>();
/** wie viele von 100 Durchläufen nach `n` Runden im Minus stehen */
export function losers(q: number, n: number): number {
  const key = `${q}|${n}`;
  let r = cache.get(key);
  if (r === undefined) {
    r = 0;
    for (let s = 1; s <= PLAYERS; s++) if (account(1000 + s, q, n)[n]! < 0) r++;
    cache.set(key, r);
  }
  return r;
}

/* ---------- Der Weg heraus ---------- */
export const WEEKS = 12;

/** Stärke des alten Weges: wächst zu, verschwindet aber nicht ganz */
export function oldPath(week: number, relapse = false): number {
  const s = 0.12 + 0.88 * 0.84 ** week;
  return relapse ? Math.min(1, s + 0.3) : s;
}

/** Stärke des neuen Weges: Unterstützung (0 bis 3) macht ihn schneller leicht. Ein Rückfall löscht ihn nicht. */
export function newPath(week: number, help: number): number {
  return 1 - 0.93 * (1 - (0.07 + 0.05 * help)) ** week;
}
