/**
 * Methode der kleinen Schritte: alle Formeln und Verfahren, ohne Zeichencode.
 *
 * Konstanten: Fallbeschleunigung g = 9,81 m/s² (gerundeter Ortsfaktor in
 * Mitteleuropa); Luftdichte ρ = 1,2 kg/m³ (trockene Luft, etwa 20 °C, 1013 hPa).
 * Luftwiderstand F = ½ · ρ · c_w · A · v². Die c_w-Werte sind gerundete
 * Richtwerte aus Schulbüchern und Tabellenwerken; in Wirklichkeit hängen sie von
 * Geschwindigkeit, Drehung und Oberfläche ab (Modellgrenze).
 */
export const G = 9.81;
export const RHO = 1.2;

/** Kaufmännisch runden (bei 5 vom Nullpunkt weg), wie beim Rechnen auf Papier. */
export function round(x: number, decimals: number): number {
  const f = 10 ** decimals;
  const r = Math.round(Math.abs(x) * f + 1e-7) / f;
  return x < 0 && r !== 0 ? -r : r;
}

/** Auf `digits` gültige Ziffern runden (so rechnet ein Rechner mit kurzer Mantisse). */
export function roundSig(x: number, digits: number): number {
  return x === 0 ? 0 : Number(x.toPrecision(digits));
}

/* ------------------------------------------------------------------ */
/* Körper                                                              */
/* ------------------------------------------------------------------ */

export type BodyId = 'springer' | 'schirm' | 'tropfen' | 'ball' | 'tt';

export interface Body {
  /** Masse in kg */
  m: number;
  /** Widerstandsbeiwert */
  cw: number;
  /** Stirnfläche in m² */
  A: number;
  /** Gezeigte Zeitspanne in s */
  T: number;
}

export const BODIES: Record<BodyId, Body> = {
  // Springer in Bauchlage, Fallschirm noch zu
  springer: { m: 80, cw: 1, A: 0.5, T: 20 },
  // Springer am geöffneten Schirm
  schirm: { m: 80, cw: 1.3, A: 30, T: 4 },
  // Regentropfen mit 2 mm Durchmesser (A = π · 1 mm², m = ρ_W · 4/3 π r³)
  tropfen: { m: 4.19e-6, cw: 0.6, A: 3.14e-6, T: 2.5 },
  // Fußball (Masse 430 g, Durchmesser 22 cm)
  ball: { m: 0.43, cw: 0.25, A: 0.038, T: 8 },
  // Tischtennisball (2,7 g, 40 mm)
  tt: { m: 0.0027, cw: 0.45, A: 0.00126, T: 3 },
};
export const BODY_IDS = Object.keys(BODIES) as BodyId[];

/** Widerstandskonstante k = ½ ρ c_w A in kg/m, sodass F = k · v². */
export const dragConstant = (cw: number, A: number): number => 0.5 * RHO * cw * A;
export const bodyK = (b: Body): number => dragConstant(b.cw, b.A);

/** Grenzgeschwindigkeit v_G = √(2 m g / (ρ c_w A)). */
export const terminalVelocity = (m: number, k: number): number => Math.sqrt((m * G) / k);

/** Genaue Lösung für den Fall aus der Ruhe: v = v_G·tanh(g t / v_G), s = v_G²/g · ln cosh(g t / v_G). */
export function fallExact(m: number, k: number, t: number): { v: number; s: number } {
  const vG = terminalVelocity(m, k);
  const x = (G * t) / vG;
  // ln cosh x = x + ln((1 + e^(−2x))/2) ist auch für große x stabil
  return { v: vG * Math.tanh(x), s: ((vG * vG) / G) * (x + Math.log((1 + Math.exp(-2 * x)) / 2)) };
}

/* ------------------------------------------------------------------ */
/* Verfahren                                                           */
/* ------------------------------------------------------------------ */

export type Method = 'euler' | 'cromer' | 'heun' | 'rk4';
export const METHODS: readonly Method[] = ['euler', 'cromer', 'heun', 'rk4'];
export const METHOD_NAMES: Record<Method, string> = { euler: 'Euler', cromer: 'Euler-Cromer', heun: 'Heun', rk4: 'Runge-Kutta 4' };
/** So oft wird die Kraft in einem Schritt berechnet. */
export const EVALS: Record<Method, number> = { euler: 1, cromer: 1, heun: 2, rk4: 4 };

export interface State {
  x: number;
  v: number;
}
export type Accel = (x: number, v: number) => number;

/** Ein Schritt der Länge `dt`. */
export function step(method: Method, a: Accel, s: State, dt: number): State {
  const { x, v } = s;
  if (method === 'euler') return { x: x + v * dt, v: v + a(x, v) * dt };
  if (method === 'cromer') {
    const vn = v + a(x, v) * dt;
    return { x: x + vn * dt, v: vn };
  }
  const k1x = v;
  const k1v = a(x, v);
  if (method === 'heun') {
    const k2x = v + k1v * dt;
    const k2v = a(x + k1x * dt, v + k1v * dt);
    return { x: x + ((k1x + k2x) / 2) * dt, v: v + ((k1v + k2v) / 2) * dt };
  }
  const k2x = v + (k1v * dt) / 2;
  const k2v = a(x + (k1x * dt) / 2, v + (k1v * dt) / 2);
  const k3x = v + (k2v * dt) / 2;
  const k3v = a(x + (k2x * dt) / 2, v + (k2v * dt) / 2);
  const k4x = v + k3v * dt;
  const k4v = a(x + k3x * dt, v + k3v * dt);
  return { x: x + ((k1x + 2 * k2x + 2 * k3x + k4x) / 6) * dt, v: v + ((k1v + 2 * k2v + 2 * k3v + k4v) / 6) * dt };
}

export interface Point extends State {
  t: number;
}

/** Anzahl der Schritte bis `T` (gerundet, damit 5/0,1 wirklich 50 ergibt). */
export const stepCount = (T: number, dt: number): number => Math.max(1, Math.round(T / dt));

export function integrate(method: Method, a: Accel, start: State, dt: number, n: number): Point[] {
  const out: Point[] = [{ t: 0, ...start }];
  let s = start;
  for (let i = 1; i <= n; i++) {
    s = step(method, a, s, dt);
    out.push({ t: i * dt, ...s });
  }
  return out;
}

/** Fall mit Luftwiderstand (Fallrichtung positiv): a = g − (k/m)·v·|v|. */
export const fallAccel =
  (m: number, k: number): Accel =>
  (_x, v) =>
    G - (k / m) * v * Math.abs(v);

/* ------------------------------------------------------------------ */
/* Ansicht „Idee“: Schritt für Schritt von Hand                        */
/* ------------------------------------------------------------------ */

export type MotionId = 'fall' | 'feder' | 'bremsen';

export interface Motion {
  m: number;
  /** Startort und Startgeschwindigkeit */
  x0: number;
  v0: number;
  /** Zeitspanne in s */
  T: number;
  /** Federkonstante (N/m), Reibungskraft (N) oder Widerstandskonstante k (kg/m) */
  k: number;
  R: number;
  D: number;
}
export const MOTIONS: Record<MotionId, Motion> = {
  // k = ½ · 1,2 · 1,0 · 0,5 = 0,3 kg/m
  fall: { m: 80, x0: 0, v0: 0, T: 10, k: 0.3, R: 0, D: 0 },
  feder: { m: 1, x0: 1, v0: 0, T: 4, k: 0, R: 0, D: 4 },
  // Vollbremsung: 7000 N Bremskraft, dazu Luftwiderstand mit k = 0,4 kg/m
  bremsen: { m: 1200, x0: 0, v0: 30, T: 6, k: 0.4, R: 7000, D: 0 },
};
export const MOTION_IDS = Object.keys(MOTIONS) as MotionId[];

/** Gesamtkraft in N (beim Bremsen null, sobald das Auto steht). */
export function force(id: MotionId, x: number, v: number): number {
  const p = MOTIONS[id];
  if (id === 'fall') return p.m * G - p.k * v * Math.abs(v);
  if (id === 'feder') return -p.D * x;
  return v > 0 ? -(p.R + p.k * v * v) : 0;
}

export interface Row {
  i: number;
  t: number;
  x: number;
  v: number;
  /** Kraft und Beschleunigung aus x und v dieser Zeile */
  F: number;
  a: number;
}

/**
 * Tabelle wie auf Papier: Jede Zeile wird mit den gerundeten Werten der Zeile
 * davor weitergerechnet (2 Nachkommastellen), damit sie exakt nachrechenbar ist.
 * F = gerundet(Kraft), a = gerundet(F/m), v_neu = gerundet(v + a·Δt),
 * x_neu = gerundet(x + v·Δt).
 */
export function handTable(id: MotionId, dt: number, n: number): Row[] {
  const p = MOTIONS[id];
  const rows: Row[] = [];
  let x = p.x0;
  let v = p.v0;
  for (let i = 0; i <= n; i++) {
    const F = round(force(id, x, v), 2);
    const a = round(F / p.m, 2);
    rows.push({ i, t: round(i * dt, 3), x, v, F, a });
    const nx = round(x + v * dt, 2);
    let nv = round(v + a * dt, 2);
    // Ein gebremstes Auto fährt nicht rückwärts
    if (id === 'bremsen' && nv < 0) nv = 0;
    x = nx;
    v = nv;
  }
  return rows;
}

/** Genaue Vergleichswerte (Ort und Geschwindigkeit) zur Bewegung. */
export function motionExact(id: MotionId, t: number): State {
  const p = MOTIONS[id];
  if (id === 'fall') {
    const e = fallExact(p.m, p.k, t);
    return { x: e.s, v: e.v };
  }
  if (id === 'feder') {
    const w = Math.sqrt(p.D / p.m);
    return { x: p.x0 * Math.cos(w * t), v: -p.x0 * w * Math.sin(w * t) };
  }
  // m v' = −R − k v²  →  v = √(R/k) · tan(φ0 − t·√(R k)/m), solange v > 0
  const c = Math.sqrt(p.R / p.k);
  const w = Math.sqrt(p.R * p.k) / p.m;
  const phi0 = Math.atan(p.v0 / c);
  const phi = Math.max(0, phi0 - w * t);
  return { x: (p.m / p.k) * Math.log(Math.cos(phi) / Math.cos(phi0)), v: c * Math.tan(phi) };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Schrittweite“: Fehler am Fall                              */
/* ------------------------------------------------------------------ */

/** Fallschirmspringer für die Fehlerbetrachtung: nach T Sekunden vergleichen. */
export const ERR_BODY = BODIES.springer;
export const ERR_T = 5;
export const ERR_STEPS: readonly number[] = [2.5, 1, 0.5, 0.25, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
export const DIGITS = 4;

/** Geschwindigkeit nach `T`; mit `digits` wird jede Zwischengröße gerundet. */
export function fallVelocity(method: Method, dt: number, T: number, digits = 0, body: Body = ERR_BODY): number {
  const k = bodyK(body);
  const a = fallAccel(body.m, k);
  const n = stepCount(T, dt);
  if (!digits) return integrate(method, a, { x: 0, v: 0 }, dt, n)[n]!.v;
  // Kurze Mantisse: a, der Zuwachs und das neue v werden gerundet
  let v = 0;
  for (let i = 0; i < n; i++) {
    const next = step(method, (x, u) => roundSig(a(x, u), digits), { x: 0, v }, dt);
    v = roundSig(next.v, digits);
  }
  return v;
}

export const fallError = (method: Method, dt: number, T = ERR_T, digits = 0): number => Math.abs(fallVelocity(method, dt, T, digits) - fallExact(ERR_BODY.m, bodyK(ERR_BODY), T).v);

/** Gemessene Ordnung aus zwei Schrittweiten: p = ln(e1/e2) / ln(dt1/dt2). */
export const order = (dt1: number, e1: number, dt2: number, e2: number): number => Math.log(e1 / e2) / Math.log(dt1 / dt2);

/* ------------------------------------------------------------------ */
/* Ansicht „Verfahren“: Federschwingung                                */
/* ------------------------------------------------------------------ */

export const SPRING = { m: 1, D: 4, x0: 1 };
export const OMEGA = Math.sqrt(SPRING.D / SPRING.m);
export const PERIOD = (2 * Math.PI) / OMEGA;
export const springAccel: Accel = (x) => -(SPRING.D / SPRING.m) * x;
/** Schwingungsenergie ½ D x² + ½ m v². */
export const springEnergy = (s: State): number => 0.5 * SPRING.D * s.x * s.x + 0.5 * SPRING.m * s.v * s.v;

export function springRun(method: Method, dt: number, periods: number): Point[] {
  return integrate(method, springAccel, { x: SPRING.x0, v: 0 }, dt, stepCount(periods * PERIOD, dt));
}

/**
 * Faktor, um den sich die Energie in einem Schritt ändert (nur dort, wo er von
 * der Lage unabhängig ist): Euler 1 + (ωΔt)², Heun 1 + (ωΔt)⁴/4,
 * Runge-Kutta 4 1 − (ωΔt)⁶/72 + (ωΔt)⁸/576.
 */
export function energyFactor(method: Method, dt: number): number | null {
  const q = (OMEGA * dt) ** 2;
  if (method === 'euler') return 1 + q;
  if (method === 'heun') return 1 + (q * q) / 4;
  if (method === 'rk4') return 1 - q ** 3 / 72 + q ** 4 / 576;
  return null;
}

/* ------------------------------------------------------------------ */
/* Ansicht „Wurf“                                                      */
/* ------------------------------------------------------------------ */

export type ThrowId = 'ball' | 'golf' | 'kugel' | 'tt';

export interface Projectile {
  m: number;
  cw: number;
  A: number;
  /** Übliche Abwurfgeschwindigkeit in m/s und Abwurfhöhe in m */
  v0: number;
  h: number;
}
export const THROWS: Record<ThrowId, Projectile> = {
  ball: { m: 0.43, cw: 0.25, A: 0.038, v0: 25, h: 0 },
  // Golfball ohne Auftrieb durch Drall: die echte Flugweite ist größer
  golf: { m: 0.0459, cw: 0.25, A: 0.00143, v0: 60, h: 0 },
  kugel: { m: 7.26, cw: 0.45, A: 0.0113, v0: 13, h: 2 },
  tt: { m: 0.0027, cw: 0.45, A: 0.00126, v0: 20, h: 0 },
};
export const THROW_IDS = Object.keys(THROWS) as ThrowId[];

export interface Pos {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

type Vec = readonly [number, number, number, number];
const add = (a: Vec, b: Vec, h: number): Vec => [a[0] + b[0] * h, a[1] + b[1] * h, a[2] + b[2] * h, a[3] + b[3] * h];

/** Ableitung des Zustands (x, y, vx, vy): a = −(k/m)·|v|·v⃗ − (0, g). */
const derivative =
  (km: number) =>
  ([, , vx, vy]: Vec): Vec => {
    const c = km * Math.hypot(vx, vy);
    return [vx, vy, -c * vx, -G - c * vy];
  };

/**
 * Bahn bis zum Aufschlag (y = 0); der letzte Punkt wird zwischen den beiden
 * letzten Schritten interpoliert. `method`: Euler oder Runge-Kutta 4.
 */
export function flight(method: 'euler' | 'rk4', km: number, v0: number, angle: number, h: number, dt: number, maxT = 60): Pos[] {
  const f = derivative(km);
  const rad = (angle * Math.PI) / 180;
  let s: Vec = [0, h, v0 * Math.cos(rad), v0 * Math.sin(rad)];
  const pos = (t: number, z: Vec): Pos => ({ t, x: z[0], y: z[1], vx: z[2], vy: z[3] });
  const out: Pos[] = [pos(0, s)];
  for (let i = 1; i * dt <= maxT; i++) {
    let n: Vec;
    const k1 = f(s);
    if (method === 'euler') n = add(s, k1, dt);
    else {
      const k2 = f(add(s, k1, dt / 2));
      const k3 = f(add(s, k2, dt / 2));
      const k4 = f(add(s, k3, dt));
      n = add(s, [0, 1, 2, 3].map((j) => (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!) / 6) as unknown as Vec, dt);
    }
    if (n[1] < 0) {
      const u = s[1] / (s[1] - n[1]);
      const last = [0, 1, 2, 3].map((j) => s[j]! + (n[j]! - s[j]!) * u) as unknown as Vec;
      out.push(pos((i - 1 + u) * dt, [last[0], 0, last[2], last[3]]));
      return out;
    }
    s = n;
    out.push(pos(i * dt, s));
  }
  return out;
}

export const rangeOf = (path: readonly Pos[]): number => path[path.length - 1]!.x;

/** Wurfweite ohne Luft (exakt): x = v cos α / g · (v sin α + √(v² sin² α + 2 g h)). */
export function vacuumRange(v0: number, angle: number, h: number): number {
  const rad = (angle * Math.PI) / 180;
  const s = v0 * Math.sin(rad);
  return ((v0 * Math.cos(rad)) / G) * (s + Math.sqrt(s * s + 2 * G * h));
}
/** Günstigster Winkel ohne Luft: sin α = v / √(2v² + 2 g h). */
export const vacuumBestAngle = (v0: number, h: number): number => (Math.asin(v0 / Math.sqrt(2 * v0 * v0 + 2 * G * h)) * 180) / Math.PI;

export const dragOf = (p: Projectile): number => dragConstant(p.cw, p.A) / p.m;
export const airRange = (p: Projectile, v0: number, angle: number, h: number): number => rangeOf(flight('rk4', dragOf(p), v0, angle, h, 0.02));

/** Günstigster Winkel mit Luft (in Schritten von 0,5° gesucht). */
export function bestAngle(p: Projectile, v0: number, h: number): { angle: number; range: number } {
  let angle = 45;
  let range = airRange(p, v0, angle, h);
  // Die Weite hat nur ein Maximum: vom Startwert aus bergauf gehen
  for (const d of [-0.5, 0.5]) {
    for (let a = angle + d; a >= 1 && a <= 80; a += d) {
      const r = airRange(p, v0, a, h);
      if (r <= range) break;
      angle = a;
      range = r;
    }
  }
  return { angle, range };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Tabelle und Programm“                                      */
/* ------------------------------------------------------------------ */

export type AppId = 'fall' | 'kuehl' | 'kond';

export interface App {
  /** Startwert der gesuchten Größe */
  y0: number;
  /** Feste Zahlen: Fall (g, k, m), Abkühlen (k, T_U), Kondensator (τ = R·C) */
  k: number;
  env: number;
  m: number;
  dts: readonly [number, number, number];
  T: number;
}
export const APPS: Record<AppId, App> = {
  fall: { y0: 0, k: 0.3, env: G, m: 80, dts: [0.2, 1, 2], T: 10 },
  // Tee: 90 °C, Zimmer 20 °C, Abkühlkonstante 0,2 je Minute (Annahme)
  kuehl: { y0: 90, k: 0.2, env: 20, m: 1, dts: [1, 2, 5], T: 20 },
  // 470 µF über 10 kΩ: τ = R · C = 4,7 s
  kond: { y0: 9, k: 4.7, env: 0, m: 1, dts: [0.2, 1, 2], T: 10 },
};
export const APP_IDS = Object.keys(APPS) as AppId[];

export interface AppRow {
  t: number;
  /** Gesuchte Größe: v in m/s, T in °C, U in V */
  y: number;
  /** Änderung je Zeiteinheit */
  r: number;
}

/** Änderungsrate (gerundet auf 2 Stellen), wie sie in Tabelle und Programm steht. */
export function appRate(id: AppId, y: number): number {
  const p = APPS[id];
  if (id === 'fall') return round(p.env - (p.k / p.m) * y ** 2, 2);
  if (id === 'kuehl') return round(-p.k * (y - p.env), 2);
  return round(-y / p.k, 2);
}

export function appTable(id: AppId, dt: number, n: number): AppRow[] {
  const rows: AppRow[] = [];
  let y = APPS[id].y0;
  for (let i = 0; i <= n; i++) {
    const r = appRate(id, y);
    rows.push({ t: round(i * dt, 3), y, r });
    y = round(y + r * dt, 2);
  }
  return rows;
}

export function appExact(id: AppId, t: number): number {
  const p = APPS[id];
  if (id === 'fall') return fallExact(p.m, p.k, t).v;
  if (id === 'kuehl') return p.env + (p.y0 - p.env) * Math.exp(-p.k * t);
  return p.y0 * Math.exp(-t / p.k);
}

/** Zahl in Programmschreibweise (Dezimalpunkt, Minus wie getippt). */
const num = (x: number): string => String(x);

/** Das Python-Programm zur Anwendung; Zeilen und Rundung passen zur Tabelle. */
export function program(id: AppId, dt: number): string[] {
  const p = APPS[id];
  const head =
    id === 'fall'
      ? [`g = ${num(p.env)}`, `k = ${num(p.k)}`, `m = ${num(p.m)}`, 'v = 0']
      : id === 'kuehl'
        ? [`k = ${num(p.k)}`, `TU = ${num(p.env)}`, `T = ${num(p.y0)}`]
        : [`tau = ${num(p.k)}`, `U = ${num(p.y0)}`];
  const name = id === 'fall' ? 'v' : id === 'kuehl' ? 'T' : 'U';
  const rate = id === 'fall' ? 'a = round(g - k/m * v**2, 2)' : id === 'kuehl' ? 'r = round(-k * (T - TU), 2)' : 'r = round(-U / tau, 2)';
  return [...head, `dt = ${num(dt)}`, 't = 0', `while t < ${num(p.T)}:`, `    ${rate}`, `    ${name} = round(${name} + ${id === 'fall' ? 'a' : 'r'} * dt, 2)`, '    t = round(t + dt, 1)', `    print(t, ${name})`];
}

export interface Trace {
  /** Index der gerade ausgeführten Zeile */
  line: number;
  /** Bis hierher berechnete Tabellenzeilen (Zeile 0 = Start) */
  rows: number;
  t: number | null;
  y: number | null;
  r: number | null;
}

/** Programmablauf Zeile für Zeile; `line` zeigt die zuletzt ausgeführte Zeile. */
export function trace(id: AppId, dt: number): Trace[] {
  const lines = program(id, dt);
  const loop = lines.findIndex((l) => l.startsWith('while'));
  const rows = appTable(id, dt, stepCount(APPS[id].T, dt));
  const out: Trace[] = [];
  let t: number | null = null;
  let y: number | null = null;
  let r: number | null = null;
  let done = 0;
  const push = (line: number) => out.push({ line, rows: done, t, y, r });
  for (let i = 0; i < loop; i++) {
    if (lines[i]!.startsWith('t =')) t = 0;
    if (/^(v|T|U) =/.test(lines[i]!)) y = APPS[id].y0;
    push(i);
  }
  for (let i = 1; i < rows.length; i++) {
    push(loop);
    r = rows[i - 1]!.r;
    push(loop + 1);
    y = rows[i]!.y;
    push(loop + 2);
    t = rows[i]!.t;
    push(loop + 3);
    done = i;
    push(loop + 4);
  }
  push(loop);
  return out;
}

/** Tabellenformeln (deutsche Kalkulation: Komma, `;` wäre nur in Funktionen nötig). */
export function formulas(id: AppId, row: number): [string, string, string] {
  const p = row - 1;
  if (row === 2) return ['0', id === 'fall' ? '0' : '=$F$2', rateFormula(id, row)];
  return [`=A${p}+$F$1`, `=RUNDEN(B${p}+C${p}*$F$1;2)`, rateFormula(id, row)];
}
function rateFormula(id: AppId, row: number): string {
  if (id === 'fall') return `=RUNDEN($F$2-$F$3/$F$4*B${row}^2;2)`;
  if (id === 'kuehl') return `=RUNDEN(-$F$3*(B${row}-$F$4);2)`;
  return `=RUNDEN(-B${row}/$F$3;2)`;
}
/** Feste Zellen F1 … mit Beschriftung. */
export function constants(id: AppId, dt: number): [string, number][] {
  const p = APPS[id];
  if (id === 'fall') return [['Δt', dt], ['g', p.env], ['k', p.k], ['m', p.m]];
  if (id === 'kuehl') return [['Δt', dt], ['T0', p.y0], ['k', p.k], ['TU', p.env]];
  return [['Δt', dt], ['U0', p.y0], ['τ', p.k]];
}
