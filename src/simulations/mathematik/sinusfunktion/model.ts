/**
 * Rechenlogik der Simulation „Allgemeine Sinusfunktion“:
 * f(x) = a · sin(b(x − c)) + d   bzw.   a · cos(b(x − c)) + d
 */
export type Base = 'sin' | 'cos';

export interface SineParams {
  base: Base;
  a: number;
  b: number;
  c: number;
  d: number;
}

export function evaluate({ base, a, b, c, d }: SineParams, x: number): number {
  const arg = b * (x - c);
  return a * (base === 'sin' ? Math.sin(arg) : Math.cos(arg)) + d;
}

/** Periode p = 2π / b. */
export function period(b: number): number {
  return (2 * Math.PI) / b;
}

/** Wertemenge [d − |a|; d + |a|]. */
export function range({ a, d }: Pick<SineParams, 'a' | 'd'>): [number, number] {
  return [d - Math.abs(a), d + Math.abs(a)];
}

/** x-Wert des ersten Hochpunkts ab der Verschiebung c (für a > 0). */
export function firstPeakOffset(base: Base, b: number): number {
  return base === 'sin' ? period(b) / 4 : 0;
}

/** Eine Verschiebung in Vielfachen von π/12 (für die π-Achse). */
export const PI_TWELFTH = Math.PI / 12;

/** Standardausschnitt der Zeichenfläche. */
export const DEFAULT_VIEW = { x: [-7, 7] as [number, number], y: [-4.2, 4.2] as [number, number] };

/**
 * Ausschnitt für Links und Beispiele: enthält die erste Periode [c; c + p] und
 * die Wertemenge (mit Platz für die Periodenmarke darunter). Passt beides in den
 * Standardausschnitt, bleibt dieser; sonst wird er erweitert bzw. – wenn das zu
 * breit würde – auf die erste Periode ab 0 zugeschnitten (z. B. Modell über 12 Monate).
 */
export function fitView(sp: SineParams, periodBar: boolean): { x: [number, number]; y: [number, number] } {
  const per = period(sp.b);
  const [lo, hi] = range(sp);
  const [dx0, dx1] = DEFAULT_VIEW.x;
  const margin = 1;
  let x: [number, number] = [dx0, dx1];
  if (sp.c < dx0 + 0.3 || sp.c + per > dx1 - 0.3) {
    const union: [number, number] = [Math.min(dx0, sp.c - margin), Math.max(dx1, sp.c + per + margin)];
    if (union[1] - union[0] <= 18) x = union;
    else {
      const x0 = Math.min(0, sp.c) - margin;
      x = [x0, Math.min(Math.max(0, sp.c + per) + margin, x0 + 40)];
    }
  }
  const y: [number, number] = [
    Math.min(DEFAULT_VIEW.y[0], lo - (periodBar ? 1.2 : 0.4)),
    Math.max(DEFAULT_VIEW.y[1], hi + 0.4),
  ];
  return { x, y };
}

// ───────────────────────── Schritt für Schritt ─────────────────────────

/**
 * Parameter nach Schritt k (0 … 4) beim Aufbau aus der Grundfunktion:
 * 0 Grundfunktion, 1 Streckung mit a, 2 Periode über b, 3 Verschiebung c, 4 Verschiebung d.
 * t ∈ [0; 1] blendet weich vom vorigen Schritt zum Schritt k über.
 */
export function stageParams(target: SineParams, k: number, t = 1): SineParams {
  const s = Math.max(0, Math.min(4, Math.round(k)));
  const mix = (from: number, to: number, on: boolean) => (on ? from + (to - from) * t : from);
  const done = (i: number) => s > i; // Schritt i ist schon vollständig
  const a = done(1) ? target.a : mix(1, target.a, s === 1);
  const b = done(2) ? target.b : mix(1, target.b, s === 2);
  const c = done(3) ? target.c : mix(0, target.c, s === 3);
  const d = done(4) ? target.d : mix(0, target.d, s === 4);
  return { base: target.base, a, b, c, d };
}

// ───────────────────────── Kurve treffen ─────────────────────────

/** Zielkurve Nr. q: „schöne“ Werte, Verschiebung in Vielfachen von π/12 (cPi). */
export interface TargetCurve {
  a: number;
  b: number;
  cPi: number;
  d: number;
}

const A_VALUES = [0.5, 1, 1.5, 2, 2.5, 3, -1, -2] as const;
const B_VALUES = [0.5, 1, 1, 2, 2, 3] as const;
const C_VALUES = [-6, -4, -3, -2, 0, 2, 3, 4, 6] as const;
const D_VALUES = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2] as const;

export function targetCurve(q: number, rand: () => number): TargetCurve {
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)]!;
  const a = pick(A_VALUES);
  let d = pick(D_VALUES);
  // im Standardausschnitt bleiben (|d| + |a| ≤ 3,5)
  if (Math.abs(d) + Math.abs(a) > 3.5) d = 0;
  // erste Aufgaben einfacher: nur a und d
  const easy = q <= 2;
  return { a, b: easy ? 1 : pick(B_VALUES), cPi: easy ? 0 : pick(C_VALUES), d };
}

/** Größte Abweichung zweier Kurven auf [−2π; 2π] (Abtastung). */
export function maxDifference(p1: SineParams, p2: SineParams, samples = 400): number {
  let m = 0;
  for (let i = 0; i <= samples; i++) {
    const x = -2 * Math.PI + (4 * Math.PI * i) / samples;
    m = Math.max(m, Math.abs(evaluate(p1, x) - evaluate(p2, x)));
  }
  return m;
}

// ───────────────────────── Riesenrad ─────────────────────────

/** Einstiegsstelle: unten, rechts (auf Nabenhöhe, aufwärts), oben, links (abwärts). */
export type Entry = 'b' | 'r' | 't' | 'l';

/** Verschiebung c (in Vielfachen der Umlaufdauer) je Einstiegsstelle; das Rad dreht gegen den Uhrzeigersinn. */
export const ENTRY_SHIFT: Record<Entry, number> = { b: 0.25, r: 0, t: -0.25, l: 0.5 };

/**
 * Höhe der Gondel: h(t) = Radius · sin(2π/p · (t − c)) + Nabenhöhe.
 * Der Radius ist nie größer als die Nabenhöhe (sonst ginge die Gondel in den Boden).
 */
export function wheelParams(radius: number, hub: number, turn: number, entry: Entry): SineParams {
  return { base: 'sin', a: Math.min(radius, hub), b: (2 * Math.PI) / turn, c: ENTRY_SHIFT[entry] * turn, d: hub };
}

// ───────────────────────── Tageslänge ─────────────────────────

/** Neigung der Erdachse in Grad. */
export const TILT = 23.44;
export const YEAR = 365;
/** Tag des Jahres, an dem die Ausgleichskurve die Mittellinie steigend schneidet (etwa 22. März). */
export const DAY_SHIFT = 81.25;
const RAD = Math.PI / 180;

/** Deklination der Sonne in Grad am Tag n (1 = 1. Januar), Näherung als Kosinuskurve. */
export function declination(n: number): number {
  return -TILT * Math.cos((2 * Math.PI * (n + 10)) / YEAR);
}

/** Tageslänge in Stunden aus cos H = −tan φ · tan δ (ohne Lichtbrechung). */
export function dayLengthFromDecl(lat: number, decl: number): number {
  const cosH = -Math.tan(lat * RAD) * Math.tan(decl * RAD);
  return (24 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, cosH)));
}

export const dayLength = (lat: number, n: number): number => dayLengthFromDecl(lat, declination(n));

/** Sinuskurve mit dem richtigen längsten und kürzesten Tag, Periode ein Jahr. */
export function dayFit(lat: number): SineParams {
  const hi = dayLengthFromDecl(lat, TILT);
  const lo = dayLengthFromDecl(lat, -TILT);
  return { base: 'sin', a: (hi - lo) / 2, b: (2 * Math.PI) / YEAR, c: DAY_SHIFT, d: (hi + lo) / 2 };
}

/** Größter Unterschied zwischen Modell und Sinuskurve über das Jahr, in Stunden. */
export function dayDeviation(lat: number): number {
  const fit = dayFit(lat);
  let m = 0;
  for (let n = 1; n <= YEAR; n++) m = Math.max(m, Math.abs(dayLength(lat, n) - evaluate(fit, n)));
  return m;
}

/** Höhe der Sonne über dem Horizont in Grad zur wahren Ortszeit `hour`. */
export function sunAltitude(lat: number, n: number, hour: number): number {
  const d = declination(n) * RAD;
  const phi = lat * RAD;
  const h = (hour - 12) * 15 * RAD;
  return Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(h)) / RAD;
}

export const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Tag des Jahres → Monat (0 … 11) und Tag im Monat (kein Schaltjahr). */
export function dateOfDay(n: number): { month: number; day: number } {
  let rest = ((((Math.round(n) - 1) % YEAR) + YEAR) % YEAR) + 1;
  let month = 0;
  while (rest > MONTH_DAYS[month]!) rest -= MONTH_DAYS[month++]!;
  return { month, day: rest };
}

// ───────────────────────── Ebbe und Flut ─────────────────────────

/** Abstand zweier Hochwasser in Stunden (vereinfachtes Modell). */
export const TIDE_PERIOD = 12.4;

/** Wassertiefe als Sinusfunktion: mittlere Tiefe d, Schwankung a, Hochwasser zur Zeit `high`. */
export function tideParams(mean: number, amp: number, high: number): SineParams {
  return { base: 'sin', a: amp, b: (2 * Math.PI) / TIDE_PERIOD, c: high - TIDE_PERIOD / 4, d: mean };
}

/** Zeitfenster in [from; to], in denen die Wassertiefe mindestens `need` ist. */
export function tideWindows(mean: number, amp: number, high: number, need: number, from = 0, to = 24): [number, number][] {
  if (need <= mean - amp + 1e-9) return [[from, to]];
  if (need > mean + amp + 1e-9 || amp <= 0) return [];
  const half = (Math.acos(Math.max(-1, Math.min(1, (need - mean) / amp))) / (2 * Math.PI)) * TIDE_PERIOD;
  if (half < 1e-6) return [];
  const out: [number, number][] = [];
  for (let k = Math.floor((from - high) / TIDE_PERIOD) - 1; high + k * TIDE_PERIOD - half < to; k++) {
    const a = Math.max(from, high + k * TIDE_PERIOD - half);
    const b = Math.min(to, high + k * TIDE_PERIOD + half);
    if (b - a > 1e-6) out.push([a, b]);
  }
  return out;
}

/** Uhrzeit „h:mm“; 24:00 bleibt 24:00, größere Werte beginnen wieder bei 0. */
export function clockText(hours: number): string {
  let min = Math.round(hours * 60);
  if (min > 24 * 60) min %= 24 * 60;
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
}

// ───────────────────────── Term aus dem Graphen ─────────────────────────

/** Kurve Nr. q; alle x-Werte in Vielfachen von π/12, damit sie sich exakt anschreiben lassen. */
export interface ReadCurve {
  a: number;
  d: number;
  b: number;
  /** Periode, Verschiebung, erster Hochpunkt und folgender Tiefpunkt in π/12. */
  p: number;
  c: number;
  xH: number;
  xT: number;
}

export function readCurve(q: number, rand: () => number): ReadCurve {
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)]!;
  const p = q === 1 ? 24 : pick([12, 24, 48, 8] as const);
  const a = q === 1 ? 2 : pick([1, 1.5, 2, 2.5] as const);
  const d = q === 1 ? 1 : pick([-1, -0.5, 0, 0.5, 1] as const);
  const quarter = p / 4;
  const c = q === 1 ? quarter : quarter * pick([-1, 0, 1, 2] as const);
  return { a, d, b: 24 / p, p, c, xH: c + quarter, xT: c + 3 * quarter };
}

export const readParams = (r: ReadCurve): SineParams => ({ base: 'sin', a: r.a, b: r.b, c: r.c * PI_TWELFTH, d: r.d });

// ───────────────────────── Gleichung lösen ─────────────────────────

/** Lösungen von sin x = k im Intervall [lo; hi], aufsteigend. */
export function solveSine(k: number, lo: number, hi: number): number[] {
  if (Math.abs(k) > 1 + 1e-9) return [];
  const x1 = Math.asin(Math.max(-1, Math.min(1, k)));
  const out: number[] = [];
  for (const start of [x1, Math.PI - x1]) {
    for (let m = Math.ceil((lo - start - 1e-9) / (2 * Math.PI)); start + 2 * Math.PI * m <= hi + 1e-9; m++) {
      const x = start + 2 * Math.PI * m;
      if (!out.some((y) => Math.abs(y - x) < 1e-6)) out.push(x);
    }
  }
  return out.sort((u, w) => u - w);
}
