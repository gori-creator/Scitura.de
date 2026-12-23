/**
 * Systemdynamik: ein Bestand mit Zufluss und Abfluss, Schritt für Schritt
 * gerechnet (Euler-Verfahren). Der Fluss gilt jeweils für den ganzen Schritt.
 */
export const IN_KINDS = ['kein', 'fest', 'anteil'] as const;
export const OUT_KINDS = ['kein', 'fest', 'anteil', 'abstand', 'enge'] as const;
export type FlowKind = (typeof OUT_KINDS)[number] | 'frei' | 'logi';

export interface Flow {
  kind: FlowKind;
  /** Bei `fest` Menge je Zeiteinheit, sonst Anteil (0,1 = 10 %). */
  c: number;
  /** Eigener Bezugswert statt `k` des Systems. */
  to?: number;
}
export interface System {
  start: number;
  inflow: Flow;
  outflow: Flow;
  /** Grenze oder Raumtemperatur. */
  k: number;
}
export const NONE: Flow = { kind: 'kein', c: 0 };

/** Fluss je Zeiteinheit beim Bestand `b`. */
export function rate(f: Flow, b: number, limit: number): number {
  const k = f.to ?? limit;
  switch (f.kind) {
    case 'kein':
      return 0;
    case 'fest':
      return f.c;
    case 'anteil':
      return f.c * b;
    case 'abstand':
      return f.c * (b - k);
    case 'enge':
      return (f.c * b * b) / k;
    case 'frei':
      return f.c * (k - b);
    case 'logi':
      return f.c * b * (1 - b / k);
  }
}
/** Hängt der Fluss vom Bestand ab? Dann gibt es eine Rückkopplung. */
export type Loop = 'keine' | 'plus' | 'minus' | 'beide';
export function loopOf(kind: FlowKind, side: 'in' | 'out'): Loop {
  if (kind === 'kein' || kind === 'fest') return 'keine';
  if (kind === 'logi') return 'beide';
  if (side === 'out' || kind === 'frei') return 'minus';
  return 'plus';
}
export const net = (s: System, b: number): number => rate(s.inflow, b, s.k) - rate(s.outflow, b, s.k);
/** Bestand nach 0, 1, 2 … Schritten der Länge `dt`. */
export function run(s: System, dt: number, steps: number): number[] {
  const out = [s.start];
  for (let i = 0; i < steps; i++) {
    const b = out[i]!;
    out.push(b + net(s, b) * dt);
  }
  return out;
}

/* ---------------- Wasserbecken ---------------- */
/** Das Becken fasst 200 Liter. */
export const CAP = 200;
export const MAX_MIN = 30;
export type OutMode = 'fest' | 'anteil';
export interface Minute {
  before: number;
  zu: number;
  ab: number;
  /** Übergelaufen. */
  over: number;
  after: number;
}
/** Minute für Minute; leerer als leer geht nicht, und ein volles Becken läuft über. */
export function basin(start: number, zu: number, mode: OutMode, ab: number, minutes: number): Minute[] {
  const out: Minute[] = [];
  let b = Math.min(CAP, Math.max(0, start));
  for (let i = 0; i < minutes; i++) {
    const wish = mode === 'fest' ? ab : (ab / 100) * b;
    const real = Math.min(wish, b + zu);
    const raw = b + zu - real;
    const after = Math.min(CAP, raw);
    out.push({ before: b, zu, ab: real, over: raw - after, after });
    b = after;
  }
  return out;
}
/** Bestand, bei dem Zufluss und Abfluss gleich sind (nur bei anteiligem Abfluss). */
export function balance(zu: number, mode: OutMode, ab: number): number | null {
  if (mode === 'fest' || ab <= 0) return null;
  return (zu * 100) / ab;
}

/* ---------------- Rückkopplung ---------------- */
export const SYSTEMS = ['kaninchen', 'tee', 'geruecht'] as const;
export type SystemId = (typeof SYSTEMS)[number];
export const MAX_ROUND = 20;
export const ROOM = 20;
export function feedbackSystem(id: SystemId, percent: number): System {
  const c = percent / 100;
  if (id === 'tee') return { start: 90, inflow: NONE, outflow: { kind: 'abstand', c }, k: ROOM };
  if (id === 'geruecht') return { start: 10, inflow: { kind: 'logi', c }, outflow: NONE, k: 500 };
  return { start: 100, inflow: { kind: 'anteil', c }, outflow: NONE, k: 1 };
}
/** Dasselbe System, aber der Fluss bleibt so groß wie am Anfang. */
export function withoutLoop(s: System): System {
  const fixed = (f: Flow): Flow => (f.kind === 'kein' ? f : { kind: 'fest', c: rate(f, s.start, s.k) });
  return { ...s, inflow: fixed(s.inflow), outflow: fixed(s.outflow) };
}

/* ---------------- Zeitschritt ---------------- */
export const STEPS = ['0.5', '1', '2', '5', '10', '15'] as const;
export const T_END = 60;
/** Zeitpunkt, an dem verglichen wird; jeder Schritt trifft ihn genau. */
export const T_CHECK = 30;
export const EULER_IDS = ['tee', 'bakterien'] as const;
export type EulerId = (typeof EULER_IDS)[number];
export const EULER: Record<EulerId, System> = {
  tee: { start: 90, inflow: NONE, outflow: { kind: 'abstand', c: 0.15 }, k: ROOM },
  bakterien: { start: 100, inflow: { kind: 'anteil', c: 0.05 }, outflow: NONE, k: 1 },
};
/** Genaue Lösung zum Vergleich. */
export const exact = (id: EulerId, t: number): number => (id === 'tee' ? ROOM + 70 * Math.exp(-0.15 * t) : 100 * Math.exp(0.05 * t));
export const eulerAt = (id: EulerId, dt: number, t: number): number => run(EULER[id], dt, Math.round(t / dt)).at(-1)!;

/* ---------------- Wachstum ---------------- */
export const GROWTHS = ['linear', 'expo', 'beschr', 'logi'] as const;
export type Growth = (typeof GROWTHS)[number];
export const VARIANTS = ['aus', 'start', 'rate', 'grenze'] as const;
export type Variant = (typeof VARIANTS)[number];
export const YEARS = 40;
export function growthSystem(id: Growth, start: number, r: number, k: number): System {
  const c = r / 100;
  if (id === 'linear') return { start, inflow: { kind: 'fest', c: r }, outflow: NONE, k };
  if (id === 'expo') return { start, inflow: { kind: 'anteil', c }, outflow: NONE, k };
  if (id === 'beschr') return { start, inflow: { kind: 'frei', c }, outflow: NONE, k };
  return { start, inflow: { kind: 'anteil', c }, outflow: { kind: 'enge', c }, k };
}
/** Dieselben Werte, einer davon verdoppelt. */
export function varied(id: Growth, start: number, r: number, k: number, v: Variant): System | null {
  if (v === 'aus') return null;
  return growthSystem(id, v === 'start' ? start * 2 : start, v === 'rate' ? r * 2 : r, v === 'grenze' ? k * 2 : k);
}
/** Zuwachs je Jahr. */
export const gains = (list: readonly number[]): number[] => list.slice(1).map((b, i) => b - list[i]!);
/** Jahr mit dem größten Zuwachs (ab 1). */
export const peakYear = (list: readonly number[]): number => {
  const g = gains(list);
  return g.indexOf(Math.max(...g)) + 1;
};
/** Erstes Jahr mit mindestens doppeltem Anfangsbestand oder `null`. */
export function doubling(list: readonly number[]): number | null {
  const i = list.findIndex((b, n) => n > 0 && list[0]! > 0 && b >= 2 * list[0]!);
  return i < 0 ? null : i;
}
