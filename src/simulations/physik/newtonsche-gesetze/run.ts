/**
 * Bewegungsversuche: ein gemeinsamer Zustand (Zeit, zwei Körper, Verlauf) und
 * ein Zeitschritt je Versuch. Ohne Zeichnen, damit sich alles testen lässt.
 */
import { BOARD_PUSH, BURN, boxDeceleration, G, liftAcceleration, liftDuration, LIFT_PHASES, pulleyAcceleration, rocket, braking, carForce, glide, scaleReading, stepBox, SURFACES, type SurfaceId } from './model';

export type Mode = 'traeg' | 'grund' | 'wechsel' | 'kraft' | 'aufzug' | 'mess' | 'ueben';

/** Trägheit: Geschwindigkeit vor dem Bremsen, Bremsverzögerung, Abstand Kiste–Wand. */
export const V0 = 6;
export const BRAKE = 8;
export const T_BRAKE = 0.8;
export const GAP = 0.9;
/** Anfahren: Zeit, nach der der Versuch endet. */
export const T_START = 2;
/** Grundgleichung: Länge der Fahrstrecke (m). */
export const TRACK = 1.6;
/** Wechselwirkung Wagen: Dauer des Abstoßens (s). */
export const PUSH = 0.1;
/** Kiste schieben: Dauer eines Versuchs (s). */
export const KRAFT_T = 8;
/** Gleiten: längste dargestellte Zeit (s). */
export const GLIDE_MAX = 8;
/** Auto anfahren: Versuchsdauer (s). */
export const CAR_START_T = 6;

export interface Settings {
  mode: Mode;
  tv: string;
  gurt: boolean;
  mub: number;
  ab: number;
  un: string;
  u0: number;
  gv: string;
  mc: number;
  mh: number;
  mu: number;
  ak: string;
  av: number;
  am: number;
  af: number;
  rk: number;
  rs: number;
  wv: string;
  m1: number;
  m2: number;
  F: number;
  bm1: number;
  bm2: number;
  bf: number;
  fs: number;
  mk: number;
  muh: number;
  mug: number;
  toff: number;
  pm: number;
  ldir: string;
  la: number;
  fall: boolean;
}

export interface Run {
  t: number;
  /** Ort und Geschwindigkeit des ersten Körpers (Wagen, Kiste, Kabine …). */
  x: number;
  v: number;
  /** Zweiter Körper (Kiste auf dem Wagen, zweiter Wagen). */
  x2: number;
  v2: number;
  /** Kiste hat die Wand oder Klappe erreicht. */
  hit: boolean;
  done: boolean;
}

export const liftDir = (p: Pick<Settings, 'ldir'>): 1 | -1 => (p.ldir === 'down' ? -1 : 1);

/** Ende der Fahrt; beim Seilriss endet der Versuch mit dem freien Fall. */
export function liftEnd(p: Pick<Settings, 'fall'>): number {
  const P = LIFT_PHASES;
  return p.fall ? P.start + P.accel + P.cruise : liftDuration();
}

/** Ausgangszustand eines Versuchs. */
export function startRun(p: Settings): Run {
  const s: Run = { t: 0, x: 0, v: 0, x2: 0, v2: 0, hit: false, done: false };
  if (p.mode === 'traeg') {
    if (p.tv === 'brems') s.v = s.v2 = V0;
    else if (p.tv === 'gleit') s.v = p.u0;
  } else if (p.mode === 'grund' && p.gv === 'auto' && p.ak === 'brems') s.v = p.av / 3.6;
  return s;
}

/** Auto: Antriebs- bzw. Bremskraft (N) nach der Reifengrenze und Verzögerung bzw. Beschleunigung. */
export function carState(p: Pick<Settings, 'am' | 'af'>): { F: number; limited: boolean; a: number } {
  const c = carForce(p.am, p.af * 1000);
  return { ...c, a: c.F / p.am };
}

/** Dauer des Versuchs in s (für Achsen und Abbruch). */
export function duration(p: Settings): number {
  switch (p.mode) {
    case 'traeg':
      if (p.tv === 'gleit') return Math.min(GLIDE_MAX, glide(p.u0, SURFACES[p.un as SurfaceId]).t + 0.5);
      return p.tv === 'anfahr' ? T_START : T_BRAKE + V0 / BRAKE + 1.2;
    case 'grund': {
      if (p.gv === 'auto') return p.ak === 'brems' ? braking(p.am, p.av / 3.6, carState(p).F).t + 0.5 : CAR_START_T;
      if (p.gv === 'rakete') return BURN;
      const a = pulleyAcceleration(p.mc, p.mh, p.mu);
      return a > 0 ? Math.sqrt((2 * TRACK) / a) : 1;
    }
    case 'wechsel':
      return p.wv === 'board' ? 2 : 2.5;
    case 'kraft':
      return KRAFT_T;
    case 'aufzug':
      return liftEnd(p);
    default:
      return 2.5;
  }
}

/** Gibt es in dieser Ansicht eine Bewegung (Knopf „Start“)? */
export function moves(p: Pick<Settings, 'mode' | 'wv'>): boolean {
  return p.mode !== 'mess' && p.mode !== 'ueben' && !(p.mode === 'wechsel' && p.wv === 'paare');
}

/** Ein kleiner Zeitschritt (etwa 1 ms) des gewählten Versuchs. */
export function stepRun(s: Run, p: Settings, dt: number): void {
  switch (p.mode) {
    case 'traeg':
      stepTraeg(s, p, dt);
      break;
    case 'grund':
      stepGrund(s, p, dt);
      break;
    case 'wechsel': {
      const push = p.wv === 'board' ? BOARD_PUSH : PUSH;
      const F = s.t < push ? (p.wv === 'board' ? p.bf : p.F) : 0;
      s.v -= (F / (p.wv === 'board' ? p.bm1 : p.m1)) * dt;
      s.v2 += (F / (p.wv === 'board' ? p.bm2 : p.m2)) * dt;
      s.x += s.v * dt;
      s.x2 += s.v2 * dt;
      break;
    }
    case 'kraft': {
      const n = stepBox({ x: s.x, v: s.v }, s.t < p.toff ? p.fs : 0, p.mk, p.muh, p.mug, dt);
      s.x = n.x;
      s.v = n.v;
      break;
    }
    case 'aufzug':
      s.v += liftAcceleration(s.t, liftDir(p), p.la, p.fall) * dt;
      s.x += s.v * dt;
      break;
    default:
      break;
  }
  s.t += dt;
  if (s.t >= duration(p) - 1e-9) s.done = true;
}

function stepTraeg(s: Run, p: Settings, dt: number): void {
  if (p.tv === 'gleit') {
    const v = Math.max(0, s.v - SURFACES[p.un as SurfaceId] * G * dt);
    s.x += ((s.v + v) / 2) * dt;
    s.v = v;
    return;
  }
  if (p.tv === 'anfahr') {
    s.v += p.ab * dt;
    s.x += s.v * dt;
    // Die Kiste kann höchstens mit μ · g mitbeschleunigt werden
    const a = p.gurt ? p.ab : boxDeceleration(p.ab, p.mub);
    if (s.hit) {
      s.v2 = s.v;
      s.x2 = s.x - GAP;
      return;
    }
    s.v2 += a * dt;
    s.x2 += s.v2 * dt;
    if (s.x - s.x2 >= GAP) {
      s.x2 = s.x - GAP;
      s.v2 = s.v;
      s.hit = true;
    }
    return;
  }
  const braking = s.t >= T_BRAKE && s.v > 0;
  s.v = Math.max(0, s.v - (braking ? BRAKE : 0) * dt);
  s.x += s.v * dt;
  if (p.gurt) {
    s.v2 = s.v;
    s.x2 = s.x;
  } else if (s.hit) {
    s.v2 = s.v;
    s.x2 = s.x + GAP;
  } else {
    const db = braking || s.v2 > s.v ? boxDeceleration(BRAKE, p.mub) : 0;
    s.v2 = s.v2 > s.v ? Math.max(s.v, s.v2 - db * dt) : s.v;
    s.x2 += s.v2 * dt;
    if (s.x2 - s.x >= GAP) {
      s.x2 = s.x + GAP;
      s.v2 = s.v;
      s.hit = true;
    }
  }
}

function stepGrund(s: Run, p: Settings, dt: number): void {
  if (p.gv === 'auto') {
    const { a } = carState(p);
    const v = p.ak === 'brems' ? Math.max(0, s.v - a * dt) : s.v + a * dt;
    s.x += ((s.v + v) / 2) * dt;
    s.v = v;
    return;
  }
  if (p.gv === 'rakete') {
    const { a } = rocket(p.rk / 1000, p.rs);
    s.x += s.v * dt + 0.5 * a * dt * dt;
    s.v += a * dt;
    return;
  }
  const a = pulleyAcceleration(p.mc, p.mh, p.mu);
  s.v += a * dt;
  s.x = Math.min(TRACK, s.x + s.v * dt);
}

/** Wert fürs Diagramm: Geschwindigkeit, im Aufzug die Anzeige der Waage. */
export function chartValue(s: Run, p: Settings): number {
  if (p.mode === 'aufzug') return scaleReading(p.pm, liftAcceleration(s.t, liftDir(p), p.la, p.fall));
  return s.v;
}
