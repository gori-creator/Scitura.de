/**
 * Rechenlogik der Simulation „Wechselstrom und Zeigerdiagramm“: Generator, Scheitel- und
 * Effektivwert, Bauteile, Reihen- und Parallelschaltung, Leistung, Transformator, Leitung.
 *
 * Alle Größen in SI-Einheiten (V, A, Ω, H, F, Hz, W). Spannungen und Ströme sind
 * Effektivwerte, wenn nicht anders benannt. Phasenwinkel in Radiant, φ = φ_u − φ_i
 * (positiv: der Strom eilt der Spannung nach, induktiv).
 *
 * Quellen der Konstanten: Elementarladung e = 1,602176634·10⁻¹⁹ C (SI seit 2019);
 * freie Elektronen in Kupfer n ≈ 8,47·10²⁸ je m³ (Tipler, Physik, Kapitel Stromstärke).
 */

export const ELEMENTARY_CHARGE = 1.602176634e-19;
export const COPPER_ELECTRONS = 8.47e28;
/** Netzfrequenz und -spannung in Europa. */
export const GRID_FREQUENCY = 50;
export const GRID_VOLTAGE = 230;

export const rad = (deg: number): number => (deg * Math.PI) / 180;
export const deg = (r: number): number => (r * 180) / Math.PI;
export const omega = (f: number): number => 2 * Math.PI * f;
export const period = (f: number): number => 1 / f;

/* ---------------- Generator ---------------- */

/** Scheitelwert Û = N·B·A·ω der rotierenden Leiterschleife (B in T, A in m²). */
export const generatorPeak = (n: number, b: number, a: number, f: number): number => n * b * a * omega(f);

/** Magnetischer Fluss Φ = B·A·cos ωt durch eine Windung. */
export const flux = (b: number, a: number, theta: number): number => b * a * Math.cos(theta);

/** Induzierte Spannung U = −N·dΦ/dt = Û·sin ωt. */
export const generatorVoltage = (n: number, b: number, a: number, f: number, theta: number): number => generatorPeak(n, b, a, f) * Math.sin(theta);

/* ---------------- Kurvenformen ---------------- */

export type Shape = 'sin' | 'rect' | 'tri';
export const SHAPES: readonly Shape[] = ['sin', 'rect', 'tri'];

/** Momentanwert bei Phase θ = ωt, Scheitelwert 1. */
export function shapeValue(shape: Shape, theta: number): number {
  const x = ((theta % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (shape === 'sin') return Math.sin(x);
  if (shape === 'rect') return x === 0 || x === Math.PI ? 0 : x < Math.PI ? 1 : -1;
  const q = x / (Math.PI / 2);
  if (q <= 1) return q;
  if (q <= 3) return 2 - q;
  return q - 4;
}

/** Verhältnis Effektivwert/Scheitelwert: Sinus 1/√2, Rechteck 1, Dreieck 1/√3. */
export const rmsFactor = (shape: Shape): number => (shape === 'sin' ? Math.SQRT1_2 : shape === 'rect' ? 1 : 1 / Math.sqrt(3));

export const rmsOf = (shape: Shape, peak: number): number => peak * rmsFactor(shape);
export const peakOfSine = (rms: number): number => rms * Math.SQRT2;

/** Mittlere Leistung an einem Widerstand: P = U_eff²/R. */
export const resistorPower = (shape: Shape, peak: number, r: number): number => rmsOf(shape, peak) ** 2 / r;

/* ---------------- Bauteile ---------------- */

export type Part = 'R' | 'C' | 'L';

export const inductiveReactance = (l: number, f: number): number => omega(f) * l;
export const capacitiveReactance = (c: number, f: number): number => 1 / (omega(f) * c);

export interface PartResult {
  /** Betrag des Widerstands (Ω). */
  x: number;
  current: number;
  /** φ in rad: 0, +π/2 (Spule), −π/2 (Kondensator). */
  phi: number;
}

export function partResult(part: Part, u: number, f: number, r: number, l: number, c: number): PartResult {
  const x = part === 'R' ? r : part === 'L' ? inductiveReactance(l, f) : capacitiveReactance(c, f);
  const phi = part === 'R' ? 0 : part === 'L' ? Math.PI / 2 : -Math.PI / 2;
  return { x, current: u / x, phi };
}

/* ---------------- Reihen- und Parallelschaltung ---------------- */

export interface Series {
  xl: number;
  xc: number;
  z: number;
  phi: number;
  current: number;
  ur: number;
  ul: number;
  uc: number;
}

export function series(u: number, f: number, r: number, l: number, c: number): Series {
  const xl = inductiveReactance(l, f);
  const xc = capacitiveReactance(c, f);
  const z = Math.hypot(r, xl - xc);
  const current = u / z;
  return { xl, xc, z, phi: Math.atan2(xl - xc, r), current, ur: current * r, ul: current * xl, uc: current * xc };
}

export interface Parallel {
  ir: number;
  il: number;
  ic: number;
  current: number;
  /** Gesamtwiderstand U/I. */
  z: number;
  phi: number;
}

export function parallel(u: number, f: number, r: number, l: number, c: number): Parallel {
  const ir = u / r;
  const il = u / inductiveReactance(l, f);
  const ic = u / capacitiveReactance(c, f);
  const current = Math.hypot(ir, il - ic);
  // Bezug ist die Spannung: Spulenstrom eilt nach (φ > 0), Kondensatorstrom eilt vor
  return { ir, il, ic, current, z: u / current, phi: Math.atan2(il - ic, ir) };
}

/** Resonanzfrequenz f₀ = 1/(2π√(LC)); gilt für Reihen- und ideale Parallelschaltung. */
export const resonanceFrequency = (l: number, c: number): number => 1 / (omega(1) * Math.sqrt(l * c));

/** Gesamtstrom in Abhängigkeit von der Frequenz (Resonanzkurve). */
export const currentAt = (kind: 'serie' | 'parallel', u: number, f: number, r: number, l: number, c: number): number =>
  kind === 'serie' ? series(u, f, r, l, c).current : parallel(u, f, r, l, c).current;

/** Frequenzbereich der Resonanzkurve: immer f₀ und die eingestellte Frequenz im Bild. */
export function curveRange(f0: number, f: number): number {
  const top = Math.max(2 * f0, f * 1.15, 100);
  const step = top > 1000 ? 500 : top > 400 ? 100 : 50;
  return Math.ceil(top / step) * step;
}

/* ---------------- Leistung ---------------- */

export interface Power {
  p: number;
  q: number;
  s: number;
}

/** Leistungen aus Effektivwerten: P = U·I·cos φ, Q = U·I·sin φ, S = U·I. */
export const powers = (u: number, i: number, phi: number): Power => ({ p: u * i * Math.cos(phi), q: u * i * Math.sin(phi), s: u * i });

export interface Compensation extends Power {
  /** Werte des Geräts ohne Kondensator. */
  s0: number;
  q0: number;
  /** Blindleistung des Kondensators (positiv angegeben). */
  qc: number;
  current: number;
  current0: number;
  cos: number;
  phi: number;
  /** Kapazität, die die Blindleistung genau ausgleicht. */
  cFull: number;
}

/**
 * Motor o. Ä. mit Wirkleistung `p` und Leistungsfaktor `cos` (induktiv) und
 * parallel geschaltetem Kondensator `ck`. Der Kondensator ändert P nicht.
 */
export function compensate(u: number, f: number, p: number, cos: number, ck: number): Compensation {
  const q0 = p * Math.tan(Math.acos(cos));
  const qc = u * u * omega(f) * ck;
  const q = q0 - qc;
  const s = Math.hypot(p, q);
  return { p, q, s, q0, s0: p / cos, qc, current: s / u, current0: p / cos / u, cos: s > 0 ? p / s : 1, phi: Math.atan2(q, p), cFull: q0 / (u * u * omega(f)) };
}

/** Momentanwerte bei Phase θ: u = Û sin θ, i = Î sin(θ − φ). */
export function instant(uRms: number, iRms: number, phi: number, theta: number): { u: number; i: number; p: number } {
  const u = Math.SQRT2 * uRms * Math.sin(theta);
  const i = Math.SQRT2 * iRms * Math.sin(theta - phi);
  return { u, i, p: u * i };
}

/* ---------------- Transformator und Leitung ---------------- */

export interface Transformer {
  u2: number;
  i1: number;
  i2: number;
  p: number;
}

/** Idealer Transformator; `r` = Lastwiderstand, `null` = Leerlauf. */
export function transformer(n1: number, n2: number, u1: number, r: number | null): Transformer {
  const u2 = (u1 * n2) / n1;
  const i2 = r === null ? 0 : u2 / r;
  const i1 = (i2 * n2) / n1;
  return { u2, i1, i2, p: u2 * i2 };
}

/** Übertragungsspannungen im Vergleich (Volt). */
export const LINE_VOLTAGES = [400, 20_000, 110_000, 220_000, 380_000] as const;

export interface Line {
  current: number;
  /** Verlustleistung in der Leitung. */
  loss: number;
  /** Anteil an der übertragenen Leistung (kann über 1 liegen: unmöglich). */
  share: number;
  possible: boolean;
}

/**
 * Stark vereinfacht: ein Gesamtwiderstand `r`, I = P/U, ohne Drehstrom und Blindleistung.
 */
export function line(p: number, u: number, r: number): Line {
  const current = p / u;
  const loss = current * current * r;
  return { current, loss, share: loss / p, possible: loss < p };
}

/* ---------------- Elektronen ---------------- */

export interface Drift {
  /** Scheitelwert der Driftgeschwindigkeit (m/s). */
  speed: number;
  /** Ausschlag der Pendelbewegung in eine Richtung (m). */
  amplitude: number;
}

/** Wechselstrom `i` (effektiv) im Kupferdraht mit Querschnitt `area` (m²). */
export function drift(i: number, area: number, f: number): Drift {
  const speed = (Math.SQRT2 * i) / (COPPER_ELECTRONS * ELEMENTARY_CHARGE * area);
  return { speed, amplitude: speed / omega(f) };
}

/** Driftgeschwindigkeit bei Gleichstrom (m/s). */
export const dcDrift = (i: number, area: number): number => i / (COPPER_ELECTRONS * ELEMENTARY_CHARGE * area);
