/**
 * Geladene Teilchen in Feldern: Beschleunigung im Längsfeld, Ablenkung im
 * Querfeld, Millikan-Versuch, Zyklotron, Hall-Effekt, Massenspektrometer,
 * Schraubenbahn, Fadenstrahlrohr und Oszilloskop.
 *
 * Konstanten: CODATA 2018 (e exakt nach der SI-Definition). Alle Rechnungen
 * sind nichtrelativistisch, sofern nicht anders gesagt.
 */
import { seededRandom } from '../../../sim-core';

export const E = 1.602176634e-19;
export const ME = 9.1093837e-31;
export const MP = 1.67262192e-27;
export const G = 9.81;
/** Lichtgeschwindigkeit im Vakuum (exakt). */
export const C = 299792458;
/** Masse des Alphateilchens (CODATA 2018). */
export const MA = 6.6446573e-27;

export type ParticleId = 'e' | 'p' | 'a';

export interface Particle {
  id: ParticleId;
  /** Ladung mit Vorzeichen in C */
  q: number;
  /** Masse in kg */
  m: number;
}

export const PARTICLES: Record<ParticleId, Particle> = {
  e: { id: 'e', q: -E, m: ME },
  p: { id: 'p', q: E, m: MP },
  a: { id: 'a', q: 2 * E, m: MA },
};

export const particleOf = (id: string): Particle => PARTICLES[id === 'p' || id === 'a' ? id : 'e'];

/* ------------------------------------------------------------------ */
/* Beschleunigung: klassisch und relativistisch                        */
/* ------------------------------------------------------------------ */

/** Relativistische Endgeschwindigkeit nach der Spannung U: γ = 1 + qU/(mc²). */
export function speedRelativistic(U: number, q = E, m = ME): number {
  const gamma = 1 + (Math.abs(q) * U) / (m * C * C);
  return C * Math.sqrt(1 - 1 / (gamma * gamma));
}

/** Um welchen Anteil ist die klassische Geschwindigkeit zu groß? */
export function classicalError(U: number, q = E, m = ME): number {
  return speedAfter(U, Math.abs(q), m) / speedRelativistic(U, q, m) - 1;
}

/** Spannung, ab der die klassische Formel um mehr als `limit` zu große Werte liefert (Bisektion). */
export function voltageForError(limit: number, q = E, m = ME): number {
  let lo = 1;
  let hi = 1e9;
  for (let i = 0; i < 80; i++) {
    const mid = Math.sqrt(lo * hi);
    if (classicalError(mid, q, m) > limit) hi = mid;
    else lo = mid;
  }
  return lo;
}

/** Geschwindigkeit nach Durchlaufen der Spannung U aus der Ruhe: ½ m v² = q U. */
export function speedAfter(U: number, q = E, m = ME): number {
  return Math.sqrt((2 * q * U) / m);
}

/**
 * Ablenkung im Plattenkondensator (Länge l, Abstand d, Spannung Ud) für ein
 * Teilchen mit v₀: y(x) = q Ud x² / (2 m d v₀²). Liefert y am Ende und den
 * Austrittswinkel.
 */
export function deflection(Ud: number, d: number, l: number, v0: number, q = E, m = ME): { yEnd: number; angle: number; k: number } {
  const k = (q * Ud) / (2 * m * d * v0 * v0);
  return { k, yEnd: k * l * l, angle: Math.atan(2 * k * l) };
}

/**
 * Ablenkung am Schirm, der `D` hinter dem Ende der Platten steht: Nach den Platten
 * fliegt das Teilchen geradeaus weiter. Vorzeichen: positiv = zur oberen Platte.
 * Die obere Platte ist bei Ud > 0 positiv.
 */
export function screenDeflection(Ud: number, d: number, l: number, D: number, U: number, q: number): { atEnd: number; atScreen: number } {
  // Elektronen (q < 0) werden zur positiven Platte gezogen; die Kanone ist für
  // positive Teilchen umgepolt, die Beschleunigung nutzt den Betrag von q.
  const s = q < 0 ? 1 : -1;
  const atEnd = (s * Ud * l * l) / (4 * d * U);
  return { atEnd, atScreen: atEnd * (1 + (2 * D) / l) };
}

/** Öltröpfchen (Radius r, Dichte ρ) schwebt bei U: q · U / d = m · g. Liefert die Ladung. */
export function millikanCharge(r: number, rho: number, U: number, d: number, g = G): number {
  const m = (4 / 3) * Math.PI * r ** 3 * rho;
  return (m * g * d) / U;
}

/** Schwebespannung für ein Tröpfchen mit n Elementarladungen. */
export function floatVoltage(r: number, rho: number, n: number, d: number, g = G): number {
  const m = (4 / 3) * Math.PI * r ** 3 * rho;
  return (m * g * d) / (n * E);
}

/** Zyklotron: Bahnradius r = m v / (q B), Umlauffrequenz f = q B / (2π m) – unabhängig von v. */
export function cyclotron(B: number, v: number, q = E, m = MP): { r: number; f: number } {
  return { r: (m * v) / (q * B), f: (q * B) / (2 * Math.PI * m) };
}

export interface Droplet {
  /** Zahl der Elementarladungen (die man im Versuch erst bestimmen will) */
  n: number;
  /** gemessene Ladung in C, mit Messfehlern */
  q: number;
}

/**
 * Messreihe mit vielen Tröpfchen (Modelldaten, reproduzierbar): jede Ladung ist
 * ein Vielfaches von e mit einem Messfehler von höchstens 4 %, aber höchstens
 * 0,2 e (sonst wären benachbarte Stufen nicht mehr zu unterscheiden).
 */
export function dropletSeries(count: number, seed = 7): Droplet[] {
  const r = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const n = 1 + Math.floor(r() * 6);
    const err = (r() - 0.5) * 2 * Math.min(0.04, 0.2 / n);
    return { n, q: n * E * (1 + err) };
  });
}

/** Zyklotron: Energie nach `turns` Umläufen (zwei Spaltdurchgänge je Umlauf). */
export function cyclotronEnergy(turns: number, Uz: number, q = E): number {
  return 2 * turns * q * Uz;
}

/** Größte Energie am Duantenrand mit Radius R: E = (qBR)² / 2m (nichtrelativistisch). */
export function cyclotronMaxEnergy(B: number, R: number, q = E, m = MP): number {
  return (q * B * R) ** 2 / (2 * m);
}

/** Faktor γ = 1 + E_kin/(mc²): um ihn sinkt die Umlauffrequenz bei schnellen Teilchen. */
export function gammaOf(Ekin: number, m = MP): number {
  return 1 + Ekin / (m * C * C);
}

/** Driftgeschwindigkeit der Ladungsträger: v = I / (n·q·b·d). */
export function driftSpeed(I: number, n: number, b: number, d: number, q = E): number {
  return I / (n * q * b * d);
}

/**
 * Vorzeichen der Hall-Spannung (oben gegen unten), Strom nach rechts, B in die
 * Ebene: Elektronen und Löcher werden beide nach oben abgelenkt, deshalb wird
 * die Oberseite bei Elektronen negativ (−1) und bei Löchern positiv (+1).
 */
export function hallSign(carrier: 'n' | 'p'): 1 | -1 {
  return carrier === 'p' ? 1 : -1;
}

/** Hall-Spannung U_H = B · I / (n · e · d) (d: Dicke des Plättchens in Feldrichtung). */
export function hallVoltage(B: number, I: number, n: number, d: number, q = E): number {
  return (B * I) / (n * q * d);
}

/* ------------------------------------------------------------------ */
/* Massenspektrometer                                                  */
/* ------------------------------------------------------------------ */

/** Atomare Masseneinheit in kg. */
export const U_MASS = 1.66053907e-27;

export type SampleId = 'kohlenstoff' | 'chlor' | 'neon' | 'uran';

export interface Sample {
  id: SampleId;
  /** Massenzahlen der Isotope und ihr natürlicher Anteil (0…1) */
  isotopes: { A: number; share: number }[];
  name: { de: string; en: string };
}

export const SAMPLES: Record<SampleId, Sample> = {
  kohlenstoff: {
    id: 'kohlenstoff',
    isotopes: [
      { A: 12, share: 0.989 },
      { A: 13, share: 0.011 },
    ],
    name: { de: 'Kohlenstoff', en: 'carbon' },
  },
  chlor: {
    id: 'chlor',
    isotopes: [
      { A: 35, share: 0.758 },
      { A: 37, share: 0.242 },
    ],
    name: { de: 'Chlor', en: 'chlorine' },
  },
  neon: {
    id: 'neon',
    isotopes: [
      { A: 20, share: 0.905 },
      { A: 21, share: 0.003 },
      { A: 22, share: 0.092 },
    ],
    name: { de: 'Neon', en: 'neon' },
  },
  uran: {
    id: 'uran',
    isotopes: [
      { A: 235, share: 0.0072 },
      { A: 238, share: 0.9928 },
    ],
    name: { de: 'Uran', en: 'uranium' },
  },
};

/**
 * Wien-Filter: Nur Teilchen mit v = E/B₁ fliegen geradeaus durch gekreuzte
 * Felder. Danach beschreiben sie im Magnetfeld B₂ einen Halbkreis mit
 * r = m·v / (q·B₂) und treffen im Abstand 2r auf den Detektor.
 */
export function wienSpeed(Efield: number, B1: number): number {
  return Efield / B1;
}

export function spectrometerRadius(A: number, v: number, B: number, charge = 1): number {
  return (A * U_MASS * v) / (charge * E * B);
}

/** Kraftrichtung im Wien-Filter: Ionen, die schneller als v₀ sind, biegt das Magnetfeld ab, langsamere das elektrische. */
export function filterFate(v: number, v0: number): 'mag' | 'pass' | 'el' {
  if (Math.abs(v - v0) <= 1e-9 * v0) return 'pass';
  return v > v0 ? 'mag' : 'el';
}

/** Abstand der Auftreffpunkte zweier einfach geladener Isotope (m). */
export function isotopeGap(A1: number, A2: number, v: number, B: number): number {
  return Math.abs(2 * (spectrometerRadius(A2, v, B) - spectrometerRadius(A1, v, B)));
}

/* ------------------------------------------------------------------ */
/* Schraubenbahn (Polarlicht)                                          */
/* ------------------------------------------------------------------ */

/**
 * Bahn eines Elektrons, das unter dem Winkel α zum Magnetfeld B fliegt:
 * Kreis mit r = m·v·sin α / (e·B), Ganghöhe h = 2π·m·v·cos α / (e·B).
 */
export function helix(v: number, alphaDeg: number, B: number, q = E, m = ME): { r: number; pitch: number; T: number } {
  const a = (alphaDeg * Math.PI) / 180;
  // cos 90° ist in Gleitkommazahlen nicht genau 0: sonst entstünde eine winzige Ganghöhe
  const along = alphaDeg === 90 ? 0 : Math.cos(a);
  const T = (2 * Math.PI * m) / (q * B);
  return { r: (m * v * Math.sin(a)) / (q * B), pitch: v * along * T, T };
}

/* ------------------------------------------------------------------ */
/* Fadenstrahlrohr: e/m bestimmen                                      */
/* ------------------------------------------------------------------ */

/** Helmholtz-Spulen: B = k · I mit k ≈ 0,78 mT/A (N = 130, R = 15 cm). */
export const HELMHOLTZ_K = (0.715 * 4e-7 * Math.PI * 130) / 0.15;

/** Bahnradius (m) von Elektronen nach der Spannung U im Feld B: r = √(2mU/e) / B. */
export function fadenRadius(U: number, B: number): number {
  return Math.sqrt((2 * ME * U) / E) / B;
}

/** Steigung der Geraden r² über U: 2·m / (e·B²). */
export function fadenSlope(B: number): number {
  return (2 * ME) / (E * B * B);
}

/** Spezifische Ladung aus Messwerten: e/m = 2U / (B² r²). */
export function specificCharge(U: number, B: number, r: number): number {
  return (2 * U) / (B * B * r * r);
}

/* ------------------------------------------------------------------ */
/* Oszilloskop                                                         */
/* ------------------------------------------------------------------ */

/**
 * Leuchtfleck auf dem Schirm (−1…1) zur Zeit t (in Perioden der x-Ablenkung):
 * x als Sägezahn (Zeitablenkung) oder Sinus, y als Sinus mit Frequenzverhältnis
 * fy : fx und Phasenverschiebung φ (Grad).
 */
export function screenSpot(t: number, saw: boolean, ratio: number, phaseDeg: number, ay: number): [number, number] {
  const x = saw ? 2 * (t - Math.floor(t)) - 1 : Math.sin(2 * Math.PI * t);
  const y = ay * Math.sin(2 * Math.PI * ratio * t + (phaseDeg * Math.PI) / 180);
  return [x, y];
}

export { checkTask, makeTask, numText, type FieldTask, type Loc, type TaskKind } from './tasks';
