/**
 * Blutzucker: vereinfachtes Minutenmodell (reiner Lerninhalt, keine Werte für echte Behandlung).
 *
 * Glucose G in mg/dL, Insulin I und Glucagon N relativ (Ruhe = 1). Zufluss aus Mahlzeit und
 * Leber, Abfluss in das Gehirn (unabhängig vom Insulin), in Muskel und Fett (mit Insulin, bei
 * Bewegung auch ohne) und in die Leber (Speichern, wenn die Insulinwirkung über Ruhe liegt).
 * Oberhalb von etwa 180 mg/dL geht ein Teil über die Niere verloren.
 */

export type Typ = 'ohne' | 'typ1' | 'typ2';
export const TYPES: readonly Typ[] = ['ohne', 'typ1', 'typ2'];

/** Verteilungsraum der Glucose im Modell in dL */
const VOLUME = 140;
/** Aufnahme aus dem Darm: Rate je Minute (Höchstwert der Zufuhr nach 1/k Minuten) */
const K_GUT = 1 / 35;
/** Gehirn: 120 g am Tag = 83 mg je Minute */
const BRAIN = 83 / VOLUME;
const K_PERI = 0.002;
const K_PERI_INS = 0.0032;
/** Leber gibt in Ruhe so viel ab, wie Gehirn, Muskel und Fett bei 90 mg/dL verbrauchen */
const LIVER_REST = BRAIN + (K_PERI + K_PERI_INS) * 90;
const K_LIVER_STORE = 0.006;
const FIRST_PASS = 0.35;
const K_SPORT = 0.012;
const SPORT_LIVER = 1.3;
export const KIDNEY = 180;
const K_KIDNEY = 0.012;
/** Zeitkonstanten in Minuten */
const TAU_I = 8;
const TAU_X = 10;
const TAU_N = 8;

interface Kind {
  /** Insulin in Ruhe (nüchtern bei 90 mg/dL) */
  base: number;
  /** zusätzliche Freisetzung je mg/dL über 90 */
  gain: number;
  max: number;
  /** Wirkung des Insulins (1 = normal) */
  sens: number;
}
export const KIND: Record<Typ, Kind> = {
  ohne: { base: 1, gain: 0.09, max: 9, sens: 1 },
  typ1: { base: 0.05, gain: 0, max: 0.05, sens: 1 },
  typ2: { base: 2, gain: 0.02, max: 4, sens: 0.18 },
};

export interface State {
  G: number;
  /** Insulin im Blut */
  I: number;
  /** verzögerte Wirkung des Insulins */
  X: number;
  /** Glucagon im Blut */
  N: number;
}
export const rest = (): State => ({ G: 90, I: 1, X: 1, N: 1 });

export interface Drive {
  /** Zufuhr aus dem Darm in mg/dL je Minute */
  ra: number;
  sport: boolean;
  sens: number;
  /** Sollwerte, denen I und N folgen */
  insulin: number;
  glucagon: number;
}

/** eine Minute weiterrechnen */
export function step(s: State, d: Drive): void {
  const act = d.sens * s.X;
  const liver = (LIVER_REST * (0.5 + 0.5 * s.N) * 2 * (d.sport ? SPORT_LIVER : 1)) / (1 + act);
  const peri = (K_PERI + K_PERI_INS * act + (d.sport ? K_SPORT : 0)) * s.G;
  const store = K_LIVER_STORE * d.sens * Math.max(0, s.X - 1) * s.G;
  const kidney = K_KIDNEY * Math.max(0, s.G - KIDNEY);
  const meal = d.ra * (1 - FIRST_PASS * Math.min(1, act));
  s.G = Math.max(20, s.G + meal + liver - BRAIN - peri - store - kidney);
  s.I += (d.insulin - s.I) / TAU_I;
  s.X += (s.I - s.X) / TAU_X;
  s.N += (d.glucagon - s.N) / TAU_N;
}

/** Freisetzung der Bauchspeicheldrüse beim Wert G */
export function insulinSet(typ: Typ, G: number): number {
  const k = KIND[typ];
  return Math.min(k.max, Math.max(Math.min(k.base, 0.15), k.base + k.gain * (G - 90)));
}
export const glucagonSet = (G: number): number => Math.min(4, Math.max(0.3, 1 + 0.05 * (90 - G)));

/** Zufuhr aus Mahlzeiten [Beginn in min, Gramm Kohlenhydrate] zur Minute t, in mg/dL je Minute */
export function gutRate(meals: readonly (readonly [number, number])[], t: number): number {
  let sum = 0;
  for (const [start, grams] of meals) {
    const u = t - start;
    if (u > 0) sum += (grams * 1000 * K_GUT * K_GUT * u * Math.exp(-K_GUT * u)) / VOLUME;
  }
  return sum;
}

export interface Series {
  minutes: number;
  G: Float64Array;
  I: Float64Array;
  N: Float64Array;
}

export interface Scenario {
  typ: Typ;
  meals: readonly (readonly [number, number])[];
  /** Bewegung: [Beginn, Dauer] in Minuten */
  sport?: readonly [number, number] | null;
  minutes: number;
}

/** Verlauf in Minutenschritten; vorher ein Tag ohne Essen, damit die Störung eingeschwungen ist. */
export function simulate(o: Scenario): Series {
  const s = rest();
  const k = KIND[o.typ];
  s.I = s.X = k.base;
  const n = o.minutes + 1;
  const out: Series = { minutes: o.minutes, G: new Float64Array(n), I: new Float64Array(n), N: new Float64Array(n) };
  for (let t = -1440; t <= o.minutes; t++) {
    if (t >= 0) {
      out.G[t] = s.G;
      out.I[t] = s.I;
      out.N[t] = s.N;
    }
    const sp = o.sport;
    step(s, {
      ra: gutRate(o.meals, t),
      sport: !!sp && t >= sp[0] && t < sp[0] + sp[1],
      sens: k.sens,
      insulin: insulinSet(o.typ, s.G),
      glucagon: glucagonSet(s.G),
    });
  }
  return out;
}

/** Höchstwert und seine Minute */
export function peak(a: Float64Array): { value: number; at: number } {
  let at = 0;
  for (let i = 1; i < a.length; i++) if (a[i]! > a[at]!) at = i;
  return { value: a[at]!, at };
}

/* ---------- Ein Tag ---------- */

export interface Day {
  /** Uhrzeit der Mahlzeiten in Stunden, 0 = keine */
  frueh: number;
  essen: number;
  abend: number;
  /** Beginn der Bewegung in Stunden, 0 = keine */
  sport: number;
}
export const MEAL_GRAMS = { frueh: 50, essen: 70, abend: 60 } as const;
export const SPORT_MINUTES = 60;

export function dayMeals(d: Day): [number, number][] {
  return (['frueh', 'essen', 'abend'] as const).filter((k) => d[k] > 0).map((k) => [d[k] * 60, MEAL_GRAMS[k]]);
}

export const simulateDay = (d: Day): Series =>
  simulate({ typ: 'ohne', meals: dayMeals(d), sport: d.sport > 0 ? [d.sport * 60, SPORT_MINUTES] : null, minutes: 1440 });

/* ---------- Zuckergetränk ---------- */

export const DRINK_GRAMS = 75;
export const DRINK_MINUTES = 180;
export const drinkCurve = (typ: Typ): Series => simulate({ typ, meals: [[0, DRINK_GRAMS]], minutes: DRINK_MINUTES });

/** Einordnung des Werts zwei Stunden nach 75 g Glucose (nur ärztliche Untersuchung entscheidet) */
export type TwoHour = 'unauffaellig' | 'dazwischen' | 'zeichen';
export const twoHour = (G: number): TwoHour => (G >= 200 ? 'zeichen' : G < 140 ? 'unauffaellig' : 'dazwischen');

/* ---------- Du regelst ---------- */

export const GAME_MINUTES = 360;
export const GAME_LOW = 70;
export const GAME_HIGH = 140;
export const GAME_MEALS: readonly [number, number][] = [
  [30, 50],
  [210, 40],
];
export const GAME_SPORT: readonly [number, number] = [130, 60];
/** Abklingen einer Freisetzung von Hand in Minuten */
const TAU_PULSE = 30;
export const PULSE = { insulin: 2, glucagon: 1.5 } as const;

export interface Game {
  t: number;
  s: State;
  insulin: number;
  glucagon: number;
  inRange: number;
  G: number[];
  /** Zeitpunkte der Freisetzungen */
  marks: { t: number; kind: 'insulin' | 'glucagon' }[];
}

export const newGame = (): Game => ({ t: 0, s: rest(), insulin: 0, glucagon: 0, inRange: 0, G: [90], marks: [] });

export function release(g: Game, kind: 'insulin' | 'glucagon'): void {
  if (g.t >= GAME_MINUTES) return;
  g[kind] += PULSE[kind];
  g.marks.push({ t: g.t, kind });
}

export function gameStep(g: Game): void {
  if (g.t >= GAME_MINUTES) return;
  step(g.s, {
    ra: gutRate(GAME_MEALS, g.t),
    sport: g.t >= GAME_SPORT[0] && g.t < GAME_SPORT[0] + GAME_SPORT[1],
    sens: 1,
    insulin: 1 + g.insulin,
    glucagon: 1 + g.glucagon,
  });
  g.insulin *= Math.exp(-1 / TAU_PULSE);
  g.glucagon *= Math.exp(-1 / TAU_PULSE);
  g.t++;
  g.G.push(g.s.G);
  if (g.s.G >= GAME_LOW && g.s.G <= GAME_HIGH) g.inRange++;
}

/** derselbe Ablauf mit dem automatischen Regelkreis */
export const gameAuto = (): Series => simulate({ typ: 'ohne', meals: GAME_MEALS, sport: GAME_SPORT, minutes: GAME_MINUTES });

export function shareInRange(G: ArrayLike<number>): number {
  let n = 0;
  for (let i = 1; i < G.length; i++) if (G[i]! >= GAME_LOW && G[i]! <= GAME_HIGH) n++;
  return G.length > 1 ? n / (G.length - 1) : 1;
}

/* ---------- Umrechnungen und Kennzahlen ---------- */

export const mmol = (mgdl: number): number => mgdl / 18;
/** Gramm Glucose im Blut bei `litres` Liter Blut */
export const bloodGlucose = (mgdl: number, litres = 5): number => (mgdl * litres * 10) / 1000;
export const CUBE_GRAMS = 3;
export const BRAIN_GRAMS_PER_HOUR = 5;
