/** Rechenmodelle „Krebs“: Zellzyklus mit Kontrolle, Gas und Bremse, Gewebestufen, Alter. Alle Zahlen sind Modellwerte. */
import { seededRandom } from '../../../sim-core';

export type Phase = 'g1' | 's' | 'g2' | 'm';
/** Richtwerte in Stunden für menschliche Zellen in Kultur (wie in `mitose`) */
export const PHASES: readonly { id: Phase; h: number }[] = [
  { id: 'g1', h: 11 },
  { id: 's', h: 8 },
  { id: 'g2', h: 4 },
  { id: 'm', h: 1 },
];
export const CYCLE = 24;
export const T_MAX = 30;
/** Stunde, in der im Modell der Schaden entsteht */
export const DAMAGE_AT = 6;
/** Kontrollpunkt am Ende von G1 */
export const CHECK_AT = 11;
/** Dauer des Anhaltens im Modell */
export const HOLD = 6;

export type Status = 'lauf' | 'halt' | 'tod' | 'geteilt';
export interface CycleState {
  /** Stelle im Ring in Stunden */
  pos: number;
  phase: Phase;
  status: Status;
  /** Schaden noch in der DNA */
  damaged: boolean;
}

export function phaseOf(pos: number): Phase {
  let end = 0;
  for (const p of PHASES) {
    end += p.h;
    if (pos < end) return p.id;
  }
  return 'm';
}

/** Zustand einer Zelle nach `t` Stunden; `severe`: Der Schaden lässt sich nicht reparieren. */
export function cycleState(t: number, damage: boolean, p53: boolean, severe: boolean): CycleState {
  let damaged = damage && t >= DAMAGE_AT;
  let pos = t;
  if (damage && p53 && t >= CHECK_AT) {
    if (t < CHECK_AT + HOLD) return { pos: CHECK_AT, phase: 'g1', status: 'halt', damaged: true };
    if (severe) return { pos: CHECK_AT, phase: 'g1', status: 'tod', damaged: true };
    damaged = false;
    pos = t - HOLD;
  }
  const divided = pos >= CYCLE;
  if (divided) pos -= CYCLE;
  return { pos, phase: phaseOf(pos), status: divided ? 'geteilt' : 'lauf', damaged };
}

/* ---------- Gas und Bremse ---------- */

export type Control = 'normal' | 'gas' | 'bremse' | 'beides';
export interface GeneState {
  /** Wachstumssignal dauerhaft an */
  gas: boolean;
  /** Bremse wirkt noch */
  brake: boolean;
  /** Teilungsrate relativ zur gesunden Zelle (Modell) */
  divide: number;
  /** Zelltod bei Schäden relativ zur gesunden Zelle (Modell) */
  die: number;
  control: Control;
}

/** `onk`: veränderte Allele des Proto-Onkogens, `sup`: ausgefallene Allele des Tumorsuppressorgens (je 0 bis 2) */
export function geneState(onk: number, sup: number): GeneState {
  const gas = onk >= 1;
  const brake = sup < 2;
  return {
    gas,
    brake,
    divide: (gas ? 2 : 1) * (brake ? 1 : 2),
    die: brake ? 1 : 0.25,
    control: gas ? (brake ? 'gas' : 'beides') : brake ? 'normal' : 'bremse',
  };
}

/* ---------- Schritte ---------- */

export const STAGE_MAX = 5;
/** Ab dieser Stufe wächst der Tumor in Nachbargewebe ein (bösartig). */
export const MALIGNANT_FROM = 3;

/* ---------- Zufall und Alter ---------- */

export const U = 0.01;
export const FIELDS = 100;
export const AGE_MAX = 90;

/** Wahrscheinlichkeit, dass ein bestimmter Schritt bis zum Alter `a` eingetreten ist */
export const stepShare = (a: number, rate: number): number => 1 - Math.exp(-U * rate * a);
/** Anteil mit allen `k` Veränderungen: (1 − e^(−u·a))^k */
export const share = (k: number, a: number, rate: number): number => stepShare(a, rate) ** k;

/** Zufallszahl je Feld und Schritt: unabhängig von Alter und Belastung, damit Felder nie „zurückgehen“ */
const DRAWS: readonly (readonly number[])[] = (() => {
  const r = seededRandom(4711);
  return Array.from({ length: FIELDS }, () => Array.from({ length: 6 }, () => r()));
})();

/** je Feld: welche der `k` Schritte bis zum Alter `a` eingetreten sind */
export function families(k: number, a: number, rate: number): boolean[][] {
  const p = stepShare(a, rate);
  return DRAWS.map((d) => d.slice(0, k).map((x) => x < p));
}

export const full = (f: readonly boolean[][]): number => f.filter((x) => x.every(Boolean)).length;

/** obere Grenze der y-Achse in Prozent */
export function ceilPercent(x: number): number {
  return [2, 5, 10, 20, 40, 60, 80, 100].find((m) => x <= m) ?? 100;
}

export const THERAPIES = ['op', 'strahlen', 'chemo', 'ziel', 'immun'] as const;
export type Therapy = (typeof THERAPIES)[number];
