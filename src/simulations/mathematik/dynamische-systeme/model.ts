/**
 * Rechenlogik ohne Zeichnen: Räuber-Beute-Modell (Lotka-Volterra, auch mit
 * begrenztem Beutewachstum), logistische Folge (Fixpunkte, Periode,
 * Lyapunov-Exponent, Feigenbaum-Diagramm), Fraktale, Küstenlänge und
 * Mandelbrot-Menge.
 */
import { seededRandom } from '../../../sim-core';

export type Pt = [number, number];

/* ================ Räuber und Beute ================ */

export interface LvParams {
  /** Vermehrungsrate der Beute */
  a: number;
  /** Fressrate */
  b: number;
  /** Sterberate der Räuber */
  c: number;
  /** Umwandlung Beute → Räuber */
  d: number;
  /** Fassungsvermögen für die Beute; fehlt es, wächst die Beute unbegrenzt */
  K?: number;
}

/** Fressrate und Umwandlung sind in der Simulation fest. */
export const LV_B = 0.1;
export const LV_D = 0.075;
export const LV_DT = 0.01;
/** Gezeigte Zeitspanne der Zeitdiagramme. */
export const LV_T = 40;

export const lvParams = (a: number, c: number, K?: number): LvParams => ({ a, b: LV_B, c, d: LV_D, K });

/** Änderungsraten (x′, y′). */
export function lvRate(p: LvParams, x: number, y: number): Pt {
  const growth = p.K === undefined ? p.a * x : p.a * x * (1 - x / p.K);
  return [growth - p.b * x * y, p.d * x * y - p.c * y];
}

/** Ein Runge-Kutta-Schritt (Ordnung 4). */
export function lvStep(p: LvParams, x: number, y: number, dt: number): Pt {
  const k1 = lvRate(p, x, y);
  const k2 = lvRate(p, x + (dt / 2) * k1[0], y + (dt / 2) * k1[1]);
  const k3 = lvRate(p, x + (dt / 2) * k2[0], y + (dt / 2) * k2[1]);
  const k4 = lvRate(p, x + dt * k3[0], y + dt * k3[1]);
  return [x + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
}

export interface Orbit {
  t: number[];
  x: number[];
  y: number[];
}

/** Lösung von t = 0 bis T. */
export function lotkaVolterra(p: LvParams, x0: number, y0: number, T: number, dt = LV_DT): Orbit {
  const out: Orbit = { t: [0], x: [x0], y: [y0] };
  let x = x0;
  let y = y0;
  const n = Math.round(T / dt);
  for (let i = 1; i <= n; i++) {
    [x, y] = lvStep(p, x, y, dt);
    out.t.push(i * dt);
    out.x.push(x);
    out.y.push(y);
  }
  return out;
}

/**
 * Gleichgewicht, in dem beide Arten vorkommen: ohne Schranke (c/d | a/b), mit
 * Schranke (c/d | a/b·(1 − x/K)); `null`, wenn die Räuber dort verhungern.
 */
export function lvEquilibrium(p: LvParams): Pt | null {
  const x = p.c / p.d;
  if (p.K !== undefined && x >= p.K) return null;
  return [x, (p.a / p.b) * (p.K === undefined ? 1 : 1 - x / p.K)];
}

/** Erhaltungsgröße V = d·x − c·ln x + b·y − a·ln y (nur ohne Schranke konstant). */
export function lvInvariant(p: LvParams, x: number, y: number): number {
  return p.d * x - p.c * Math.log(x) + p.b * y - p.a * Math.log(y);
}

/** Längste Zeit, bis zu der nach der Periode gesucht wird. */
export const LV_MAX_PERIOD = 300;

export interface Cycle {
  /** Dauer eines Umlaufs */
  period: number;
  /** Mittelwerte über einen Umlauf */
  meanX: number;
  meanY: number;
  maxX: number;
  maxY: number;
  minX: number;
  minY: number;
}

/**
 * Ein Umlauf um das Gleichgewicht (nur ohne Schranke): Periode, Mittelwerte und
 * Extremwerte. Der Umlauf ist vollendet, wenn der Winkel um das Gleichgewicht
 * 360° erreicht. `null` beim Start im Gleichgewicht oder wenn die Periode über
 * `LV_MAX_PERIOD` liegt.
 */
export function lvCycle(p: LvParams, x0: number, y0: number, dt = LV_DT): Cycle | null {
  const eq = lvEquilibrium({ ...p, K: undefined })!;
  const u = (x: number) => x / eq[0] - 1;
  const w = (y: number) => y / eq[1] - 1;
  if (Math.hypot(u(x0), w(y0)) < 1e-6) return null;
  let x = x0;
  let y = y0;
  let turned = 0;
  let angle = Math.atan2(w(y), u(x));
  let sx = 0;
  let sy = 0;
  const c: Cycle = { period: 0, meanX: 0, meanY: 0, maxX: x0, maxY: y0, minX: x0, minY: y0 };
  for (let i = 0; i * dt < LV_MAX_PERIOD; i++) {
    const [nx, ny] = lvStep(p, x, y, dt);
    const next = Math.atan2(w(ny), u(nx));
    let turn = next - angle;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    // Anteil des letzten Schritts bis zur vollen Umdrehung
    const share = Math.abs(turned + turn) >= 2 * Math.PI ? (2 * Math.PI - Math.abs(turned)) / Math.abs(turn) : 1;
    const ex = x + share * (nx - x);
    const ey = y + share * (ny - y);
    sx += ((x + ex) / 2) * share * dt;
    sy += ((y + ey) / 2) * share * dt;
    c.maxX = Math.max(c.maxX, ex);
    c.maxY = Math.max(c.maxY, ey);
    c.minX = Math.min(c.minX, ex);
    c.minY = Math.min(c.minY, ey);
    if (share < 1 || Math.abs(turned + turn) >= 2 * Math.PI) {
      c.period = (i + share) * dt;
      c.meanX = sx / c.period;
      c.meanY = sy / c.period;
      return c;
    }
    turned += turn;
    angle = next;
    x = nx;
    y = ny;
  }
  return null;
}

/* ================ logistische Folge ================ */

export const logisticStep = (r: number, x: number): number => r * x * (1 - x);

export function logistic(r: number, x0: number, n: number): number[] {
  const out = [x0];
  let x = x0;
  for (let i = 0; i < n; i++) out.push((x = logisticStep(r, x)));
  return out;
}

/** Fester Wert 1 − 1/r (nur für r > 1 in (0; 1)). */
export const fixedPoint = (r: number): number => 1 - 1 / r;

/** Betrag der Ableitung f′(x) = r·(1 − 2x). */
export const slopeAt = (r: number, x: number): number => Math.abs(r * (1 - 2 * x));

/** |f′| an den beiden festen Werten 0 und 1 − 1/r: r beziehungsweise |2 − r|. */
export const fixedSlopes = (r: number): [number, number] => [Math.abs(r), Math.abs(2 - r)];

/** Bekannte Stellen der Periodenverdopplung: ab r₁ Periode 2, ab r₂ Periode 4 … */
export const DOUBLINGS: readonly number[] = [3, 1 + Math.sqrt(6), 3.5440903596, 3.5644072661, 3.5687594196];
export const R_INFINITY = 3.569945672;
export const FEIGENBAUM = 4.6692016;
/** Beginn des Fensters mit Periode 3. */
export const WINDOW3 = 1 + Math.sqrt(8);

export type Behaviour =
  | { kind: 'fixed'; value: number }
  | { kind: 'period'; period: number; values: number[] }
  | { kind: 'chaos'; lyapunov: number }
  | { kind: 'open' }
  | { kind: 'diverges' };

/** Verhalten auf lange Sicht. */
export function classify(r: number, x0 = 0.3141): Behaviour {
  // Bis r = 1 ist 0 der Grenzwert (bei r = 1 so langsam, dass die Rechnung ihn nicht erreicht)
  if (r >= 0 && r <= 1) return { kind: 'fixed', value: 0 };
  let x = x0;
  for (let i = 0; i < 50_000; i++) {
    x = logisticStep(r, x);
    if (!(x > -1e6 && x < 1e6)) return { kind: 'diverges' };
  }
  if (r > 4) return { kind: 'diverges' };
  const tail = [x];
  for (let i = 0; i < 640; i++) tail.push((x = logisticStep(r, x)));
  for (let p = 1; p <= 64; p++) {
    let same = true;
    for (let i = tail.length - 1; i >= tail.length - 256 && same; i--) same = Math.abs(tail[i]! - tail[i - p]!) < 1e-9;
    if (!same) continue;
    const values = tail.slice(-p).sort((a, b) => a - b);
    return p === 1 ? { kind: 'fixed', value: values[0]! } : { kind: 'period', period: p, values };
  }
  const l = lyapunov(r, x, 100_000);
  return l > 0.005 ? { kind: 'chaos', lyapunov: l } : { kind: 'open' };
}

/** Lyapunov-Exponent: Mittelwert von ln |f′(x)| längs der Folge. */
export function lyapunov(r: number, x0: number, n: number): number {
  let x = x0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += Math.log(Math.max(slopeAt(r, x), 1e-12));
    x = logisticStep(r, x);
  }
  return sum / n;
}

/** Werte, die die Folge nach dem Einschwingen annimmt. */
export function attractor(r: number, skip = 600, keep = 200, x0 = 0.3141): number[] {
  let x = x0;
  for (let i = 0; i < skip; i++) x = logisticStep(r, x);
  const out: number[] = [];
  for (let i = 0; i < keep; i++) out.push((x = logisticStep(r, x)));
  return out;
}

/** Ausschnitte des Feigenbaum-Diagramms. */
export interface Window {
  r: readonly [number, number];
  x: readonly [number, number];
}
export const WINDOWS = {
  ganz: { r: [2.5, 4], x: [0, 1] },
  kaskade: { r: [3.4, 3.6], x: [0.3, 0.95] },
  fein: { r: [3.54, 3.575], x: [0.8, 0.92] },
  drei: { r: [3.8, 3.87], x: [0, 1] },
  kopie: { r: [3.825, 3.857], x: [0.43, 0.56] },
} as const satisfies Record<string, Window>;
export type WindowId = keyof typeof WINDOWS;
export const WINDOW_IDS = Object.keys(WINDOWS) as WindowId[];

/** Abstand zweier Folgen mit den Startwerten x₀ und x₀ + delta. */
export function separation(r: number, x0: number, delta: number, n: number): { a: number[]; b: number[]; d: number[] } {
  const a = logistic(r, x0, n);
  const b = logistic(r, x0 + delta, n);
  return { a, b, d: a.map((x, i) => Math.abs(x - b[i]!)) };
}

/** Erster Schritt, bei dem der Abstand größer als `limit` ist. */
export function firstApart(d: readonly number[], limit = 0.1): number | null {
  const i = d.findIndex((x) => x > limit);
  return i < 0 ? null : i;
}

/* ================ Fraktale ================ */

/** Koch-Kurve: eine Strecke nach n Schritten (Spitze jeweils links zur Laufrichtung). */
export function kochEdge(a: Pt, b: Pt, n: number): Pt[] {
  let pts: Pt[] = [a, b];
  const c = Math.cos(Math.PI / 3);
  const s = Math.sin(Math.PI / 3);
  for (let k = 0; k < n; k++) {
    const next: Pt[] = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const A = pts[i]!;
      const B = pts[i + 1]!;
      const dx = (B[0] - A[0]) / 3;
      const dy = (B[1] - A[1]) / 3;
      const P: Pt = [A[0] + dx, A[1] + dy];
      next.push(A, P, [P[0] + dx * c - dy * s, P[1] + dx * s + dy * c], [A[0] + 2 * dx, A[1] + 2 * dy]);
    }
    next.push(pts[pts.length - 1]!);
    pts = next;
  }
  return pts;
}

/** Koch-Schneeflocke (geschlossener Linienzug, Startdreieck mit Seitenlänge 1, ohne Wiederholung des Anfangs). */
export function koch(n: number): Pt[] {
  const h = Math.sqrt(3) / 2;
  const corners: Pt[] = [
    [0, 0],
    [0.5, h],
    [1, 0],
  ];
  return corners.flatMap((p, i) => kochEdge(p, corners[(i + 1) % 3]!, n).slice(0, -1));
}

export const kochSegments = (n: number): number => 3 * 4 ** n;
export const kochPerimeter = (n: number): number => 3 * (4 / 3) ** n;
/** Fläche der Schneeflocke als Vielfaches des Startdreiecks: 8/5 − 3/5·(4/9)ⁿ. */
export const kochAreaFactor = (n: number): number => 8 / 5 - (3 / 5) * (4 / 9) ** n;

/** Sierpinski-Dreieck: die übrig bleibenden Dreiecke nach n Schritten. */
export function sierpinski(n: number): [Pt, Pt, Pt][] {
  let tris: [Pt, Pt, Pt][] = [
    [
      [0, 0],
      [1, 0],
      [0.5, Math.sqrt(3) / 2],
    ],
  ];
  const m = (P: Pt, Q: Pt): Pt => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  for (let k = 0; k < n; k++) {
    const next: [Pt, Pt, Pt][] = [];
    for (const [A, B, C] of tris) {
      const AB = m(A, B);
      const BC = m(B, C);
      const CA = m(C, A);
      next.push([A, AB, CA], [AB, B, BC], [CA, BC, C]);
    }
    tris = next;
  }
  return tris;
}

/** Cantor-Menge: die übrig bleibenden Strecken nach n Schritten. */
export function cantor(n: number): [number, number][] {
  let parts: [number, number][] = [[0, 1]];
  for (let k = 0; k < n; k++)
    parts = parts.flatMap(([a, b]): [number, number][] => {
      const t = (b - a) / 3;
      return [
        [a, a + t],
        [b - t, b],
      ];
    });
  return parts;
}

/** Chaos-Spiel: Punkte, die jeweils halb auf eine zufällig gewählte Ecke zugehen. */
export function chaosGame(count: number, seed = 7): Pt[] {
  const rand = seededRandom(seed);
  const corners: Pt[] = [
    [0, 0],
    [1, 0],
    [0.5, Math.sqrt(3) / 2],
  ];
  let [x, y] = [0.3, 0.2];
  const out: Pt[] = [];
  for (let i = 0; i < count + 10; i++) {
    const c = corners[Math.floor(rand() * 3)]!;
    x = (x + c[0]) / 2;
    y = (y + c[1]) / 2;
    if (i >= 10) out.push([x, y]);
  }
  return out;
}

/** Ähnlichkeitsdimension ln N / ln s: N Kopien, jede um den Faktor s verkleinert. */
export const similarityDimension = (parts: number, factor: number): number => Math.log(parts) / Math.log(factor);

/* ================ Küstenlänge ================ */

export type CoastId = 'bogen' | 'kueste' | 'koch';

/** Künstliche Linien von (0|0) nach (1|0). */
export function coastLine(id: CoastId): Pt[] {
  if (id === 'koch') return kochEdge([0, 0], [1, 0], 6);
  if (id === 'bogen') {
    // Halbkreis über der Strecke, Länge π/2
    return Array.from({ length: 721 }, (_, i) => {
      const t = Math.PI * (1 - i / 720);
      return [0.5 + 0.5 * Math.cos(t), 0.5 * Math.sin(t)];
    });
  }
  // Zufällige Küste: Mittelpunktverschiebung mit fester Saat
  const rand = seededRandom(2024);
  let pts: Pt[] = [
    [0, 0],
    [1, 0],
  ];
  for (let k = 0; k < 10; k++) {
    const next: Pt[] = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i]!;
      const [bx, by] = pts[i + 1]!;
      const shift = (rand() - 0.5) * 1.05;
      next.push(pts[i]!, [(ax + bx) / 2 - (by - ay) * shift, (ay + by) / 2 + (bx - ax) * shift]);
    }
    next.push(pts[pts.length - 1]!);
    pts = next;
  }
  return pts;
}

export interface Ruler {
  /** Ecken der Messstrecken */
  points: Pt[];
  /** Ganze Messstrecken */
  count: number;
  /** Gemessene Länge einschließlich des Reststücks */
  length: number;
}

/** Zirkelverfahren: Von Punkt zu Punkt auf der Linie mit der festen Strecke s. */
export function rulerWalk(line: readonly Pt[], s: number): Ruler {
  let [cx, cy] = line[0]!;
  const points: Pt[] = [[cx, cy]];
  let i = 0;
  let [px, py] = line[0]!;
  while (i + 1 < line.length) {
    const [qx, qy] = line[i + 1]!;
    if (Math.hypot(qx - cx, qy - cy) < s * (1 - 1e-9)) {
      i++;
      [px, py] = [qx, qy];
      continue;
    }
    // Schnitt der Strecke P → Q mit dem Kreis um C
    const dx = qx - px;
    const dy = qy - py;
    const fx = px - cx;
    const fy = py - cy;
    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - s * s;
    const t = Math.min(1, Math.max(0, (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a)));
    cx = px + t * dx;
    cy = py + t * dy;
    points.push([cx, cy]);
    [px, py] = [cx, cy];
  }
  const count = points.length - 1;
  const end = line[line.length - 1]!;
  const rest = Math.hypot(end[0] - cx, end[1] - cy);
  if (rest > 1e-9) points.push([end[0], end[1]]);
  return { points, count, length: count * s + rest };
}

/** Lineallängen der Küsten-Ansicht (Stufe 0 bis 5); bei der Koch-Kurve 3⁻ᵏ. */
export const rulerLength = (id: CoastId, k: number): number => (id === 'koch' ? 3 ** -k : 2 ** -(k + 1));
export const RULER_STEPS = 5;

export function measureCoast(id: CoastId, line: readonly Pt[], k: number): Ruler {
  // Koch-Kurve: Die Ecken der Stufe k liegen genau im Abstand 3⁻ᵏ auf der Kurve.
  if (id === 'koch') return { points: kochEdge([0, 0], [1, 0], k), count: 4 ** k, length: (4 / 3) ** k };
  return rulerWalk(line, rulerLength(id, k));
}

/** Aus der Steigung von ln L über ln s: L ~ s^(1 − D). */
export function dimensionFromLengths(s: readonly number[], L: readonly number[]): number {
  const x = s.map(Math.log);
  const y = L.map(Math.log);
  const mx = x.reduce((a, b) => a + b, 0) / x.length;
  const my = y.reduce((a, b) => a + b, 0) / y.length;
  let num = 0;
  let den = 0;
  x.forEach((v, i) => {
    num += (v - mx) * (y[i]! - my);
    den += (v - mx) ** 2;
  });
  return 1 - num / den;
}

/* ================ Mandelbrot-Menge ================ */

export const MANDEL_MAX = 200;

/** Schritte bis |z| > 2 für z(n+1) = z(n)² + c, z(0) = 0; `MANDEL_MAX`, wenn die Folge beschränkt bleibt. */
export function escapeTime(cr: number, ci: number, max = MANDEL_MAX): number {
  let x = 0;
  let y = 0;
  for (let i = 0; i < max; i++) {
    const nx = x * x - y * y + cr;
    y = 2 * x * y + ci;
    x = nx;
    if (x * x + y * y > 4) return i + 1;
  }
  return max;
}

export function mandelOrbit(cr: number, ci: number, n: number): Pt[] {
  const out: Pt[] = [[0, 0]];
  let [x, y] = [0, 0];
  for (let i = 0; i < n; i++) {
    [x, y] = [x * x - y * y + cr, 2 * x * y + ci];
    out.push([x, y]);
    if (x * x + y * y > 16) break;
  }
  return out;
}

/** Zum reellen c ∈ [−2; 0,25] gehört die logistische Folge mit r = 1 + √(1 − 4c). */
export const rOfC = (c: number): number => 1 + Math.sqrt(1 - 4 * c);
export const cOfR = (r: number): number => (r * (2 - r)) / 4;
