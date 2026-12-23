/**
 * Rechenlogik des Mach-Zehnder-Interferometers (ohne Zeichnen).
 *
 * Konvention für alle Ansichten: verlustfreier, symmetrischer 50:50-Strahlteiler
 * B = (1/√2)·[[1, i],[i, 1]]. Die Reflexion bekommt gegenüber der Transmission den Faktor i
 * (eine Viertelwelle). Der Phasensprung ist nötig, damit nirgends Energie verloren geht oder
 * entsteht. Die beiden Umlenkspiegel wirken auf beide Wege gleich und entfallen.
 * Grundzustand: Licht kommt im unteren Weg an; nach dem ersten Strahlteiler läuft der
 * durchgelassene Teil unten (Weg „unten“), der reflektierte oben (Weg „oben“).
 * Δφ ist die zusätzliche Phase des oberen Wegs. D1 liegt rechts, D2 oben am zweiten Strahlteiler.
 */
import { seededRandom } from '../../../sim-core';

/* ---------------- Komplexe Zahlen ---------------- */

export interface C {
  re: number;
  im: number;
}

export const c = (re: number, im = 0): C => ({ re, im });
export const add = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
export const mul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const scale = (a: C, k: number): C => c(a.re * k, a.im * k);
/** e^{iφ} mit φ im Bogenmaß. */
export const expi = (phi: number): C => c(Math.cos(phi), Math.sin(phi));
export const abs2 = (a: C): number => a.re * a.re + a.im * a.im;

export type Vec = readonly [C, C];
export type Mat = readonly [Vec, Vec];

const ROOT_HALF = Math.SQRT1_2;

/** Strahlteiler-Matrix (symmetrisch, verlustfrei). */
export const BEAM_SPLITTER: Mat = [
  [c(ROOT_HALF), c(0, ROOT_HALF)],
  [c(0, ROOT_HALF), c(ROOT_HALF)],
];
export const phaseMatrix = (phi: number): Mat => [
  [c(1), c(0)],
  [c(0), expi(phi)],
];
export const apply = (m: Mat, v: Vec): Vec => [add(mul(m[0][0], v[0]), mul(m[0][1], v[1])), add(mul(m[1][0], v[0]), mul(m[1][1], v[1]))];

/** Amplitudenschritte: Start, nach BS1, nach Phase, am Ende. Ausgang: [D2, D1]. */
export function amplitudeSteps(phi: number, secondSplitter = true): { start: Vec; split: Vec; shifted: Vec; end: Vec } {
  const start: Vec = [c(1), c(0)];
  const split = apply(BEAM_SPLITTER, start);
  const shifted = apply(phaseMatrix(phi), split);
  // ohne BS2 laufen beide Wege gerade weiter: unten nach D2 (oben), oben nach D1 (rechts)
  const end = secondSplitter ? apply(BEAM_SPLITTER, shifted) : shifted;
  return { start, split, shifted, end };
}

/** Anteile an D1 und D2 (Summe 1). */
export function outputs(phi: number, secondSplitter = true): { d1: number; d2: number } {
  const end = amplitudeSteps(phi, secondSplitter).end;
  return { d1: abs2(end[1]), d2: abs2(end[0]) };
}

/** Geschlossene Formeln I₁/I₀ = cos²(Δφ/2) und I₂/I₀ = sin²(Δφ/2). */
export const intensity1 = (phi: number): number => Math.cos(phi / 2) ** 2;
export const intensity2 = (phi: number): number => Math.sin(phi / 2) ** 2;

/* ---------------- Phase aus Weg, Glas und Wellenlänge ---------------- */

/** Brechzahl des Glasplättchens (typisches Kronglas, gerundet). */
export const GLASS_N = 1.5;

/** Zusätzlicher optischer Weg in nm: Δs + (n − 1)·d; d in µm. */
export const extraPath = (ds: number, gd: number, n = GLASS_N): number => ds + (n - 1) * gd * 1000;
/** Phase in Grad (nicht auf 0…360 reduziert). */
export const phaseDegrees = (path: number, lambda: number): number => (360 * path) / lambda;
/** Zahl der Wellenlängen im Wegunterschied. */
export const waves = (path: number, lambda: number): number => path / lambda;
export const rad = (deg: number): number => (deg * Math.PI) / 180;
/** Kleinste Glasdicke (µm), die Δs = λ/2 erzeugt und damit die Ausgänge vertauscht. */
export const swapThickness = (lambda: number, n = GLASS_N): number => lambda / 2 / (n - 1) / 1000;

/* ---------------- Gerundete Prozentzahlen ---------------- */

/**
 * Rundet Anteile auf ganze (oder `digits`) Prozentstellen so, dass die Summe genau der
 * gerundeten Gesamtsumme entspricht (Verfahren der größten Reste).
 */
export function percentParts(shares: readonly number[], digits = 1): number[] {
  const f = 10 ** digits;
  const raw = shares.map((s) => Math.max(0, s) * 100 * f);
  const target = Math.round(raw.reduce((a, b) => a + b, 0));
  const out = raw.map((v) => Math.floor(v + 1e-7));
  let rest = target - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => ({ i, r: v - out[i]! })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; rest > 0 && k < order.length; k++, rest--) out[order[k]!.i]! += 1;
  return out.map((v) => v / f);
}

/* ---------------- Zufall ---------------- */

/** Wählt aus Wahrscheinlichkeiten (Summe 1) mit der Zufallszahl u ∈ [0, 1). */
export function pickIndex(probs: readonly number[], u: number): number {
  let sum = 0;
  for (let i = 0; i < probs.length; i++) {
    sum += probs[i]!;
    if (u < sum) return i;
  }
  return probs.length - 1;
}

/** Ergebnisse einzelner Photonen: 0 = D1, 1 = D2, weitere = sonstige Ausgänge. */
export function photonOutcomes(probs: readonly number[], count: number, seed: number): Uint8Array {
  const rand = seededRandom(seed * 104729 + 17);
  const out = new Uint8Array(Math.max(0, count));
  for (let k = 0; k < out.length; k++) out[k] = pickIndex(probs, rand());
  return out;
}

export function tally(outcomes: ArrayLike<number>, kinds: number, upTo = outcomes.length): number[] {
  const out = new Array<number>(kinds).fill(0);
  const end = Math.min(upTo, outcomes.length);
  for (let k = 0; k < end; k++) out[outcomes[k]!]!++;
  return out;
}

/** Anteil an D1 nach ausgewählten Zahlen von Photonen (für das Konvergenzbild). */
export function runningShare(outcomes: ArrayLike<number>, points: readonly number[]): { n: number; share: number }[] {
  const out: { n: number; share: number }[] = [];
  let ones = 0;
  let next = 0;
  for (let k = 0; k < outcomes.length && next < points.length; k++) {
    if (outcomes[k] === 0) ones++;
    while (next < points.length && points[next] === k + 1) {
      out.push({ n: k + 1, share: ones / (k + 1) });
      next++;
    }
  }
  return out;
}

/** Etwa logarithmisch verteilte Stützstellen 1 … n. */
export function logPoints(n: number, per = 60): number[] {
  const out: number[] = [];
  for (let i = 0; i <= per; i++) {
    const v = Math.round(Math.pow(Math.max(1, n), i / per));
    if (v !== out[out.length - 1]) out.push(v);
  }
  return out;
}

/** Typische Streuung (eine Standardabweichung) des Anteils bei n Photonen. */
export const spread = (p: number, n: number): number => (n > 0 ? Math.sqrt((p * (1 - p)) / n) : 0);

/* ---------------- Antikoinzidenz und schwacher Laser ---------------- */

export interface PulseOdds {
  /** Wahrscheinlichkeit je Zeitfenster für einen Klick an D1. */
  p1: number;
  p2: number;
  both: number;
  only1: number;
  only2: number;
  none: number;
  /** α = P(beide) / (P1·P2); Einzelphotonen 0, Laserlicht 1. */
  alpha: number;
}

/** Ideale Einzelphotonenquelle: genau ein Photon je Zeitfenster. */
export function singlePhotonOdds(d1: number): PulseOdds {
  return { p1: d1, p2: 1 - d1, both: 0, only1: d1, only2: 1 - d1, none: 0, alpha: 0 };
}

/**
 * Stark abgeschwächter Laser mit im Mittel μ Photonen je Zeitfenster (Poisson). Die beiden
 * Ausgänge sind dann unabhängig: P(Klick) = 1 − e^{−μ·Anteil}.
 */
export function laserOdds(d1: number, mu: number): PulseOdds {
  const p1 = 1 - Math.exp(-mu * d1);
  const p2 = 1 - Math.exp(-mu * (1 - d1));
  const both = p1 * p2;
  return { p1, p2, both, only1: p1 - both, only2: p2 - both, none: (1 - p1) * (1 - p2), alpha: p1 > 0 && p2 > 0 ? 1 : 0 };
}

/* ---------------- Welcher Weg? ---------------- */

/** Sichtbarkeit (Kontrast) bei Drehung der Polarisation im oberen Weg um θ. */
export const visibility = (theta: number): number => Math.abs(Math.cos(rad(theta)));
/** Unterscheidbarkeit der beiden Wege: D = sin θ. */
export const distinguishability = (theta: number): number => Math.abs(Math.sin(rad(theta)));
/** Kontrast aus Maximum und Minimum einer Messreihe. */
export const contrast = (max: number, min: number): number => (max + min > 0 ? (max - min) / (max + min) : 0);

export interface MarkedResult {
  d1: number;
  d2: number;
  /** Anteil, den das Filter wegnimmt. */
  absorbed: number;
}

/**
 * Obere Welle mit Polarisation θ, untere mit 0°, Phase φ; optional ein Polarisationsfilter
 * unter dem Winkel `beta` hinter dem zweiten Strahlteiler (vor beiden Detektoren).
 */
export function marked(theta: number, phi: number, beta: number | null = null): MarkedResult {
  const t = rad(theta);
  if (beta === null) {
    const d1 = (1 + Math.cos(t) * Math.cos(phi)) / 2;
    return { d1, d2: 1 - d1, absorbed: 0 };
  }
  const a = Math.cos(rad(beta));
  const b = Math.cos(rad(beta) - t);
  const d1 = (a * a + b * b + 2 * a * b * Math.cos(phi)) / 4;
  const d2 = (a * a + b * b - 2 * a * b * Math.cos(phi)) / 4;
  return { d1, d2, absorbed: 1 - (a * a + b * b) / 2 };
}

/** Kontrast des Streifenmusters unter den Photonen, die das Filter passieren. */
export function eraserVisibility(theta: number, beta: number): number {
  const a = Math.cos(rad(beta));
  const b = Math.cos(rad(beta - theta));
  const sum = a * a + b * b;
  return sum > 1e-12 ? Math.abs((2 * a * b) / sum) : 0;
}

/** D² und V² so gerundet, dass ihre Summe in der Anzeige genau 1 ergibt. */
export function squares(theta: number, digits = 3): { v: number; d: number; v2: number; d2: number } {
  const f = 10 ** digits;
  const v = visibility(theta);
  const v2 = Math.round(v * v * f) / f;
  return { v: Math.round(v * f) / f, d: Math.round(distinguishability(theta) * f) / f, v2, d2: Math.round((1 - v2) * f) / f };
}

/* ---------------- Verzögerte Wahl ---------------- */

export interface ChoiceRun {
  /** je Photon: war BS2 eingesetzt? */
  inPlace: Uint8Array;
  /** je Photon: Detektor 0 (D1) oder 1 (D2) */
  det: Uint8Array;
}

/**
 * Jedes Photon bekommt eine eigene Wahl (Strahlteiler drin oder draußen) und dann sein
 * Ergebnis. Der Zeitpunkt der Wahl kommt in der Rechnung nicht vor: Er ändert nichts.
 */
export function choiceRun(phi: number, count: number, seed: number, mode: 'in' | 'out' | 'random'): ChoiceRun {
  const rand = seededRandom(seed * 7717 + 3);
  const inPlace = new Uint8Array(count);
  const det = new Uint8Array(count);
  for (let k = 0; k < count; k++) {
    const on = mode === 'random' ? rand() < 0.5 : mode === 'in';
    inPlace[k] = on ? 1 : 0;
    det[k] = rand() < outputs(phi, on).d1 ? 0 : 1;
  }
  return { inPlace, det };
}

/** Zählt nach Wahl und Detektor: [drin D1, drin D2, draußen D1, draußen D2]. */
export function choiceTally(run: ChoiceRun, upTo = run.det.length): [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0];
  for (let k = 0; k < Math.min(upTo, run.det.length); k++) out[(run.inPlace[k] ? 0 : 2) + run.det[k]!]!++;
  return out;
}

/* ---------------- Anwendungen ---------------- */

/** Brechzahl − 1 trockener Luft bei 20 °C und 633 nm, Normaldruck (gerundet nach Edlén/Ciddor). */
export const AIR_NM1 = 2.72e-4;
export const NORMAL_PRESSURE = 1013.25;
/** Helium-Neon-Laser. */
export const HENE = 633;

export const airIndexMinusOne = (hPa: number): number => (AIR_NM1 * hPa) / NORMAL_PRESSURE;
/** Zusätzlicher optischer Weg (nm) einer Gaszelle der Länge `cm` gegen die leere Zelle. */
export const gasPath = (hPa: number, cm: number): number => airIndexMinusOne(hPa) * cm * 1e7;
/** Zahl der durchlaufenen Streifen (Wellenlängen) beim Einlassen von 0 auf den Druck. */
export const gasFringes = (hPa: number, cm: number, lambda = HENE): number => gasPath(hPa, cm) / lambda;
/** Brechzahl − 1 aus gezählten Streifen. */
export const indexFromFringes = (fringes: number, cm: number, lambda = HENE): number => (fringes * lambda) / (cm * 1e7);

/** Beispielwert: Spannung für eine halbe Wellenlänge Phasenhub. */
export const HALF_WAVE_VOLT = 4;
export const modulatorPhase = (volt: number, half = HALF_WAVE_VOLT): number => (Math.PI * volt) / half;
/** Anteil am Ausgang D1. */
export const modulatorOutput = (volt: number, half = HALF_WAVE_VOLT): number => intensity1(modulatorPhase(volt, half));
export const BITS = [1, 0, 1, 1, 0, 0, 1, 0] as const;
export const bitVoltage = (bit: number): number => (bit ? 0 : HALF_WAVE_VOLT);

/** Messung ohne Berührung (Elitzur und Vaidman): Hindernis im oberen Weg. */
export function obstacle(present: boolean): { d1: number; d2: number; absorbed: number } {
  if (!present) return { d1: 1, d2: 0, absorbed: 0 };
  return { d1: 0.25, d2: 0.25, absorbed: 0.5 };
}

/**
 * Wiederholt man das Photon, solange nur D1 klickt (nichts gelernt), so endet es mit dieser
 * Wahrscheinlichkeit mit einem Nachweis ohne Absorption (D2).
 */
export function detectionWithoutAbsorption(): number {
  const o = obstacle(true);
  return o.d2 / (o.d2 + o.absorbed);
}
