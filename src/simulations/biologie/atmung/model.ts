/**
 * Atmung und Lunge: Rechenlogik ohne Zeichnen. Alle Zahlen sind Richtwerte für
 * Erwachsene (Steckbrief `docs/biologie/steckbriefe/atmung.md`).
 */

export type StationId = 'nase' | 'rachen' | 'luftroehre' | 'bronchien' | 'bronchiolen' | 'blaeschen';
export const STATIONS: readonly StationId[] = ['nase', 'rachen', 'luftroehre', 'bronchien', 'bronchiolen', 'blaeschen'];

/** Ruhe und höchste Belastung im Modell: Atemzüge je Minute und Atemzugvolumen in L */
export const REST = { rate: 14, vt: 0.5 } as const;
export const HARD = { rate: 40, vt: 2.5 } as const;
/** Dauer eines Atemzugs in Ruhe in s */
export const CYCLE = 60 / REST.rate;
/** Totraum: Luft, die die Bläschen je Atemzug nicht erreicht, in L */
export const DEAD = 0.15;

/** Lungenvolumina in L */
export const VOL = { rv: 1.2, erv: 1.1, vt: 0.5, irv: 3.0 } as const;
export const VITAL = VOL.erv + VOL.vt + VOL.irv;
export const TOTAL = VITAL + VOL.rv;
/** Lungenstand nach ruhigem Ausatmen */
export const BASE = VOL.rv + VOL.erv;

export type ArtId = 'bauch' | 'brust' | 'beide' | 'keine';

/** Wie weit sich Zwerchfell und Rippen bei voller Einatmung bewegen (0…1, Modell) */
export const MUSCLES: Record<ArtId, { diaphragm: number; ribs: number }> = {
  bauch: { diaphragm: 1, ribs: 0 },
  brust: { diaphragm: 0, ribs: 1 },
  beide: { diaphragm: 0.65, ribs: 0.6 },
  keine: { diaphragm: 0, ribs: 0 },
};

/** Art nach Antippen eines Muskels */
export function toggle(art: ArtId, muscle: 'diaphragm' | 'ribs'): ArtId {
  let zf = MUSCLES[art].diaphragm > 0;
  let zr = MUSCLES[art].ribs > 0;
  if (muscle === 'diaphragm') zf = !zf;
  else zr = !zr;
  return zf && zr ? 'beide' : zf ? 'bauch' : zr ? 'brust' : 'keine';
}

/** Anteil des Einatmens an einem Atemzug */
export const INHALE = 0.45;

export interface Breath {
  /** Füllung 0 (ausgeatmet) … 1 (eingeatmet) */
  fill: number;
  /** eingeatmetes Volumen in L */
  vol: number;
  /** Druck in der Lunge gegenüber außen in mmHg */
  pressure: number;
  phase: 'ein' | 'aus' | 'still';
  diaphragm: number;
  ribs: number;
}

/** Zustand an der Stelle x (0…1) eines ruhigen Atemzugs */
export function breathAt(x: number, art: ArtId = 'beide'): Breath {
  if (art === 'keine') return { fill: 0, vol: 0, pressure: 0, phase: 'still', diaphragm: 0, ribs: 0 };
  const u = ((x % 1) + 1) % 1;
  const inh = u < INHALE;
  const a = inh ? u / INHALE : (u - INHALE) / (1 - INHALE);
  const fill = inh ? (1 - Math.cos(Math.PI * a)) / 2 : (1 + Math.cos(Math.PI * a)) / 2;
  // Der Druck folgt der Änderung des Volumens: beim Einatmen höchstens 1 mmHg unter außen
  const pressure = inh ? -Math.sin(Math.PI * a) : (INHALE / (1 - INHALE)) * Math.sin(Math.PI * a);
  const m = MUSCLES[art];
  return { fill, vol: REST.vt * fill, pressure, phase: inh ? 'ein' : 'aus', diaphragm: m.diaphragm * fill, ribs: m.ribs * fill };
}

/* ---------- Belastung ---------- */

export interface Load {
  rate: number;
  /** Atemzugvolumen in L */
  vt: number;
  /** Atemminutenvolumen in L/min */
  minute: number;
  /** Luft, die je Minute die Bläschen erreicht, in L/min */
  alveolar: number;
}

export const minuteVolume = (rate: number, vt: number): number => rate * vt;

/** Belastung 0…100 %: gerade Linie zwischen Ruhe und höchster Belastung (Modell) */
export function load(percent: number): Load {
  const b = Math.max(0, Math.min(1, percent / 100));
  const rate = Math.round(REST.rate + (HARD.rate - REST.rate) * b);
  const vt = Math.round((REST.vt + (HARD.vt - REST.vt) * b) * 10) / 10;
  return { rate, vt, minute: minuteVolume(rate, vt), alveolar: rate * (vt - DEAD) };
}

/** Luft an einem Tag in L */
export const perDay = (minute: number): number => minute * 60 * 24;

/* ---------- Luft ---------- */

export type GasId = 'n2' | 'o2' | 'co2' | 'edel';
export const GASES: readonly GasId[] = ['n2', 'o2', 'co2', 'edel'];
/** Anteile in Prozent (gerundet, trocken gerechnet) */
export const AIR_IN: Record<GasId, number> = { n2: 78, o2: 21, co2: 0.04, edel: 1 };
export const AIR_OUT: Record<GasId, number> = { n2: 78, o2: 17, co2: 4, edel: 1 };

/** Sauerstoffaufnahme in L/min aus den gerundeten Werten */
export const oxygenUptake = (minute: number): number => (minute * (AIR_IN.o2 - AIR_OUT.o2)) / 100;

/** Trübung des Kalkwassers 0…1 nach n Atemzügen (Modell, kein Messwert) */
export function turbidity(n: number, out: boolean): number {
  const k = Math.max(0, n);
  return out ? 1 - Math.exp(-k / 3.5) : 0.004 * Math.min(10, k);
}

/* ---------- Gasaustausch ---------- */

/** Partialdrücke in mmHg */
export const PARTIAL = {
  alveole: { o2: 100, co2: 40 },
  zu: { o2: 40, co2: 46 },
  ab: { o2: 100, co2: 40 },
} as const;

export const ALVEOLI = { min: 300, max: 500, diameterMm: 0.2, area: 100, wallMm: 0.001, court: 81 } as const;

/* ---------- Spirometerkurve ---------- */

export type SpiroPart = 'ruhe' | 'tiefEin' | 'tiefAus' | 'zurueck';
interface Piece {
  dur: number;
  from: number;
  to: number;
  part: SpiroPart;
}

/** Kurve: drei Atemzüge, ganz tief ein, ganz tief aus, zwei Atemzüge. `percent` = Belastung */
export function spiroPieces(percent: number): Piece[] {
  const l = load(percent);
  const b = Math.max(0, Math.min(1, percent / 100));
  const low = BASE - 0.5 * b;
  const high = low + l.vt;
  const half = 30 / l.rate;
  const breath: Piece[] = [
    { dur: half, from: low, to: high, part: 'ruhe' },
    { dur: half, from: high, to: low, part: 'ruhe' },
  ];
  return [
    ...breath,
    ...breath,
    ...breath,
    { dur: 2, from: low, to: TOTAL, part: 'tiefEin' },
    { dur: 3, from: TOTAL, to: VOL.rv, part: 'tiefAus' },
    { dur: 1.5, from: VOL.rv, to: low, part: 'zurueck' },
    ...breath,
    ...breath,
  ];
}

export const spiroDuration = (percent: number): number => spiroPieces(percent).reduce((s, p) => s + p.dur, 0);

/** Volumen in L zur Zeit t */
export function spiroAt(t: number, percent: number): { v: number; part: SpiroPart } {
  const pieces = spiroPieces(percent);
  let rest = Math.max(0, t);
  for (const p of pieces) {
    if (rest <= p.dur) return { v: p.from + ((p.to - p.from) * (1 - Math.cos((Math.PI * rest) / p.dur))) / 2, part: p.part };
    rest -= p.dur;
  }
  const last = pieces[pieces.length - 1]!;
  return { v: last.to, part: last.part };
}

/** Atemstellung und Reserven beim Atmen mit dieser Belastung */
export function reserves(percent: number): { low: number; high: number; erv: number; vt: number; irv: number } {
  const l = load(percent);
  const b = Math.max(0, Math.min(1, percent / 100));
  const low = BASE - 0.5 * b;
  const high = low + l.vt;
  return { low, high, erv: low - VOL.rv, vt: l.vt, irv: TOTAL - high };
}
