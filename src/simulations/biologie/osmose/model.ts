/**
 * Rechenlogik der Simulation „Osmose“ (ohne Zeichnen): osmotischer Druck,
 * Protoplast nach Boyle-van ’t Hoff, rotes Blutkörperchen, Kartoffel-Versuch
 * und Teilchenkammer mit teildurchlässiger Membran. Zahlen der Gewebe sind
 * Modellwerte, echte Gewebe streuen.
 */
import { seededRandom } from '../../../sim-core';

/** Gaskonstante in L·bar/(mol·K) */
export const GAS_R = 0.083145;
export const NACL_MOLAR_MASS = 58.44;
export const SUCROSE_MOLAR_MASS = 342.3;

/** π = i · c · R · T (ideal, nur für verdünnte Lösungen), in bar */
export function osmoticPressure(c: number, tempC = 20, i = 1): number {
  return i * c * GAS_R * (tempC + 273.15);
}

/** Kochsalz in g je 100 mL → mol/L */
export function naclMolar(percent: number): number {
  return (percent * 10) / NACL_MOLAR_MASS;
}

/* --------------------------- Pflanzenzelle ------------------------------ */

/** Grenzplasmolyse der Zwiebelzelle, mol/L Saccharose (Modellwert) */
export const PLANT_C0 = 0.3;
/** osmotisch inaktiver Anteil (Modellwert) */
export const PLANT_B = 0.1;

/** V/V₀ des Protoplasten; bis zur Grenzplasmolyse füllt er die Zelle aus (V = 1). */
export function protoplastVolume(c: number, c0 = PLANT_C0, b = PLANT_B): number {
  return c > c0 ? b + ((1 - b) * c0) / c : 1;
}

/** Volumen des Zellumrisses: unter der Grenzplasmolyse leicht gedehnt (Modell), darüber unverändert 1. */
export function cellVolume(c: number, c0 = PLANT_C0): number {
  return c < c0 ? 1 + 0.08 * (1 - Math.max(0, c) / c0) : 1;
}

/** Turgordruck in bar (vereinfacht: Unterschied zur Grenzplasmolyse) */
export function turgor(c: number, c0 = PLANT_C0): number {
  return osmoticPressure(Math.max(0, c0 - c));
}

export type PlantState = 'turgid' | 'limit' | 'plasmolysed';

export function plantState(c: number): PlantState {
  if (c < PLANT_C0 - 0.02) return 'turgid';
  return c <= PLANT_C0 + 0.02 ? 'limit' : 'plasmolysed';
}

/* -------------------------- Blutkörperchen ------------------------------ */

export const ISOTONIC_NACL = 0.9;
export const RBC_B = 0.4;
/** Hämolyse beginnt bzw. ist vollständig (Richtwerte, g je 100 mL) */
export const HEMOLYSIS_START = 0.45;
export const HEMOLYSIS_END = 0.3;
/** größtes Volumen vor dem Platzen (Kugelform, Modellwert) */
export const RBC_MAX_V = 1.65;

export function rbcVolume(percent: number): number {
  if (percent <= 0) return RBC_MAX_V;
  return Math.min(RBC_MAX_V, RBC_B + ((1 - RBC_B) * ISOTONIC_NACL) / percent);
}

/** Anteil geplatzter Körperchen (0 … 1) */
export function hemolysis(percent: number): number {
  return Math.min(1, Math.max(0, (HEMOLYSIS_START - percent) / (HEMOLYSIS_START - HEMOLYSIS_END)));
}

export type BloodState = 'burst' | 'partly' | 'swollen' | 'normal' | 'crenated';

export function bloodState(percent: number): BloodState {
  if (percent <= HEMOLYSIS_END + 1e-9) return 'burst';
  if (percent < HEMOLYSIS_START - 1e-9) return 'partly';
  if (percent < 0.8) return 'swollen';
  return percent <= 1.05 ? 'normal' : 'crenated';
}

/* -------------------------- Kartoffel-Versuch --------------------------- */

export const POTATO_C0 = 0.27;
export const POTATO_CONCS = [0, 0.1, 0.2, 0.3, 0.4, 0.5] as const;
/** Versuchsdauer in Minuten */
export const POTATO_END = 60;

/** Massenänderung in % nach langer Zeit (Modell: linear um die isotonische Konzentration) */
export function potatoChange(c: number): number {
  return 80 * (POTATO_C0 - c);
}

export function potatoProgress(minutes: number): number {
  return (1 - Math.exp(-Math.max(0, minutes) / 15)) / (1 - Math.exp(-POTATO_END / 15));
}

export interface Stick {
  c: number;
  /** Masse vorher und nachher in g */
  before: number;
  after: number;
  /** Massenänderung in % aus den gerundeten Massen */
  change: number;
}

/** Messreihe Nummer `trial` nach `minutes` Minuten, mit kleiner Messstreuung. */
export function potatoRun(trial: number, minutes: number): Stick[] {
  const rand = seededRandom(1000 + Math.round(trial) * 37);
  const k = Math.min(1, potatoProgress(minutes));
  return POTATO_CONCS.map((c) => {
    const before = Math.round((2.9 + rand() * 0.4) * 100) / 100;
    const noise = (rand() - 0.5) * 1.6;
    const after = Math.round(before * (1 + ((potatoChange(c) + noise) * k) / 100) * 100) / 100;
    return { c, before, after, change: ((after - before) / before) * 100 };
  });
}

/** Ausgleichsgerade y = m·x + n und ihre Nullstelle */
export function fitLine(points: readonly { c: number; change: number }[]): { m: number; n: number; zero: number | null } {
  const len = points.length;
  const mx = points.reduce((s, p) => s + p.c, 0) / len;
  const my = points.reduce((s, p) => s + p.change, 0) / len;
  const sxx = points.reduce((s, p) => s + (p.c - mx) ** 2, 0);
  const m = points.reduce((s, p) => s + (p.c - mx) * (p.change - my), 0) / sxx;
  const n = my - m * mx;
  return { m, n, zero: Math.abs(m) > 1e-9 ? -n / m : null };
}

/* -------------------------- Teilchenkammer ------------------------------ */

/** Wassermoleküle je Sekunde bei reinem Wasser und gleich hohen Spiegeln */
const RATE = 9;
/** wie stark gelöste Teilchen die Trefferzahl auf die Poren senken (je mol/L) */
const ALPHA = 0.5;
/** Gegendruck der höheren Säule (Höhen stark verkleinert) */
const BETA = 1.3;
/** Verschiebung der Spiegel je netto gewandertem Wasserteilchen */
const LEVEL_STEP = 0.012;
export const MAX_SHIFT = 0.45;
export const LEVEL0 = 0.65;
/** Höhen der Poren in der Membran (Anteil der Kammerhöhe von unten) */
export const PORES = [0.09, 0.2, 0.31] as const;
const TRANSIT_TIME = 0.8;

/**
 * Erwartete Wechsel je Sekunde. `shift` > 0: rechts steht höher.
 * Rechts und links sind bei gleichen Konzentrationen und gleichen Spiegeln gleich.
 */
export function crossRates(cl: number, cr: number, shift: number): { right: number; left: number } {
  const al = 1 - (ALPHA * cl) / (1 - shift);
  const ar = 1 - (ALPHA * cr) / (1 + shift);
  return { right: RATE * Math.max(0, al + BETA * Math.max(0, -shift)), left: RATE * Math.max(0, ar + BETA * Math.max(0, shift)) };
}

/** Spiegelverschiebung, bei der beide Richtungen gleich häufig sind */
export function equilibriumShift(cl: number, cr: number): number {
  let lo = -MAX_SHIFT;
  let hi = MAX_SHIFT;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const r = crossRates(cl, cr, mid);
    if (r.right > r.left) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface Mol {
  side: 0 | 1;
  /** 0 = Außenwand, 1 = Membran */
  u: number;
  /** 0 = Boden, 1 = Spiegel der eigenen Seite */
  h: number;
  vu: number;
  vh: number;
}

export interface Transit {
  from: 0 | 1;
  pore: number;
  /** 0 … 1 */
  t: number;
  /** Startpunkt: u der Seite, Höhe in Kammer-Anteilen */
  u0: number;
  y0: number;
}

/** Teilchenkammer mit festem Zufall; Zeit in Sekunden. */
export class Chamber {
  water: Mol[] = [];
  solute: Mol[] = [];
  transits: Transit[] = [];
  toRight = 0;
  toLeft = 0;
  shift = 0;
  private rand: () => number;

  constructor(
    public cl: number,
    public cr: number,
    startShift = 0,
    seed = 7,
  ) {
    this.rand = seededRandom(seed);
    this.shift = startShift;
    for (const side of [0, 1] as const) {
      const c = side === 0 ? cl : cr;
      const vol = side === 0 ? 1 - startShift : 1 + startShift;
      for (let i = 0; i < Math.round(c * 28); i++) this.solute.push(this.mol(side));
      for (let i = 0; i < Math.round(46 * vol); i++) this.water.push(this.mol(side));
    }
  }

  private mol(side: 0 | 1): Mol {
    const a = this.rand() * Math.PI * 2;
    return { side, u: 0.04 + this.rand() * 0.9, h: 0.04 + this.rand() * 0.9, vu: Math.cos(a), vh: Math.sin(a) };
  }

  /** Höhe des Spiegels einer Seite als Anteil der Kammerhöhe */
  level(side: 0 | 1): number {
    return LEVEL0 * (side === 0 ? 1 - this.shift : 1 + this.shift);
  }

  get net(): number {
    return this.toRight - this.toLeft;
  }

  step(dt: number, move = true): void {
    const rates = crossRates(this.cl, this.cr, this.shift);
    if (this.rand() < rates.right * dt) this.start(0);
    if (this.rand() < rates.left * dt) this.start(1);
    for (let i = this.transits.length - 1; i >= 0; i--) {
      const tr = this.transits[i]!;
      tr.t += dt / TRANSIT_TIME;
      if (tr.t < 1) continue;
      this.transits.splice(i, 1);
      const side = (1 - tr.from) as 0 | 1;
      this.water.push({ side, u: 0.9, h: Math.min(0.95, PORES[tr.pore]! / this.level(side)), vu: -0.8, vh: this.rand() - 0.5 });
      if (tr.from === 0) this.toRight++;
      else this.toLeft++;
      this.shift = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, this.shift + (tr.from === 0 ? LEVEL_STEP : -LEVEL_STEP)));
    }
    if (!move) return;
    for (const [list, speed] of [[this.water, 0.32], [this.solute, 0.17]] as const) {
      for (const m of list) {
        m.vu += (this.rand() - 0.5) * 9 * dt;
        m.vh += (this.rand() - 0.5) * 9 * dt;
        const len = Math.hypot(m.vu, m.vh) || 1;
        m.vu /= len;
        m.vh /= len;
        m.u += m.vu * speed * dt;
        m.h += m.vh * speed * dt;
        if (m.u < 0.03 || m.u > 0.96) {
          m.vu = m.u < 0.5 ? Math.abs(m.vu) : -Math.abs(m.vu);
          m.u = Math.min(0.96, Math.max(0.03, m.u));
        }
        if (m.h < 0.03 || m.h > 0.96) {
          m.vh = m.h < 0.5 ? Math.abs(m.vh) : -Math.abs(m.vh);
          m.h = Math.min(0.96, Math.max(0.03, m.h));
        }
      }
    }
  }

  /** Das Wasserteilchen, das einer Pore am nächsten ist, geht hindurch. */
  private start(from: 0 | 1): void {
    const pore = Math.floor(this.rand() * PORES.length) % PORES.length;
    let best = -1;
    let dist = Infinity;
    this.water.forEach((m, i) => {
      if (m.side !== from) return;
      const d = (1 - m.u) ** 2 + (m.h * this.level(from) - PORES[pore]!) ** 2;
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (best < 0) return;
    const [m] = this.water.splice(best, 1);
    this.transits.push({ from, pore, t: 0, u0: m!.u, y0: m!.h * this.level(from) });
  }
}
