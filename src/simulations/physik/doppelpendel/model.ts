/**
 * Rechenlogik zum Doppelpendel: Punktmassen an masselosen, starren Stangen (ebene Bewegung),
 * Runge-Kutta 4 mit fester Schrittweite, kleine Schwingungen, Empfindlichkeit, Karte der
 * Startwinkel und logistische Abbildung. Ohne Zeichnen und ohne Zustand der Seite.
 *
 * Winkel werden gegen die Senkrechte gemessen (0 = hängt nach unten) und nicht auf ±180°
 * begrenzt: So lassen sich Überschläge zählen.
 */

/** Fallbeschleunigung in m/s² (Normwert 9,80665, auf drei Stellen). */
export const G = 9.81;
export const DEG = Math.PI / 180;

/** Feste Schrittweite der Bahnen in s (gleiche Einstellung ergibt dasselbe Bild). */
export const H = 0.002;
/** Abstand der gespeicherten Punkte in s. */
export const SAMPLE = 0.02;
/** Längste gerechnete Zeit in s. */
export const T_END = 60;
/** Zustand [θ1, θ2, ω1, ω2] in rad und rad/s. */
export type State = [number, number, number, number];

export interface Pendulum {
  m1: number;
  m2: number;
  l1: number;
  l2: number;
}

export type Method = 'rk4' | 'euler';

export interface Options {
  /** Schrittweite in s. */
  h?: number;
  /** Reibung: Kraft −gamma·m·v auf jede Masse, in 1/s. */
  gamma?: number;
  method?: Method;
}

/** Winkel auf (−π, π] bringen. */
export function wrap(a: number): number {
  const t = a % (2 * Math.PI);
  if (t > Math.PI) return t - 2 * Math.PI;
  if (t <= -Math.PI) return t + 2 * Math.PI;
  return t;
}

export const startState = (a1Deg: number, a2Deg: number): State => [a1Deg * DEG, a2Deg * DEG, 0, 0];

/**
 * Winkelbeschleunigungen aus den beiden Lagrange-Gleichungen (2×2-System M·θ̈ = r):
 *   (m1+m2)·l1·θ̈1 + m2·l2·cos Δ·θ̈2 = −m2·l2·sin Δ·ω2² − (m1+m2)·g·sin θ1
 *   l1·cos Δ·θ̈1 + l2·θ̈2 = l1·sin Δ·ω1² − g·sin θ2
 * mit Δ = θ1 − θ2. Die Reibung −gamma·v auf jede Masse ergibt genau −gamma·ω.
 */
export function accelerations(s: State, P: Pendulum, gamma = 0, g = G): [number, number] {
  const [t1, t2, w1, w2] = s;
  const { m1, m2, l1, l2 } = P;
  const sin = Math.sin(t1 - t2);
  const cos = Math.cos(t1 - t2);
  const a = (m1 + m2) * l1;
  const b = m2 * l2 * cos;
  const c = l1 * cos;
  const d = l2;
  const r1 = -m2 * l2 * sin * w2 * w2 - (m1 + m2) * g * Math.sin(t1);
  const r2 = l1 * sin * w1 * w1 - g * Math.sin(t2);
  const det = a * d - b * c;
  return [(r1 * d - b * r2) / det - gamma * w1, (a * r2 - r1 * c) / det - gamma * w2];
}

export function derivative(s: State, P: Pendulum, gamma = 0): State {
  const [a1, a2] = accelerations(s, P, gamma);
  return [s[2], s[3], a1, a2];
}

const add = (a: State, b: State, k: number): State => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2], a[3] + k * b[3]];

/** Ein Schritt der Länge h. */
export function step(s: State, P: Pendulum, h: number, gamma = 0, method: Method = 'rk4'): State {
  const k1 = derivative(s, P, gamma);
  if (method === 'euler') return add(s, k1, h);
  const k2 = derivative(add(s, k1, h / 2), P, gamma);
  const k3 = derivative(add(s, k2, h / 2), P, gamma);
  const k4 = derivative(add(s, k3, h), P, gamma);
  const w = h / 6;
  return [
    s[0] + w * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    s[1] + w * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    s[2] + w * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    s[3] + w * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
  ];
}

/**
 * Unterteilung eines Schritts: Bei sehr ungleichen Massen oder Längen und schneller Bewegung ist
 * der feste Schritt zu grob (Energiefehler bis über 50 %). Die Zahl der Teilschritte hängt nur
 * vom Zustand ab, die Rechnung bleibt also wiederholbar. Bei gleichen Massen und Längen bleibt
 * es im üblichen Bereich bei einem Schritt.
 */
export function substeps(s: State, P: Pendulum, h: number, limit: number): number {
  const uneven = Math.sqrt((P.m1 + P.m2) / P.m1) * Math.sqrt(Math.max(P.l1 / P.l2, P.l2 / P.l1));
  return Math.min(64, Math.max(1, Math.ceil((h * (Math.abs(s[2]) + Math.abs(s[3])) * uneven) / limit)));
}

/** RK4-Schritt der Länge h, bei Bedarf in gleiche Teile zerlegt. */
export function fineStep(s: State, P: Pendulum, h: number, gamma = 0, limit = 0.1): State {
  const k = substeps(s, P, h, limit);
  let out = s;
  for (let i = 0; i < k; i++) out = step(out, P, h / k, gamma);
  return out;
}

/* ---------------- Energie und Lage ---------------- */

export function kineticEnergy(s: State, P: Pendulum): number {
  const [t1, t2, w1, w2] = s;
  const { m1, m2, l1, l2 } = P;
  const v1sq = (l1 * w1) ** 2;
  const v2sq = v1sq + (l2 * w2) ** 2 + 2 * l1 * l2 * w1 * w2 * Math.cos(t1 - t2);
  return 0.5 * m1 * v1sq + 0.5 * m2 * v2sq;
}

/** Lageenergie über der Ruhelage (hängt ruhig = 0 J). */
export function potentialEnergy(s: State, P: Pendulum, g = G): number {
  const { m1, m2, l1, l2 } = P;
  return (m1 + m2) * g * l1 * (1 - Math.cos(s[0])) + m2 * g * l2 * (1 - Math.cos(s[1]));
}

export const energy = (s: State, P: Pendulum): number => kineticEnergy(s, P) + potentialEnergy(s, P);

/** Kleinste Energie über der Ruhelage, mit der die untere Stange überschlagen kann. */
export const flipEnergyLower = (P: Pendulum, g = G): number => 2 * P.m2 * g * P.l2;
/** Kleinste Energie über der Ruhelage, mit der die obere Stange überschlagen kann. */
export const flipEnergyUpper = (P: Pendulum, g = G): number => 2 * (P.m1 + P.m2) * g * P.l1;

/** Positionen der beiden Massen in m (Aufhängung im Ursprung, y nach oben). */
export function positions(s: State, P: Pendulum): [[number, number], [number, number]] {
  const x1 = P.l1 * Math.sin(s[0]);
  const y1 = -P.l1 * Math.cos(s[0]);
  return [
    [x1, y1],
    [x1 + P.l2 * Math.sin(s[1]), y1 - P.l2 * Math.cos(s[1])],
  ];
}

/** Zahl der Überschläge: wie oft ein Winkel eine volle halbe Drehung über die Mitte hinaus geht. */
export const turns = (angle: number): number => Math.floor((angle + Math.PI) / (2 * Math.PI));

/**
 * Unterschied zweier Zustände als Winkel in Grad: Winkelabstände (auf ±180° gebracht) und
 * Geschwindigkeitsabstände, die durch die Eigenfrequenz √(g/l1) geteilt werden.
 */
export function distance(a: State, b: State, P: Pendulum): number {
  const w0 = Math.sqrt(G / P.l1);
  return Math.hypot(wrap(a[0] - b[0]), wrap(a[1] - b[1]), (a[2] - b[2]) / w0, (a[3] - b[3]) / w0) / DEG;
}

/* ---------------- Gespeicherte Bahn ---------------- */

/** Eine Bahn, die nur so weit gerechnet wird, wie sie gebraucht wird. */
export class Orbit {
  readonly h: number;
  readonly gamma: number;
  readonly method: Method;
  /** Schritte zwischen zwei gespeicherten Punkten. */
  readonly every: number;
  /** Zeit zwischen zwei gespeicherten Punkten in s. */
  readonly dt: number;
  private data: State[];
  private head: State;
  /** Überschläge (unten, oben) bis zum gespeicherten Punkt. */
  private flips: [number, number][];

  constructor(
    readonly pendulum: Pendulum,
    start: State,
    o: Options = {},
  ) {
    this.h = o.h ?? H;
    this.gamma = o.gamma ?? 0;
    this.method = o.method ?? 'rk4';
    this.every = Math.max(1, Math.round(SAMPLE / this.h));
    this.dt = this.every * this.h;
    this.data = [start];
    this.head = start;
    this.flips = [[0, 0]];
  }

  /** Zeit in s, bis zu der gerechnet ist. */
  get reached(): number {
    return (this.data.length - 1) * this.dt;
  }

  /**
   * Bis zur Zeit t rechnen, höchstens `budget` Schritte. Gibt `true` zurück, wenn t erreicht ist.
   */
  advance(t: number, budget = Number.POSITIVE_INFINITY): boolean {
    const need = Math.ceil(Math.min(t, T_END) / this.dt - 1e-9) + 1;
    let used = 0;
    while (this.data.length < need && used < budget) {
      let [low, up] = this.flips[this.flips.length - 1]!;
      for (let i = 0; i < this.every; i++) {
        // Die absichtlich groben Verfahren (Euler, großer Schritt) werden nicht verfeinert
        const next = this.method === 'rk4' && this.h <= H ? fineStep(this.head, this.pendulum, this.h, this.gamma) : step(this.head, this.pendulum, this.h, this.gamma, this.method);
        low += Math.abs(turns(next[1]) - turns(this.head[1]));
        up += Math.abs(turns(next[0]) - turns(this.head[0]));
        this.head = next;
      }
      used += this.every;
      this.data.push(this.head);
      this.flips.push([low, up]);
    }
    return this.data.length >= need;
  }

  /** Zustand zur Zeit t (zwischen gespeicherten Punkten linear gemittelt). */
  at(t: number): State {
    const u = Math.max(0, Math.min(T_END, t));
    this.advance(u);
    const x = u / this.dt;
    const i = Math.min(this.data.length - 1, Math.floor(x + 1e-9));
    const f = x - i;
    const a = this.data[i]!;
    if (f < 1e-6 || i + 1 >= this.data.length) return a;
    const b = this.data[i + 1]!;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
  }

  /** Überschläge der unteren und der oberen Stange bis zur Zeit t. */
  flipsUntil(t: number): { lower: number; upper: number } {
    this.advance(t);
    const i = Math.min(this.flips.length - 1, Math.floor(Math.max(0, Math.min(T_END, t)) / this.dt + 1e-9));
    const [lower, upper] = this.flips[i]!;
    return { lower, upper };
  }

  /** Index des gespeicherten Punkts zur Zeit t. */
  index(t: number): number {
    return Math.min(this.data.length - 1, Math.floor(Math.max(0, Math.min(T_END, t)) / this.dt + 1e-9));
  }

  sample(i: number): State {
    return this.data[i]!;
  }
}

/** Größter Betrag der Energieabweichung gegen den Start bis zur Zeit t, bezogen auf die Startenergie. */
export function energyDrift(o: Orbit, t: number): number {
  o.advance(t);
  const e0 = energy(o.sample(0), o.pendulum);
  const n = o.index(t);
  let worst = 0;
  for (let i = 0; i <= n; i += 1) worst = Math.max(worst, Math.abs(energy(o.sample(i), o.pendulum) - e0));
  return e0 > 1e-12 ? worst / e0 : 0;
}

/**
 * Energieanteile mit den angezeigten Nachkommastellen, sodass Summe und Teile zusammenpassen:
 * Ohne Reibung bleibt die gerundete Gesamtenergie fest und die Lageenergie ergänzt die Bewegungsenergie.
 */
export function energyParts(s: State, P: Pendulum, digits = 2): { kin: number; pot: number; total: number } {
  const f = 10 ** digits;
  const r = (x: number) => Math.round(x * f) / f;
  // Kleiner Zuschlag: sonst kippt ein Wert genau auf der Rundungsgrenze durch Rechenrauschen
  const total = r(energy(s, P) + 1e-5);
  const kin = Math.min(total, r(kineticEnergy(s, P)));
  return { kin, pot: Math.round((total - kin) * f) / f, total };
}

/* ---------------- Kleine Schwingungen ---------------- */

export interface Mode {
  /** ω² in s⁻². */
  omega2: number;
  omega: number;
  /** Frequenz in Hz. */
  f: number;
  /** Periodendauer in s. */
  period: number;
  /** Verhältnis θ2/θ1 in dieser Eigenschwingung. */
  ratio: number;
}

/**
 * Die beiden Eigenschwingungen für kleine Winkel: ω² sind die Nullstellen von
 *   m1·l1·l2·ω⁴ − (m1+m2)·g·(l1+l2)·ω² + (m1+m2)·g² = 0.
 * Die langsame ist gleichsinnig (θ2/θ1 > 0), die schnelle gegensinnig.
 */
export function eigenModes(P: Pendulum, g = G): [Mode, Mode] {
  const { m1, m2, l1, l2 } = P;
  const a = m1 * l1 * l2;
  const b = (m1 + m2) * g * (l1 + l2);
  const c = (m1 + m2) * g * g;
  const root = Math.sqrt(b * b - 4 * a * c);
  const make = (omega2: number): Mode => {
    const omega = Math.sqrt(omega2);
    return { omega2, omega, f: omega / (2 * Math.PI), period: (2 * Math.PI) / omega, ratio: (omega2 * l1) / (g - omega2 * l2) };
  };
  return [make((b - root) / (2 * a)), make((b + root) / (2 * a))];
}

export type ModeChoice = 'gleich' | 'gegen' | 'mix';

/**
 * Lösung der linearisierten Gleichungen (Start in Ruhe). `gleich`/`gegen`: reine
 * Eigenschwingung mit θ1 = amp; `mix`: nur das obere Pendel wird um amp ausgelenkt.
 */
export function linearSolution(P: Pendulum, ampDeg: number, choice: ModeChoice): { coeff: [number, number]; modes: [Mode, Mode]; angle: (t: number) => [number, number] } {
  const modes = eigenModes(P);
  const [s, f] = modes;
  let c1 = 0;
  let c2 = 0;
  if (choice === 'gleich') c1 = ampDeg;
  else if (choice === 'gegen') c2 = ampDeg;
  else {
    // θ1(0) = amp = c1 + c2 und θ2(0) = 0 = r1·c1 + r2·c2
    c1 = (ampDeg * f.ratio) / (f.ratio - s.ratio);
    c2 = ampDeg - c1;
  }
  const angle = (t: number): [number, number] => {
    const u = c1 * Math.cos(s.omega * t);
    const v = c2 * Math.cos(f.omega * t);
    return [u + v, s.ratio * u + f.ratio * v];
  };
  return { coeff: [c1, c2], modes, angle };
}

/** Periodendauer des einfachen Pendels für kleine Winkel. */
export const simplePeriod = (length: number, g = G): number => 2 * Math.PI * Math.sqrt(length / g);

/** Bahn eines einfachen Pendels (Winkel in rad) als Vergleich: in Ruhe gestartet, mit Reibung gamma. */
export function simpleOrbit(length: number, angleDeg: number, gamma = 0, tEnd = T_END, h = H): (t: number) => number {
  const every = Math.max(1, Math.round(SAMPLE / h));
  const dt = every * h;
  const data = [angleDeg * DEG];
  let th = angleDeg * DEG;
  let w = 0;
  const acc = (a: number, v: number) => -(G / length) * Math.sin(a) - gamma * v;
  const steps = Math.ceil(tEnd / dt - 1e-9);
  for (let n = 0; n < steps; n++) {
    for (let i = 0; i < every; i++) {
      const a1 = acc(th, w);
      const a2 = acc(th + (h / 2) * w, w + (h / 2) * a1);
      const a3 = acc(th + (h / 2) * (w + (h / 2) * a1), w + (h / 2) * a2);
      const a4 = acc(th + h * (w + (h / 2) * a2), w + h * a3);
      th += h * w + ((h * h) / 6) * (a1 + a2 + a3);
      w += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    }
    data.push(th);
  }
  return (t: number) => {
    const x = Math.max(0, Math.min(tEnd, t)) / dt;
    const i = Math.min(data.length - 1, Math.floor(x + 1e-9));
    const f = x - i;
    const a = data[i]!;
    return i + 1 < data.length ? a + (data[i + 1]! - a) * f : a;
  };
}

/* ---------------- Empfindlichkeit ---------------- */

export interface Point {
  t: number;
  /** Unterschied in Grad. */
  d: number;
}

/** Unterschied zweier Bahnen alle SAMPLE s bis tMax. */
export function differences(a: Orbit, b: Orbit, tMax = T_END): Point[] {
  a.advance(tMax);
  b.advance(tMax);
  const out: Point[] = [];
  const n = Math.min(a.index(tMax), b.index(tMax));
  const every = Math.max(1, Math.round(SAMPLE / a.dt));
  for (let i = 0; i <= n; i += every) {
    const t = i * a.dt;
    out.push({ t, d: distance(a.sample(i), b.at(t), a.pendulum) });
  }
  return out;
}

/** Ab diesem Unterschied (in Grad) gilt das Wachstum als gesättigt. */
export const SATURATED = 30;

export interface Growth {
  /** Lyapunov-Exponent dieses Laufs in 1/s, `null`, wenn kein exponentielles Wachstum messbar ist. */
  lambda: number | null;
  /** Verdopplungszeit in s. */
  doubling: number | null;
  /** Ausgleichsgerade ln d = icpt + lambda·t. */
  icpt: number;
  /** Zeitfenster der Messung. */
  from: number;
  to: number;
  /** Zeitpunkt, an dem der Unterschied zum ersten Mal SATURATED erreicht (sonst `null`). */
  saturatedAt: number | null;
  /** Mittlerer Unterschied danach in Grad. */
  level: number | null;
}

/**
 * Lyapunov-Exponent als Steigung der Ausgleichsgeraden an ln d(t) im Wachstumsbereich:
 * vom ersten Überschreiten des Dreifachen des Startwerts bis zum ersten Erreichen von 30°.
 * Ohne ein Wachstum um mindestens das Hundertfache wird nichts behauptet.
 */
export function growthFit(points: readonly Point[]): Growth {
  const none: Growth = { lambda: null, doubling: null, icpt: 0, from: 0, to: 0, saturatedAt: null, level: null };
  if (points.length < 4) return none;
  const d0 = points[0]!.d;
  const end = points.findIndex((p) => p.d >= SATURATED);
  if (end < 0) return none;
  const after = points.slice(end);
  const level = after.reduce((s, p) => s + p.d, 0) / after.length;
  const saturatedAt = points[end]!.t;
  const base = { ...none, saturatedAt, level };
  if (d0 <= 0 || points[end]!.d / d0 < 100) return base;
  let start = points.findIndex((p) => p.d >= 3 * d0);
  if (start < 0 || end - start < 5) start = 0;
  let n = 0;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = start; i <= end; i++) {
    const p = points[i]!;
    if (p.d <= 0) continue;
    const y = Math.log(p.d);
    n++;
    sx += p.t;
    sy += y;
    sxx += p.t * p.t;
    sxy += p.t * y;
  }
  const den = n * sxx - sx * sx;
  if (n < 4 || den <= 0) return base;
  const lambda = (n * sxy - sx * sy) / den;
  if (!(lambda > 0.05)) return base;
  return { lambda, doubling: Math.LN2 / lambda, icpt: (sy - lambda * sx) / n, from: points[start]!.t, to: saturatedAt, saturatedAt, level };
}

/** Erster Zeitpunkt, an dem der Unterschied die Toleranz überschreitet; `null`, wenn nie bis tMax. */
export function horizon(a: Orbit, b: Orbit, tolDeg: number, tMax = T_END): number | null {
  const step = Math.max(a.dt, b.dt);
  for (let t = 0; t <= tMax + 1e-9; t += step) {
    if (distance(a.at(t), b.at(t), a.pendulum) > tolDeg) return t;
  }
  return null;
}

/** Faustformel: Zeit, bis aus dem Messfehler δ die Toleranz wird, t = ln(Toleranz/δ)/λ. */
export const predictTime = (lambda: number, delta: number, tol: number): number => Math.log(tol / delta) / lambda;
/** Gewonnene Zeit, wenn die Messung um den Faktor `factor` genauer wird. */
export const gainTime = (lambda: number, factor: number): number => Math.log(factor) / lambda;

/* ---------------- Karte der Startwinkel ---------------- */

/** Schrittweite der Karte in s. */
export const MAP_H = 0.01;
/** Längste untersuchte Zeit der Karte in s. */
export const MAP_T = 15;

/** Zeit bis zum ersten Überschlag (einer Stange) oder `null`. Start in Ruhe. */
export function flipTime(P: Pendulum, a1Deg: number, a2Deg: number, tMax = MAP_T, h = MAP_H): number | null {
  let s = startState(a1Deg, a2Deg);
  if (energy(s, P) < Math.min(flipEnergyLower(P), flipEnergyUpper(P)) - 1e-9) return null;
  const n = Math.round(tMax / h);
  for (let i = 1; i <= n; i++) {
    s = fineStep(s, P, h, 0, 0.5);
    if (Math.abs(s[0]) > Math.PI || Math.abs(s[1]) > Math.PI) return i * h;
  }
  return null;
}

/**
 * Karte der Zeiten bis zum ersten Überschlag auf einem Gitter N × N über −180° … 180°.
 * Sie wird stückweise berechnet, erst grob, dann fein. Wegen der Spiegelsymmetrie
 * (a1, a2) → (−a1, −a2) genügt die halbe Fläche. Werte: Zeit in s, −1 = kein Überschlag, NaN = offen.
 */
export class FlipMap {
  readonly data: Float32Array;
  private queue: number[] = [];
  private pos = 0;
  /** Seitenlänge der Blöcke, die gerade gefüllt sind (1 = voll aufgelöst). */
  block = 16;

  constructor(
    readonly pendulum: Pendulum,
    readonly n = 101,
  ) {
    this.data = new Float32Array(n * n).fill(Number.NaN);
    const seen = new Uint8Array(n * n);
    for (let step = 16; step >= 1; step = step >> 1) {
      for (let j = 0; j < n; j += step) {
        for (let i = 0; i < n; i += step) {
          const k = j * n + i;
          if (!seen[k] && k <= n * n - 1 - k) {
            this.queue.push(k);
          }
          seen[k] = 1;
        }
      }
      this.queue.push(-step);
    }
  }

  /** Winkel zu Spalte bzw. Zeile in Grad (ungerade n: Mitte genau 0°). */
  angle(i: number): number {
    return -180 + (360 * i) / (this.n - 1);
  }

  get done(): boolean {
    return this.pos >= this.queue.length;
  }

  get progress(): number {
    return this.queue.length ? this.pos / this.queue.length : 1;
  }

  /** Rechnen, bis `more` false liefert oder alles fertig ist. */
  work(more: () => boolean): void {
    let count = 0;
    while (this.pos < this.queue.length) {
      const k = this.queue[this.pos]!;
      if (k < 0) {
        this.block = -k;
        this.pos++;
        continue;
      }
      const t = flipTime(this.pendulum, this.angle(k % this.n), this.angle(Math.floor(k / this.n)));
      const v = t === null ? -1 : t;
      this.data[k] = v;
      this.data[this.n * this.n - 1 - k] = v;
      this.pos++;
      if (++count % 8 === 0 && !more()) return;
    }
  }

  /** Wert am Punkt; solange er offen ist, der des nächsten gröberen Blocks. */
  value(i: number, j: number): number {
    for (let b = 1; b <= 16; b <<= 1) {
      const v = this.data[(j - (j % b)) * this.n + (i - (i % b))]!;
      if (!Number.isNaN(v)) return v;
    }
    return Number.NaN;
  }
}

/* ---------------- Logistische Abbildung ---------------- */

export const logistic = (r: number, x: number): number => r * x * (1 - x);

export function logisticSeries(r: number, x0: number, n: number): number[] {
  const out = [x0];
  for (let i = 0; i < n; i++) out.push(logistic(r, out[i]!));
  return out;
}

/** Lyapunov-Exponent der logistischen Abbildung: Mittel von ln|r·(1 − 2x)|. */
export function logisticLyapunov(r: number, x0 = 0.3, n = 100_000, skip = 200): number {
  let x = x0;
  for (let i = 0; i < skip; i++) x = logistic(r, x);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    x = logistic(r, x);
    sum += Math.log(Math.max(1e-12, Math.abs(r * (1 - 2 * x))));
  }
  return sum / n;
}

/** Punkte des Bifurkationsdiagramms: für jede Spalte die Werte nach dem Einschwingen. */
export function bifurcation(rMin: number, rMax: number, columns: number, keep = 150, skip = 400, x0 = 0.3): { r: number; xs: number[] }[] {
  const out: { r: number; xs: number[] }[] = [];
  for (let c = 0; c < columns; c++) {
    const r = rMin + ((rMax - rMin) * c) / (columns - 1);
    let x = x0;
    for (let i = 0; i < skip; i++) x = logistic(r, x);
    const xs: number[] = [];
    for (let i = 0; i < keep; i++) {
      x = logistic(r, x);
      xs.push(x);
    }
    out.push({ r, xs });
  }
  return out;
}

/** Periode des Attraktors (1, 2, 4, 8 …) oder `null` bei mehr als `max` (auch Chaos). */
// Startwert nicht 0,5: bei r = 4 führt er über 1 auf die 0 und täuscht Periode 1 vor
export function logisticPeriod(r: number, max = 32, x0 = 0.3): number | null {
  let x = x0;
  for (let i = 0; i < 100_000; i++) x = logistic(r, x);
  const first = x;
  for (let p = 1; p <= max; p++) {
    x = logistic(r, x);
    if (Math.abs(x - first) < 1e-6) return p;
  }
  return null;
}
