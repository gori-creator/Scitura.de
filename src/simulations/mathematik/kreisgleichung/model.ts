/**
 * Kreise in der Ebene: Kreisgleichung (x − a)² + (y − b)² = r², allgemeine
 * Form x² + y² + Dx + Ey + F = 0, Lage von Punkt, Gerade und zweitem Kreis,
 * Tangenten und Anwendungen. Alle Eingaben liegen in halben bzw. viertel
 * Schritten; damit sind die Vergleiche „auf dem Kreis“, „berührt“ und
 * „Tangente“ exakt (Gleitkommazahlen stellen diese Werte ohne Rundung dar).
 */

export type Pt = readonly [number, number];
const EPS = 1e-9;

export interface Circle {
  a: number;
  b: number;
  r: number;
}

export const round = (x: number, d: number): number => {
  const f = 10 ** d;
  const v = Math.round(x * f + Math.sign(x) * 1e-9) / f;
  return v === 0 ? 0 : v;
};

export const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** Auf halbe Schritte runden (Ziehen mit der Maus). */
export const half = (x: number): number => Math.round(x * 2) / 2;

/* ---------------- Exakte Wurzeln und Brüche ---------------- */

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y > 0) [x, y] = [y, x % y];
  return x || 1;
}

/** Ein Bruch p/q (q > 0, gekürzt) zu einer Dezimalzahl mit endlicher Entwicklung. */
export function toFraction(x: number, maxDen = 4096): { p: number; q: number } | null {
  if (!Number.isFinite(x)) return null;
  for (let q = 1; q <= maxDen; q *= 2) {
    const p = x * q;
    if (Math.abs(p - Math.round(p)) < 1e-9) {
      const n = Math.round(p);
      const g = gcd(n, q);
      return { p: n / g, q: q / g };
    }
  }
  return null;
}

export interface Surd {
  /** Vorfaktor im Zähler */
  k: number;
  /** quadratfreie Zahl unter der Wurzel */
  m: number;
  /** Nenner */
  d: number;
}

/** √(p/q) als k·√m/d mit quadratfreiem m und gekürztem k/d. */
export function sqrtRational(p: number, q: number): Surd | null {
  if (!(q > 0) || p < 0 || !Number.isInteger(p) || !Number.isInteger(q)) return null;
  // √(p/q) = √(p·q)/q
  let inside = p * q;
  if (inside > 1e12) return null;
  let k = 1;
  for (let f = 2; f * f <= inside; f++) {
    while (inside % (f * f) === 0) {
      inside /= f * f;
      k *= f;
    }
  }
  if (inside === 0) return { k: 0, m: 1, d: 1 };
  const g = gcd(k, q);
  return { k: k / g, m: inside, d: q / g };
}

/** Exakte Wurzel aus einer Dezimalzahl mit endlicher Entwicklung. */
export function surdOf(x: number): Surd | null {
  const f = toFraction(x);
  return f ? sqrtRational(f.p, f.q) : null;
}

/** Ist die Wurzel eine rationale Zahl (ohne Wurzelzeichen)? */
export const isRational = (s: Surd): boolean => s.m === 1;

/** Surd im Formelsatz, z. B. „3\\r{5}“ oder „\\f{\\r{2}}{2}“. */
export function surdText(s: Surd): string {
  const core = s.m === 1 ? `${s.k}` : `${s.k === 1 ? '' : s.k}\\r{${s.m}}`;
  return s.d === 1 ? core : `\\f{${core}}{${s.d}}`;
}

export const surdValue = (s: Surd): number => (s.k * Math.sqrt(s.m)) / s.d;

/* ---------------- Grundlagen ---------------- */

/** Koeffizienten der allgemeinen Form x² + y² + D·x + E·y + F = 0. */
export function generalForm(c: Circle): { D: number; E: number; F: number } {
  const f = c.a * c.a + c.b * c.b - c.r * c.r;
  return { D: c.a === 0 ? 0 : -2 * c.a, E: c.b === 0 ? 0 : -2 * c.b, F: f };
}

export type SetKind = 'circle' | 'point' | 'empty';

export interface Completed {
  kind: SetKind;
  /** Mittelpunkt (auch bei Punkt und leerer Menge die Werte der Ergänzung) */
  a: number;
  b: number;
  /** rechte Seite nach der quadratischen Ergänzung */
  q: number;
  /** Radius, falls q > 0 */
  r: number;
}

/** Quadratische Ergänzung: (x + D/2)² + (y + E/2)² = D²/4 + E²/4 − F. */
export function complete(D: number, E: number, F: number): Completed {
  const a = D === 0 ? 0 : -D / 2;
  const b = E === 0 ? 0 : -E / 2;
  const q = (D * D) / 4 + (E * E) / 4 - F;
  const kind: SetKind = q > EPS ? 'circle' : q < -EPS ? 'empty' : 'point';
  return { kind, a, b, q: Math.abs(q) < EPS ? 0 : q, r: kind === 'circle' ? Math.sqrt(q) : 0 };
}

export type PointPos = 'in' | 'on' | 'out';

export interface PointInfo {
  dx: number;
  dy: number;
  /** linke Seite (px − a)² + (py − b)² */
  value: number;
  d: number;
  pos: PointPos;
}

export function pointPosition(c: Circle, px: number, py: number): PointInfo {
  const dx = px - c.a;
  const dy = py - c.b;
  const value = dx * dx + dy * dy;
  const r2 = c.r * c.r;
  const pos: PointPos = Math.abs(value - r2) < 1e-9 ? 'on' : value < r2 ? 'in' : 'out';
  return { dx, dy, value, d: Math.sqrt(value), pos };
}

/** Oberer und unterer Halbkreis: y = b ± √(r² − (x − a)²); leer außerhalb. */
export function halves(c: Circle, x: number): Pt | null {
  const w = c.r * c.r - (x - c.a) * (x - c.a);
  if (w < -EPS) return null;
  const s = Math.sqrt(Math.max(0, w));
  return [c.b + s, c.b - s];
}

/** Zwölf Richtungen mit exakten Kosinus- und Sinuswerten (0,6 und 0,8). */
export const DIRECTIONS: readonly Pt[] = [
  [1, 0],
  [0.8, 0.6],
  [0.6, 0.8],
  [0, 1],
  [-0.6, 0.8],
  [-0.8, 0.6],
  [-1, 0],
  [-0.8, -0.6],
  [-0.6, -0.8],
  [0, -1],
  [0.6, -0.8],
  [0.8, -0.6],
];
/** Winkel der Richtungen in Grad (gerundet auf eine Stelle). */
export const DIRECTION_DEG = [0, 36.9, 53.1, 90, 126.9, 143.1, 180, 216.9, 233.1, 270, 306.9, 323.1] as const;

export function onCircle(c: Circle, i: number): Pt {
  const [u, v] = DIRECTIONS[((i % 12) + 12) % 12]!;
  return [round(c.a + c.r * u, 6), round(c.b + c.r * v, 6)];
}

/* ---------------- Gerade und Kreis ---------------- */

/** Gerade y = m·x + n oder senkrecht x = k. */
export type Line = { vertical: false; m: number; n: number } | { vertical: true; k: number };

export type LineKind = 'secant' | 'tangent' | 'passant';

export interface LineCircle {
  /** Koeffizienten der quadratischen Gleichung A·x² + B·x + C = 0 (senkrecht: für y) */
  A: number;
  B: number;
  C: number;
  disc: number;
  kind: LineKind;
  /** Abstand des Mittelpunkts von der Geraden und sein Quadrat */
  d: number;
  d2: number;
  /** Lotfußpunkt von M auf die Gerade */
  foot: Pt;
  points: Pt[];
}

export function lineCircle(c: Circle, line: Line): LineCircle {
  let A: number;
  let B: number;
  let C: number;
  let foot: Pt;
  let d2: number;
  if (line.vertical) {
    A = 1;
    B = -2 * c.b;
    C = c.b * c.b + (line.k - c.a) ** 2 - c.r * c.r;
    d2 = (line.k - c.a) ** 2;
    foot = [line.k, c.b];
  } else {
    const { m, n } = line;
    A = 1 + m * m;
    B = 2 * (m * (n - c.b) - c.a);
    C = c.a * c.a + (n - c.b) ** 2 - c.r * c.r;
    d2 = (m * c.a - c.b + n) ** 2 / (1 + m * m);
    const t = (c.a + m * (c.b - n)) / (1 + m * m);
    foot = [t, m * t + n];
  }
  const raw = B * B - 4 * A * C;
  const disc = Math.abs(raw) < 1e-9 ? 0 : raw;
  const kind: LineKind = disc > 0 ? 'secant' : disc < 0 ? 'passant' : 'tangent';
  const at = (s: number): Pt => (line.vertical ? [line.k, s || 0] : [s || 0, line.m * s + line.n || 0]);
  const points: Pt[] = [];
  if (kind === 'tangent') points.push(at(-B / (2 * A)));
  else if (kind === 'secant') {
    const root = Math.sqrt(disc);
    points.push(at((-B - root) / (2 * A)), at((-B + root) / (2 * A)));
  }
  return { A, B, C, disc, kind, d: Math.sqrt(d2), d2, foot, points };
}

/* ---------------- Tangenten ---------------- */

/** Tangente in T: (x − a)(t₁ − a) + (y − b)(t₂ − b) = r², als u·x + v·y = w. */
export function tangentLine(c: Circle, t: Pt): { u: number; v: number; w: number } {
  const u = round(t[0] - c.a, 9);
  const v = round(t[1] - c.b, 9);
  return { u, v, w: round(c.r * c.r + u * c.a + v * c.b, 9) };
}

/** Dieselbe Gerade als y = m·x + n; null, wenn sie senkrecht ist. */
export function slopeForm(l: { u: number; v: number; w: number }): { m: number; n: number } | null {
  if (Math.abs(l.v) < EPS) return null;
  return { m: -l.u / l.v || 0, n: l.w / l.v };
}

export interface Outside {
  /** Lage des Punktes P zum Kreis */
  pos: PointPos;
  d2: number;
  d: number;
  /** Quadrat der Tangentenstrecke d² − r² */
  t2: number;
  t: number;
  /** Berührpunkte: zwei außen, P selbst auf dem Kreis, keine innen */
  points: Pt[];
  /** Polare von P: (p − a)(x − a) + (q − b)(y − b) = r², als u·x + v·y = w */
  polar: { u: number; v: number; w: number } | null;
  /** Thaleskreis über MP */
  thales: Circle;
}

export function tangentsFrom(c: Circle, p: Pt): Outside {
  const info = pointPosition(c, p[0], p[1]);
  const d2 = info.value;
  const r2 = c.r * c.r;
  const t2 = Math.max(0, d2 - r2);
  const thales: Circle = { a: (c.a + p[0]) / 2, b: (c.b + p[1]) / 2, r: info.d / 2 };
  const base = { pos: info.pos, d2, d: info.d, t2, t: Math.sqrt(t2), thales };
  if (d2 < EPS) return { ...base, points: [], polar: null };
  const u = round(info.dx, 9);
  const v = round(info.dy, 9);
  const polar = { u, v, w: round(r2 + u * c.a + v * c.b, 9) };
  if (info.pos === 'in') return { ...base, points: [], polar };
  if (info.pos === 'on') return { ...base, points: [p], polar };
  const k = r2 / d2;
  const h = (c.r * Math.sqrt(t2)) / d2;
  return {
    ...base,
    polar,
    points: [
      [c.a + k * info.dx - h * info.dy, c.b + k * info.dy + h * info.dx],
      [c.a + k * info.dx + h * info.dy, c.b + k * info.dy - h * info.dx],
    ],
  };
}

/* ---------------- Zwei Kreise ---------------- */

export type TwoKind = 'apart' | 'touchOut' | 'cut' | 'touchIn' | 'inside' | 'same' | 'concentric';

export interface TwoCircles {
  /** Abstand der Mittelpunkte und sein Quadrat */
  D: number;
  D2: number;
  sum: number;
  diff: number;
  kind: TwoKind;
  points: Pt[];
  /** Potenzgerade u·x + v·y = w (Differenz der beiden Gleichungen) */
  radical: { u: number; v: number; w: number } | null;
}

export function twoCircles(k1: Circle, k2: Circle): TwoCircles {
  const dx = k2.a - k1.a;
  const dy = k2.b - k1.b;
  const D2 = dx * dx + dy * dy;
  const D = Math.sqrt(D2);
  const sum = k1.r + k2.r;
  const diff = Math.abs(k1.r - k2.r);
  // (Gl. 1) − (Gl. 2) ergibt 2(c − a)x + 2(e − b)y = (c² + e² − s²) − (a² + b² − r²)
  const radical = D2 < EPS ? null : { u: 2 * dx || 0, v: 2 * dy || 0, w: k2.a ** 2 + k2.b ** 2 - k2.r ** 2 - (k1.a ** 2 + k1.b ** 2 - k1.r ** 2) || 0 };
  const base = { D, D2, sum, diff, radical };
  if (D2 < EPS) return { ...base, kind: diff < EPS ? 'same' : 'concentric', points: [] };
  let kind: TwoKind;
  if (D2 > sum * sum + EPS) kind = 'apart';
  else if (Math.abs(D2 - sum * sum) <= EPS) kind = 'touchOut';
  else if (D2 < diff * diff - EPS) kind = 'inside';
  else if (Math.abs(D2 - diff * diff) <= EPS) kind = 'touchIn';
  else kind = 'cut';
  if (kind === 'apart' || kind === 'inside') return { ...base, kind, points: [] };
  const l = (k1.r * k1.r - k2.r * k2.r + D2) / (2 * D);
  const h2 = k1.r * k1.r - l * l;
  const fx = k1.a + (l * dx) / D;
  const fy = k1.b + (l * dy) / D;
  if (kind !== 'cut') return { ...base, kind, points: [[fx, fy]] };
  const h = Math.sqrt(Math.max(0, h2));
  return {
    ...base,
    kind,
    points: [
      [fx - (h * dy) / D, fy + (h * dx) / D],
      [fx + (h * dy) / D, fy - (h * dx) / D],
    ],
  };
}

/* ---------------- Anwendungen ---------------- */

/** Funkmasten in einem ebenen Gelände (Koordinaten in km). */
export const MASTS: readonly Circle[] = [
  { a: -3, b: 0, r: 4 },
  { a: 4, b: 1, r: 3.5 },
];
export const HOUSES: readonly { p: Pt; de: string; en: string }[] = [
  { p: [-5, 2], de: 'A', en: 'A' },
  { p: [1, 0], de: 'B', en: 'B' },
  { p: [5, -2], de: 'C', en: 'C' },
  { p: [2, 5], de: 'D', en: 'D' },
];

export interface Reception {
  /** Abstand zu jedem Mast */
  dist: number[];
  /** Mast in Reichweite (Index), sonst keiner */
  covered: number[];
}
export function reception(masts: readonly Circle[], p: Pt): Reception {
  const dist = masts.map((m) => Math.hypot(p[0] - m.a, p[1] - m.b));
  return { dist, covered: masts.map((m, i) => (pointPosition(m, p[0], p[1]).pos === 'out' ? -1 : i)).filter((i) => i >= 0) };
}

/** Drei Stationen für die Ortung (Koordinaten in km). */
export const STATIONS: readonly Pt[] = [
  [-6, -3],
  [6, -3],
  [0, 6],
];

export interface Located {
  /** Abstände der Stationen zum Standort, auf 0,01 km gerundet (Messgenauigkeit) */
  radii: [number, number, number];
  /** gemessene Abstände (Station 3 mit Messfehler) */
  measured: [number, number, number];
  /** Geraden aus den Differenzen (Kreis 1 − Kreis 2) und (Kreis 1 − Kreis 3) */
  l12: { u: number; v: number; w: number };
  l13: { u: number; v: number; w: number };
  /** Schnittpunkt der beiden Geraden */
  p: Pt;
  /** Abweichung |P'S| − r für jede Station */
  miss: [number, number, number];
}

export function locate(truth: Pt, error: number, stations: readonly Pt[] = STATIONS): Located {
  const radii = stations.map((s) => round(Math.hypot(truth[0] - s[0], truth[1] - s[1]), 2)) as [number, number, number];
  const measured: [number, number, number] = [radii[0], radii[1], round(radii[2] + error, 2)];
  const lineOf = (i: 1 | 2) => {
    const k1: Circle = { a: stations[0]![0], b: stations[0]![1], r: measured[0] };
    const k2: Circle = { a: stations[i]![0], b: stations[i]![1], r: measured[i] };
    return {
      u: 2 * (k2.a - k1.a),
      v: 2 * (k2.b - k1.b),
      w: k2.a ** 2 + k2.b ** 2 - k2.r ** 2 - (k1.a ** 2 + k1.b ** 2 - k1.r ** 2),
    };
  };
  const l12 = lineOf(1);
  const l13 = lineOf(2);
  const det = l12.u * l13.v - l13.u * l12.v;
  const p: Pt = [(l12.w * l13.v - l13.w * l12.v) / det, (l12.u * l13.w - l13.u * l12.w) / det];
  const miss = stations.map((s, i) => Math.hypot(p[0] - s[0], p[1] - s[1]) - measured[i]!) as [number, number, number];
  return { radii, measured, l12, l13, p, miss };
}

export interface Arch {
  /** Radius des Bogenkreises */
  r: number;
  /** y-Koordinate des Mittelpunkts (x = 0 in der Mitte der Spannweite) */
  b: number;
  /** Pfeilhöhe, auf die halbe Spannweite begrenzt */
  h: number;
}
/** Kreisbogen über der Spannweite s mit Pfeilhöhe h: r = (s²/4 + h²) / (2h). */
export function arch(s: number, h: number): Arch {
  const rise = clamp(h, 0.5, s / 2);
  const r = ((s * s) / 4 + rise * rise) / (2 * rise);
  return { r, b: rise - r, h: rise };
}

/** Höhe des Bogens an der Stelle x (Fahrbahn bei y = 0); 0 außerhalb. */
export function archHeight(a: Arch, s: number, x: number): number {
  if (Math.abs(x) > s / 2 + EPS) return 0;
  return a.b + Math.sqrt(Math.max(0, a.r * a.r - x * x));
}

export interface Clearance {
  /** Höhe des Bogens an der äußeren Fahrzeugecke */
  edge: number;
  /** Höhe minus Fahrzeughöhe */
  gap: number;
  fits: boolean;
}
/** Passt ein Fahrzeug (Breite w, Höhe hv) mit Mitte bei x0 unter den Bogen? */
export function clearance(a: Arch, s: number, x0: number, w: number, hv: number): Clearance {
  const corner = Math.abs(x0) + w / 2;
  const edge = archHeight(a, s, corner);
  const gap = edge - hv;
  return { edge, gap, fits: corner <= s / 2 + EPS && gap >= -EPS };
}
