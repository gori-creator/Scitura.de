/**
 * Rechenlogik zu „Kurven in Parameterdarstellung und Polarkoordinaten“:
 * Bahnen mit verschiedenen Durchläufen, schräger Wurf, Parameter eliminieren,
 * Rollkurven, Polarkoordinaten, Kurven r(φ) sowie Tangente, Tempo und
 * Bogenlänge. Winkel in Grad tragen die Endung „Deg“, sonst Bogenmaß.
 */

export type Pt = [number, number];
/** Ortsfaktor in Mitteleuropa, gerundet (Normwert 9,806 65 m/s²). */
export const G = 9.81;
export const DEG = Math.PI / 180;
export const TAU = 2 * Math.PI;

/** Rundung ohne „−0“. */
export const round = (x: number, d = 2): number => {
  const f = 10 ** d;
  const r = Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f;
  return r === 0 ? 0 : r;
};
export const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** Winkel in Grad auf [0, 360). */
export function normDeg(a: number): number {
  const r = ((a % 360) + 360) % 360;
  return r > 360 - 1e-9 ? 0 : r;
}

/* ================= Bahn und Durchlauf ================= */

export type PathKind = 'gerade' | 'parabel' | 'kreis' | 'ellipse' | 'lissajous';
export const PATH_KINDS: readonly PathKind[] = ['gerade', 'parabel', 'kreis', 'ellipse', 'lissajous'];
export type Run = 'normal' | 'doppelt' | 'rueck' | 'beschl';
export const RUNS: readonly Run[] = ['normal', 'doppelt', 'rueck', 'beschl'];

export interface PathSpec {
  kind: PathKind;
  /** Kreisradius bzw. Halbachse in x-Richtung */
  a: number;
  /** Halbachse in y-Richtung (Ellipse) */
  b: number;
  /** Frequenzen der Lissajous-Figur */
  m: number;
  n: number;
  /** Phasenverschiebung in Grad */
  ph: number;
}

/** Amplitude der Lissajous-Figur (fest, damit die Figur in den Ausschnitt passt). */
export const LISS_A = 3;

/** Ende des Grundparameters u (Anfang ist 0). */
export function uEnd(kind: PathKind): number {
  if (kind === 'gerade') return 4;
  if (kind === 'parabel') return 6;
  return TAU;
}

/** Ort als Funktion des Grundparameters u. */
export function pathPoint(s: PathSpec, u: number): Pt {
  switch (s.kind) {
    case 'gerade':
      return [-4 + 2 * u, -2 + u];
    case 'parabel':
      return [u - 3, (u - 3) ** 2 / 2 - 2];
    case 'kreis':
      return [s.a * Math.cos(u), s.a * Math.sin(u)];
    case 'ellipse':
      return [s.a * Math.cos(u), s.b * Math.sin(u)];
    case 'lissajous':
      return [LISS_A * Math.sin(s.m * u + s.ph * DEG), LISS_A * Math.sin(s.n * u)];
  }
}

/** Ableitung des Ortes nach u. */
export function pathDeriv(s: PathSpec, u: number): Pt {
  switch (s.kind) {
    case 'gerade':
      return [2, 1];
    case 'parabel':
      return [1, u - 3];
    case 'kreis':
      return [-s.a * Math.sin(u), s.a * Math.cos(u)];
    case 'ellipse':
      return [-s.a * Math.sin(u), s.b * Math.cos(u)];
    case 'lissajous':
      return [LISS_A * s.m * Math.cos(s.m * u + s.ph * DEG), LISS_A * s.n * Math.cos(s.n * u)];
  }
}

/** Dauer eines Durchlaufs. */
export const runEnd = (kind: PathKind, run: Run): number => (run === 'doppelt' ? uEnd(kind) / 2 : uEnd(kind));

/** Grundparameter u zur Zeit t. */
export function uOf(kind: PathKind, run: Run, t: number): number {
  const U = uEnd(kind);
  if (run === 'doppelt') return 2 * t;
  if (run === 'rueck') return U - t;
  if (run === 'beschl') return (t * t) / U;
  return t;
}

/** Ableitung u′(t). */
export function duOf(kind: PathKind, run: Run, t: number): number {
  if (run === 'doppelt') return 2;
  if (run === 'rueck') return -1;
  if (run === 'beschl') return (2 * t) / uEnd(kind);
  return 1;
}

export const motionPoint = (s: PathSpec, run: Run, t: number): Pt => pathPoint(s, uOf(s.kind, run, t));

export function motionVelocity(s: PathSpec, run: Run, t: number): Pt {
  const [dx, dy] = pathDeriv(s, uOf(s.kind, run, t));
  const k = duOf(s.kind, run, t);
  return [dx * k, dy * k];
}

/** Polarwinkel eines Punkts in Grad (0 bis 360), im Ursprung null. */
export function polarAngleDeg(x: number, y: number): number | null {
  if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) return null;
  return normDeg(Math.atan2(y, x) / DEG);
}

/* ================= Schräger Wurf ================= */

/** Ort nach der Zeit t: x = v₀·cos α·t, y = h + v₀·sin α·t − g/2·t². */
export function throwPos(v0: number, alphaDeg: number, h: number, t: number, g = G): Pt {
  const a = alphaDeg * DEG;
  const x = v0 * Math.cos(a) * t;
  return [Math.abs(x) < 1e-12 ? 0 : x, h + v0 * Math.sin(a) * t - 0.5 * g * t * t];
}

/** Flugzeit bis zum Aufprall auf y = 0 (bei h = 0 und α = 0 ist sie null). */
export function flightTime(v0: number, alphaDeg: number, h: number, g = G): number {
  const vy = v0 * Math.sin(alphaDeg * DEG);
  return (vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
}

/** Höchster Punkt der Bahn (bei α = 0 der Abwurfpunkt). */
export function apex(v0: number, alphaDeg: number, h: number, g = G): Pt {
  const vy = v0 * Math.sin(alphaDeg * DEG);
  if (vy <= 0) return [0, h];
  return throwPos(v0, alphaDeg, h, vy / g, g);
}

/** Wurfweite: waagerechter Ort beim Aufprall. */
export const throwRange = (v0: number, alphaDeg: number, h: number, g = G): number => throwPos(v0, alphaDeg, h, flightTime(v0, alphaDeg, h, g), g)[0];

/**
 * Bahngleichung nach Elimination von t:
 * y = h + tan α·x − g/(2·v₀²·cos²α)·x². Rückgabe der Koeffizienten von
 * y = c + b·x + a·x²; null bei α = 90° (dann ist x = 0 und man kann nicht nach t
 * auflösen).
 */
export function trajectory(v0: number, alphaDeg: number, h: number, g = G): { c: number; b: number; a: number } | null {
  const al = alphaDeg * DEG;
  const cos = Math.cos(al);
  if (Math.abs(cos) < 1e-9 || v0 <= 0) return null;
  return { c: h, b: Math.tan(al), a: -g / (2 * v0 * v0 * cos * cos) };
}

/** Abwurfwinkel mit größter Weite (Grad): 45° nur ab Bodenhöhe, sonst kleiner. */
export function optimalAngle(v0: number, h: number, g = G): number {
  if (v0 <= 0) return 45;
  return Math.asin(v0 / Math.sqrt(2 * v0 * v0 + 2 * g * Math.max(0, h))) / DEG;
}

/* ================= Parameter eliminieren ================= */

export type ElimKind = 'wurf' | 'parabel' | 'strahl' | 'halb';
export const ELIM_KINDS: readonly ElimKind[] = ['wurf', 'parabel', 'strahl', 'halb'];

/** Parameterbereich der Beispiele ohne Wurf. */
export function elimRange(kind: Exclude<ElimKind, 'wurf'>): [number, number] {
  if (kind === 'parabel') return [0, TAU];
  if (kind === 'strahl') return [-2, 2];
  return [0, Math.PI];
}

/** Punkte der Beispiele: (x(t) | y(t)). */
export function elimPoint(kind: Exclude<ElimKind, 'wurf'>, t: number): Pt {
  if (kind === 'parabel') return [3 * Math.cos(t), Math.cos(2 * t)];
  if (kind === 'strahl') return [t * t, t * t + 1];
  return [1 + 3 * Math.cos(t), -1 + 3 * Math.sin(t)];
}

/** Linke minus rechte Seite der Gleichung nach dem Eliminieren. */
export function elimResidual(kind: Exclude<ElimKind, 'wurf'>, x: number, y: number): number {
  if (kind === 'parabel') return y - ((2 * x * x) / 9 - 1);
  if (kind === 'strahl') return y - (x + 1);
  return (x - 1) ** 2 + (y + 1) ** 2 - 9;
}

/** Gilt für (x | y) neben der Gleichung auch die Einschränkung? */
export function elimInDomain(kind: Exclude<ElimKind, 'wurf'>, x: number, y: number): boolean {
  if (kind === 'parabel') return x >= -3 - 1e-9 && x <= 3 + 1e-9;
  if (kind === 'strahl') return x >= -1e-9;
  return y >= -1 - 1e-9;
}

/* ================= Rollkurven ================= */

export type RollKind = 'zyk' | 'epi' | 'hypo';
export const ROLL_KINDS: readonly RollKind[] = ['zyk', 'epi', 'hypo'];

export interface RollSpec {
  kind: RollKind;
  /** Radius des rollenden Kreises */
  r: number;
  /** Verhältnis R : r (ganzzahlig, bei Epi- und Hypozykloide) */
  n: number;
  /** Abstand des Schreibpunkts vom Radmittelpunkt */
  d: number;
}

/** Radius des festen Kreises. */
export const fixedRadius = (s: RollSpec): number => s.n * s.r;

/** Mittelpunkt des rollenden Rads zum Parameter t. */
export function wheelCentre(s: RollSpec, t: number): Pt {
  if (s.kind === 'zyk') return [s.r * t, s.r];
  const k = s.kind === 'epi' ? fixedRadius(s) + s.r : fixedRadius(s) - s.r;
  return [k * Math.cos(t), k * Math.sin(t)];
}

/**
 * Ort des Schreibpunkts. t ist bei der Zykloide der Drehwinkel des Rads, bei
 * Epi- und Hypozykloide der Winkel, unter dem der Radmittelpunkt steht.
 */
export function rollPoint(s: RollSpec, t: number): Pt {
  const { r, d } = s;
  if (s.kind === 'zyk') return [r * t - d * Math.sin(t), r - d * Math.cos(t)];
  const R = fixedRadius(s);
  if (s.kind === 'epi') {
    const q = (R + r) / r;
    return [(R + r) * Math.cos(t) - d * Math.cos(q * t), (R + r) * Math.sin(t) - d * Math.sin(q * t)];
  }
  const q = (R - r) / r;
  return [(R - r) * Math.cos(t) + d * Math.cos(q * t), (R - r) * Math.sin(t) - d * Math.sin(q * t)];
}

export function rollDeriv(s: RollSpec, t: number): Pt {
  const { r, d } = s;
  if (s.kind === 'zyk') return [r - d * Math.cos(t), d * Math.sin(t)];
  const R = fixedRadius(s);
  if (s.kind === 'epi') {
    const q = (R + r) / r;
    return [-(R + r) * Math.sin(t) + d * q * Math.sin(q * t), (R + r) * Math.cos(t) - d * q * Math.cos(q * t)];
  }
  const q = (R - r) / r;
  return [-(R - r) * Math.sin(t) - d * q * Math.sin(q * t), (R - r) * Math.cos(t) - d * q * Math.cos(q * t)];
}

/** Gezeichneter Parameterbereich: zwei Bögen der Zykloide, sonst ein Umlauf. */
export const rollPeriod = (kind: RollKind): number => (kind === 'zyk' ? 2 * TAU : TAU);

/** Liegt der Schreibpunkt auf dem Radrand? */
export const onRim = (s: RollSpec): boolean => Math.abs(s.d - s.r) < 1e-9;

/** Länge eines Bogens (zwischen zwei Spitzen) für den Schreibpunkt am Rand. */
export function archLength(s: RollSpec): number | null {
  if (!onRim(s)) return null;
  if (s.kind === 'zyk') return 8 * s.r;
  const total = totalLength(s)!;
  return total / s.n;
}

/** Länge der ganzen Kurve: ein Umlauf bzw. zwei Bögen der Zykloide. */
export function totalLength(s: RollSpec): number | null {
  if (!onRim(s)) return null;
  if (s.kind === 'zyk') return 16 * s.r;
  return 8 * s.r * (s.kind === 'epi' ? s.n + 1 : s.n - 1);
}

/** Drehung des Rads gegenüber der Ausgangslage in Umdrehungen. */
export function wheelTurns(s: RollSpec, t: number): number {
  if (s.kind === 'zyk') return t / TAU;
  const R = fixedRadius(s);
  return ((s.kind === 'epi' ? R + s.r : R - s.r) / s.r) * (t / TAU);
}

/* ================= Polarkoordinaten ================= */

export const toCart = (r: number, phiDeg: number): Pt => {
  const x = r * Math.cos(phiDeg * DEG);
  const y = r * Math.sin(phiDeg * DEG);
  return [Math.abs(x) < 1e-12 ? 0 : x, Math.abs(y) < 1e-12 ? 0 : y];
};

/** Wo ein Punkt liegt: Quadrant, Halbachse oder Ursprung. */
export type Where = 'I' | 'II' | 'III' | 'IV' | 'x+' | 'x-' | 'y+' | 'y-' | 'O';

export function whereIs(x: number, y: number): Where {
  const zx = Math.abs(x) < 1e-12;
  const zy = Math.abs(y) < 1e-12;
  if (zx && zy) return 'O';
  if (zx) return y > 0 ? 'y+' : 'y-';
  if (zy) return x > 0 ? 'x+' : 'x-';
  if (x > 0) return y > 0 ? 'I' : 'IV';
  return y > 0 ? 'II' : 'III';
}

/** Was man nur mit arctan(y/x) bekäme (Grad), undefiniert bei x = 0. */
export const naiveAtanDeg = (x: number, y: number): number | null => (Math.abs(x) < 1e-12 ? null : Math.atan(y / x) / DEG);

/** Zuschlag zum Ergebnis von arctan(y/x), damit der richtige Winkel in [0, 360) herauskommt. */
export function atanShift(x: number, y: number): number {
  const w = whereIs(x, y);
  if (w === 'II' || w === 'III' || w === 'x-') return 180;
  if (w === 'IV') return 360;
  return 0;
}

/** Kartesisch → polar: r ≥ 0, φ in [0°, 360°); im Ursprung ist φ nicht bestimmt. */
export function toPolar(x: number, y: number): { r: number; phiDeg: number | null; where: Where } {
  const where = whereIs(x, y);
  const r = Math.hypot(x, y);
  if (where === 'O') return { r: 0, phiDeg: null, where };
  if (where === 'y+') return { r, phiDeg: 90, where };
  if (where === 'y-') return { r, phiDeg: 270, where };
  return { r, phiDeg: normDeg(naiveAtanDeg(x, y)! + atanShift(x, y)), where };
}

export interface Sector {
  r1: number;
  r2: number;
  p1: number;
  p2: number;
}

/** Ringsektor r1 ≤ r ≤ r2, φ1 ≤ φ ≤ φ2 (bei φ2 < φ1 über 360° hinweg). */
export function sector(s: Sector): { r1: number; r2: number; from: number; span: number; area: number } {
  const r1 = Math.min(s.r1, s.r2);
  const r2 = Math.max(s.r1, s.r2);
  let span = s.p2 - s.p1;
  if (span < 0) span += 360;
  return { r1, r2, from: s.p1, span, area: (span * DEG * (r2 * r2 - r1 * r1)) / 2 };
}

/* ================= Kurven r(φ) ================= */

export type PolarKind = 'kreis' | 'kreisaus' | 'spirale' | 'log' | 'rose' | 'kardioide' | 'lemniskate';
export const POLAR_KINDS: readonly PolarKind[] = ['kreis', 'kreisaus', 'spirale', 'log', 'rose', 'kardioide', 'lemniskate'];

/** r(φ); NaN, wo die Kurve nicht definiert ist (Lemniskate). */
export function polarR(kind: PolarKind, a: number, k: number, phi: number): number {
  switch (kind) {
    case 'kreis':
      return a;
    case 'kreisaus':
      return a * Math.cos(phi);
    case 'spirale':
      return (a * phi) / TAU;
    case 'log':
      return (a / 4) * 2 ** (phi / TAU);
    case 'rose':
      return a * Math.cos(k * phi);
    case 'kardioide':
      return (a / 2) * (1 + Math.cos(phi));
    case 'lemniskate': {
      const c = Math.cos(2 * phi);
      return c < -1e-12 ? Number.NaN : a * Math.sqrt(Math.max(0, c));
    }
  }
}

/** Gezeichneter Winkelbereich (Anfang ist 0). */
export const phiMax = (kind: PolarKind): number => (kind === 'spirale' || kind === 'log' ? 3 * TAU : TAU);

/** Größtes |r| im gezeichneten Bereich. */
export function rMax(kind: PolarKind, a: number): number {
  if (kind === 'spirale') return 3 * a;
  if (kind === 'log') return 2 * a;
  return a;
}

/** Punkt der Kurve; auch negative r (Gegenrichtung), NaN bei Lücken. */
export function polarPoint(kind: PolarKind, a: number, k: number, phi: number): Pt | null {
  const r = polarR(kind, a, k, phi);
  if (Number.isNaN(r)) return null;
  return [r * Math.cos(phi), r * Math.sin(phi)];
}

/** Blätterzahl der Rosette r = a·cos(kφ) mit ganzem k ≥ 1. */
export const petals = (k: number): number => (k % 2 === 1 ? k : 2 * k);

/** Radien auf dem Strahl φ = 0 nach 0, 1, 2 und 3 Umläufen (Vergleich der Spiralen). */
export function windingRadii(kind: 'spirale' | 'log', a: number): [number, number, number, number] {
  return [0, 1, 2, 3].map((i) => polarR(kind, a, 1, i * TAU)) as [number, number, number, number];
}

/* ================= Tangente, Tempo, Bogenlänge ================= */

export type TanKind = 'kreis' | 'ellipse' | 'zykloide' | 'parabel' | 'neil';
export const TAN_KINDS: readonly TanKind[] = ['kreis', 'ellipse', 'zykloide', 'parabel', 'neil'];

export function tanRange(kind: TanKind): [number, number] {
  if (kind === 'zykloide') return [0, 2 * TAU];
  if (kind === 'parabel') return [-4, 4];
  if (kind === 'neil') return [-2, 2];
  return [0, TAU];
}

/** a: Radius bzw. Halbachse, b: zweite Halbachse der Ellipse. */
export function tanPoint(kind: TanKind, a: number, b: number, t: number): Pt {
  if (kind === 'kreis') return [a * Math.cos(t), a * Math.sin(t)];
  if (kind === 'ellipse') return [a * Math.cos(t), b * Math.sin(t)];
  if (kind === 'zykloide') return [a * (t - Math.sin(t)), a * (1 - Math.cos(t))];
  if (kind === 'parabel') return [t, (t * t) / 4];
  return [t * t, t * t * t];
}

export function tanDeriv(kind: TanKind, a: number, b: number, t: number): Pt {
  const z = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x);
  if (kind === 'kreis') return [z(-a * Math.sin(t)), z(a * Math.cos(t))];
  if (kind === 'ellipse') return [z(-a * Math.sin(t)), z(b * Math.cos(t))];
  if (kind === 'zykloide') return [z(a * (1 - Math.cos(t))), z(a * Math.sin(t))];
  if (kind === 'parabel') return [1, z(t / 2)];
  return [z(2 * t), z(3 * t * t)];
}

export interface Tangent {
  p: Pt;
  v: Pt;
  speed: number;
  /** Steigung dy/dx; null, wenn die Tangente senkrecht oder nicht definiert ist */
  slope: number | null;
  /** Geschwindigkeit null: die Richtung kommt nur aus dem Grenzwert */
  singular: boolean;
  /** Richtung der Tangente als Einheitsvektor */
  dir: Pt;
}

/** Tangentenrichtung an einer Stelle ohne Geschwindigkeit (nur Zykloide und t³-Kurve). */
export const limitDirection = (kind: TanKind): Pt => (kind === 'zykloide' ? [0, 1] : [1, 0]);

export function tangentAt(kind: TanKind, a: number, b: number, t: number): Tangent {
  const p = tanPoint(kind, a, b, t);
  const v = tanDeriv(kind, a, b, t);
  const speed = Math.hypot(v[0], v[1]);
  const singular = speed < 1e-7;
  const dir: Pt = singular ? limitDirection(kind) : [v[0] / speed, v[1] / speed];
  const slope = Math.abs(dir[0]) < 1e-9 ? null : dir[1] / dir[0];
  return { p, v: singular ? [0, 0] : v, speed: singular ? 0 : speed, slope, singular, dir };
}

/** Numerische Bogenlänge von t0 bis t1 (Simpson-Regel). */
export function numericLength(kind: TanKind, a: number, b: number, t0: number, t1: number, n = 2000): number {
  const f = (t: number) => Math.hypot(...tanDeriv(kind, a, b, t));
  const h = (t1 - t0) / n;
  let s = f(t0) + f(t1);
  for (let i = 1; i < n; i++) s += f(t0 + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Bogenlänge vom Anfang des Bereichs bis t; wo möglich mit Formel. */
export function arcLength(kind: TanKind, a: number, b: number, t: number): number {
  const [t0] = tanRange(kind);
  if (kind === 'kreis') return a * (t - t0);
  if (kind === 'zykloide') {
    const arches = Math.floor(t / TAU + 1e-12);
    const rest = t - arches * TAU;
    return 8 * a * arches + 4 * a * (1 - Math.cos(rest / 2));
  }
  if (kind === 'neil') {
    const F = (x: number) => (Math.pow(4 + 9 * x * x, 1.5) - 8) / 27;
    return F(2) + Math.sign(t) * F(Math.abs(t));
  }
  return numericLength(kind, a, b, t0, t);
}

/** Steigung der Sekante durch die Punkte zu t und t + dt (null: senkrecht oder gleich). */
export function secantSlope(kind: TanKind, a: number, b: number, t: number, dt: number): number | null {
  const p = tanPoint(kind, a, b, t);
  const q = tanPoint(kind, a, b, t + dt);
  const dx = q[0] - p[0];
  if (Math.abs(dx) < 1e-9) return null;
  return (q[1] - p[1]) / dx;
}
