/**
 * Rechenlogik zur linearen Regression (ohne Zeichnen).
 *
 * Fehler ist überall der mittlere quadratische Fehler (MSE). Der Gradientenabstieg
 * rechnet mit u = (x − x0) / s und ŷ = c + w · u; dabei ist x0 entweder der
 * Mittelwert (zentriert) oder 0.
 */
export type Point = readonly [number, number];

export interface Line {
  m: number;
  b: number;
}

export const predict = (line: Line, x: number): number => line.m * x + line.b;

export const meanOf = (values: readonly number[]): number => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0);

export const residuals = (points: readonly Point[], line: Line): number[] => points.map(([x, y]) => y - predict(line, x));

/** Summe der Fehlerquadrate. */
export const sumSquares = (points: readonly Point[], line: Line): number => residuals(points, line).reduce((s, r) => s + r * r, 0);

export const mse = (points: readonly Point[], line: Line): number => (points.length ? sumSquares(points, line) / points.length : 0);

/** Zahl der Punkte, die die Gerade (bis auf Rundung) genau trifft. */
export const hits = (points: readonly Point[], line: Line): number => residuals(points, line).filter((r) => Math.abs(r) < 1e-9).length;

/**
 * Beste Gerade (Methode der kleinsten Quadrate) in geschlossener Form. Bei nur
 * einem verschiedenen x-Wert ist die Steigung nicht festgelegt: dann m = 0.
 */
export function bestLine(points: readonly Point[]): Line {
  const mx = meanOf(points.map((p) => p[0]));
  const my = meanOf(points.map((p) => p[1]));
  let sxx = 0;
  let sxy = 0;
  for (const [x, y] of points) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
  }
  const m = sxx > 1e-12 ? sxy / sxx : 0;
  return { m, b: my - m * mx };
}

/* ---------------- Gradientenabstieg ---------------- */

export interface Scaling {
  /** Nullpunkt der neuen Achse. */
  x0: number;
  /** Einheit der neuen Achse. */
  s: number;
}

export interface Weights {
  /** Steigung je Einheit s. */
  w: number;
  /** Höhe an der Stelle x0. */
  c: number;
}

export const scalingOf = (points: readonly Point[], unit: number, centred: boolean): Scaling => ({ x0: centred ? meanOf(points.map((p) => p[0])) : 0, s: unit });

export const toU = (x: number, sc: Scaling): number => (x - sc.x0) / sc.s;
export const lineOf = (p: Weights, sc: Scaling): Line => ({ m: p.w / sc.s, b: p.c - (p.w * sc.x0) / sc.s });
export const weightsOf = (line: Line, sc: Scaling): Weights => ({ w: line.m * sc.s, c: line.b + line.m * sc.x0 });

export const lossAt = (points: readonly Point[], sc: Scaling, p: Weights): number => mse(points, lineOf(p, sc));

/** Ableitungen des MSE nach w und c. */
export function gradient(points: readonly Point[], sc: Scaling, p: Weights): Weights {
  let w = 0;
  let c = 0;
  for (const [x, y] of points) {
    const u = toU(x, sc);
    const e = p.c + p.w * u - y;
    w += e * u;
    c += e;
  }
  const f = 2 / points.length;
  return { w: f * w, c: f * c };
}

export const gdStep = (p: Weights, g: Weights, rate: number): Weights => ({ w: p.w - rate * g.w, c: p.c - rate * g.c });

export interface Trace extends Weights {
  loss: number;
}

/** Ab diesem Fehler gilt der Abstieg als davongelaufen und wird beendet. */
export const LOSS_LIMIT = 1e12;
export const MAX_STEPS = 60;

export function descend(points: readonly Point[], sc: Scaling, start: Weights, rate: number, steps = MAX_STEPS): Trace[] {
  const out: Trace[] = [{ ...start, loss: lossAt(points, sc, start) }];
  let p = start;
  for (let i = 0; i < steps; i++) {
    p = gdStep(p, gradient(points, sc, p), rate);
    const loss = lossAt(points, sc, p);
    out.push({ ...p, loss });
    if (!(loss < LOSS_LIMIT)) break;
  }
  return out;
}

/** Zweite Ableitungen (Hesse-Matrix) als [[ww, wc], [wc, cc]]. */
export function hessian(points: readonly Point[], sc: Scaling): { ww: number; wc: number; cc: number } {
  const u = points.map((p) => toU(p[0], sc));
  return { ww: 2 * meanOf(u.map((v) => v * v)), wc: 2 * meanOf(u), cc: 2 };
}

export function eigenvalues(h: { ww: number; wc: number; cc: number }): { max: number; min: number; angle: number } {
  const mid = (h.ww + h.cc) / 2;
  const half = Math.hypot((h.ww - h.cc) / 2, h.wc);
  // Richtung (w, c) des größten Eigenwerts
  const angle = 0.5 * Math.atan2(2 * h.wc, h.ww - h.cc);
  return { max: mid + half, min: mid - half, angle };
}

/** Ab dieser Lernrate läuft der Abstieg davon: 2 / größter Eigenwert. */
export const criticalRate = (points: readonly Point[], sc: Scaling): number => 2 / eigenvalues(hessian(points, sc)).max;

/** Erster Schritt, ab dem der Fehler höchstens 1 % über dem kleinsten liegt; sonst null. */
export function stepsToNear(trace: readonly Trace[], best: number): number | null {
  const limit = best * 1.01 + 1e-9;
  const i = trace.findIndex((t) => t.loss <= limit);
  return i < 0 ? null : i;
}

export type Verdict = 'slow' | 'good' | 'zigzag' | 'diverge';

/** Wie sich der Abstieg verhält: davongelaufen, langsam, pendelnd oder gut. */
export function judge(trace: readonly Trace[], best: number): Verdict {
  const first = trace[0]!.loss;
  const last = trace[trace.length - 1]!.loss;
  if (!(last <= first + 1e-9)) return 'diverge';
  // Vorzeichenwechsel nur zählen, solange die Schritte noch groß sind
  const big = 0.1 * Math.abs((trace[1]?.c ?? 0) - trace[0]!.c) + 1e-9;
  let flips = 0;
  for (let i = 2; i < trace.length; i++) {
    const a = trace[i - 1]!.c - trace[i - 2]!.c;
    const b = trace[i]!.c - trace[i - 1]!.c;
    if (a * b < 0 && Math.abs(a) > big && Math.abs(b) > big) flips++;
  }
  const near = stepsToNear(trace, best);
  if (flips >= 3) return 'zigzag';
  return near === null || near > 20 ? 'slow' : 'good';
}

/* ---------------- Polynome ---------------- */

export interface Polynomial {
  /** Koeffizienten in t = (x − mid) / half, beginnend mit dem konstanten Glied. */
  coef: number[];
  mid: number;
  half: number;
}

export function evalPoly(p: Polynomial, x: number): number {
  const t = (x - p.mid) / p.half;
  let y = 0;
  for (let i = p.coef.length - 1; i >= 0; i--) y = y * t + p.coef[i]!;
  return y;
}

/**
 * Polynom vom Grad `degree` nach der Methode der kleinsten Quadrate. Gelöst wird
 * mit einer QR-Zerlegung (Householder), das ist auch für höhere Grade stabil.
 */
export function fitPolynomial(points: readonly Point[], degree: number): Polynomial {
  const xs = points.map((p) => p[0]);
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const mid = (lo + hi) / 2;
  const half = hi > lo ? (hi - lo) / 2 : 1;
  const n = points.length;
  const k = Math.max(1, Math.min(degree + 1, new Set(xs).size));
  const a = points.map(([x]) => Array.from({ length: k }, (_, j) => ((x - mid) / half) ** j));
  const y = points.map((p) => p[1]);
  for (let j = 0; j < k; j++) {
    let norm = 0;
    for (let i = j; i < n; i++) norm += a[i]![j]! ** 2;
    norm = Math.sqrt(norm);
    const alpha = a[j]![j]! > 0 ? -norm : norm;
    const v = a.map((row, i) => (i < j ? 0 : row[j]!));
    v[j]! -= alpha;
    const vv = v.reduce((s, q) => s + q * q, 0);
    if (vv < 1e-24) continue;
    for (let col = j; col < k; col++) {
      let dot = 0;
      for (let i = j; i < n; i++) dot += v[i]! * a[i]![col]!;
      for (let i = j; i < n; i++) a[i]![col]! -= (2 * dot * v[i]!) / vv;
    }
    let dot = 0;
    for (let i = j; i < n; i++) dot += v[i]! * y[i]!;
    for (let i = j; i < n; i++) y[i]! -= (2 * dot * v[i]!) / vv;
  }
  const coef = new Array<number>(k).fill(0);
  for (let j = k - 1; j >= 0; j--) {
    let s = y[j]!;
    for (let col = j + 1; col < k; col++) s -= a[j]![col]! * coef[col]!;
    coef[j] = s / a[j]![j]!;
  }
  return { coef, mid, half };
}

export const polyMse = (points: readonly Point[], p: Polynomial): number => meanOf(points.map(([x, y]) => (y - evalPoly(p, x)) ** 2));

export interface DegreeError {
  degree: number;
  train: number;
  test: number;
}

export const MAX_DEGREE = 8;

export function degreeErrors(train: readonly Point[], test: readonly Point[]): DegreeError[] {
  return Array.from({ length: MAX_DEGREE }, (_, i) => {
    const p = fitPolynomial(train, i + 1);
    return { degree: i + 1, train: polyMse(train, p), test: polyMse(test, p) };
  });
}

/** Grad mit dem kleinsten Testfehler. */
export const bestDegree = (list: readonly DegreeError[]): number => list.reduce((a, b) => (b.test < a.test ? b : a)).degree;

/** Korrelationskoeffizient nach Pearson. */
export function correlation(points: readonly Point[]): number {
  const mx = meanOf(points.map((p) => p[0]));
  const my = meanOf(points.map((p) => p[1]));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of points) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
}
