/**
 * Sukzession: Rechenlogik ohne Zeichnen. Alle Verläufe sind Modellannahmen. Reihenfolge
 * und Dauer hängen in der Natur stark vom Ort ab.
 */
import { seededRandom } from '../../../sim-core';

export type Start = 'fels' | 'kahl' | 'acker';
export const STARTS: readonly Start[] = ['fels', 'kahl', 'acker'];
export const T_MAX = 200;

export type StageId = 'gestein' | 'flechten' | 'kraeuter' | 'schlag' | 'brombeer' | 'acker' | 'wiese' | 'gebuesch' | 'vorwald' | 'pionierwald' | 'mischwald' | 'wald';

/** Stadien je Ausgang mit dem Jahr, in dem sie im Modell beginnen */
export const STAGES: Record<Start, readonly { from: number; id: StageId }[]> = {
  fels: [
    { from: 0, id: 'gestein' },
    { from: 5, id: 'flechten' },
    { from: 20, id: 'kraeuter' },
    { from: 45, id: 'gebuesch' },
    { from: 70, id: 'pionierwald' },
    { from: 130, id: 'wald' },
  ],
  kahl: [
    { from: 0, id: 'schlag' },
    { from: 1, id: 'kraeuter' },
    { from: 3, id: 'brombeer' },
    { from: 7, id: 'vorwald' },
    { from: 12, id: 'pionierwald' },
    { from: 30, id: 'mischwald' },
    { from: 90, id: 'wald' },
  ],
  acker: [
    { from: 0, id: 'acker' },
    { from: 1, id: 'kraeuter' },
    { from: 3, id: 'wiese' },
    { from: 12, id: 'gebuesch' },
    { from: 25, id: 'pionierwald' },
    { from: 50, id: 'mischwald' },
    { from: 110, id: 'wald' },
  ],
};

export function stageAt(start: Start, t: number): StageId {
  let id = STAGES[start][0]!.id;
  for (const s of STAGES[start]) if (t >= s.from) id = s.id;
  return id;
}

/** Schichten des Bewuchses; Werte 0 bis 1 (Deckung und Größe) */
export type Layer = 'flechte' | 'moos' | 'kraut' | 'strauch' | 'birke' | 'buche';
type Keys = readonly (readonly [number, number])[];

export function interp(k: Keys, t: number): number {
  if (t <= k[0]![0]) return k[0]![1];
  for (let i = 1; i < k.length; i++) {
    const [x1, y1] = k[i]!;
    if (t <= x1) {
      const [x0, y0] = k[i - 1]!;
      return y0 + ((y1 - y0) * (t - x0)) / (x1 - x0);
    }
  }
  return k[k.length - 1]![1];
}

const COVER: Record<Start, Record<Layer, Keys>> = {
  fels: {
    flechte: [[0, 0], [5, 0.15], [20, 0.9], [45, 0.8], [90, 0.25], [140, 0.05]],
    moos: [[0, 0], [12, 0], [30, 0.7], [70, 0.9], [120, 0.5], [200, 0.4]],
    kraut: [[0, 0], [18, 0], [40, 0.7], [70, 0.9], [120, 0.45], [200, 0.35]],
    strauch: [[0, 0], [35, 0], [55, 0.8], [80, 0.6], [130, 0.25], [200, 0.2]],
    birke: [[0, 0], [45, 0], [75, 0.7], [110, 0.9], [160, 0.35], [200, 0.2]],
    buche: [[0, 0], [80, 0], [130, 0.6], [200, 0.95]],
  },
  kahl: {
    flechte: [[0, 0]],
    moos: [[0, 0.15], [10, 0.25], [40, 0.4], [200, 0.45]],
    kraut: [[0, 0.08], [1, 0.75], [3, 0.95], [7, 0.6], [15, 0.4], [50, 0.25], [200, 0.35]],
    strauch: [[0, 0], [1, 0.08], [3, 0.65], [6, 0.9], [15, 0.5], [40, 0.25], [200, 0.2]],
    birke: [[0, 0], [2, 0.1], [7, 0.45], [15, 0.9], [35, 0.9], [80, 0.35], [200, 0.1]],
    buche: [[0, 0], [10, 0], [30, 0.3], [80, 0.8], [200, 1]],
  },
  acker: {
    flechte: [[0, 0]],
    moos: [[0, 0], [5, 0.1], [40, 0.4], [200, 0.45]],
    kraut: [[0, 0.1], [2, 0.85], [8, 1], [20, 0.6], [50, 0.3], [200, 0.35]],
    strauch: [[0, 0], [5, 0.05], [15, 0.6], [25, 0.8], [50, 0.35], [200, 0.2]],
    birke: [[0, 0], [12, 0], [28, 0.7], [50, 0.9], [100, 0.35], [200, 0.1]],
    buche: [[0, 0], [30, 0], [60, 0.4], [110, 0.85], [200, 1]],
  },
};

export const cover = (start: Start, layer: Layer, t: number): number => interp(COVER[start][layer], t);

/** Bodentiefe in cm (Modell) */
const SOIL: Record<Start, Keys> = {
  fels: [[0, 0], [10, 0.5], [30, 2], [60, 6], [100, 12], [200, 28]],
  kahl: [[0, 40], [200, 50]],
  acker: [[0, 35], [10, 36], [200, 50]],
};
export const soilDepth = (start: Start, t: number): number => interp(SOIL[start], t);

/** Licht am Boden in Prozent des Lichts über der Vegetation (Modell) */
export function lightAtGround(start: Start, t: number): number {
  const c = (l: Layer) => cover(start, l, t);
  const share = (1 - 0.2 * c('kraut')) * (1 - 0.3 * c('strauch')) * (1 - 0.45 * c('birke')) * (1 - 0.9 * c('buche'));
  return Math.max(2, Math.round((share * 100) / 5) * 5);
}

/* ---------- Artenzahl ---------- */

/** Modell: S(t) = 25 · (1 − e^(−t/20)) + 35 · (t/60) · e^(1 − t/60) */
export function speciesModel(t: number): number {
  return 25 * (1 - Math.exp(-t / 20)) + 35 * (t / 60) * Math.exp(1 - t / 60);
}

export const POOL = 60;
export const speciesCount = (t: number): number => Math.min(POOL, Math.max(0, Math.round(speciesModel(t))));

/** Arten (Nummern ab 1) in Probefläche `i` zum Zeitpunkt `t` */
export function plotSpecies(t: number, i: number): number[] {
  const n = speciesCount(t);
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    const q = 0.06 + 0.3 * seededRandom(977 + k * 31)();
    if (seededRandom(5 + k * 101 + i * 7907 + Math.round(t) * 13)() < q) out.push(k + 1);
  }
  return out;
}

/** verschiedene Arten in den ersten `p` Probeflächen */
export function foundSpecies(t: number, p: number): number[] {
  const all = new Set<number>();
  for (let i = 0; i < p; i++) for (const k of plotSpecies(t, i)) all.add(k);
  return [...all].sort((a, b) => a - b);
}

/** eingetragene Messzeitpunkte („20.60“) lesen */
export function readTimes(s: string): number[] {
  const list = s
    .split('.')
    .filter((x) => /^\d{1,3}$/.test(x))
    .map(Number)
    .filter((x) => x <= T_MAX);
  return [...new Set(list)].sort((a, b) => a - b).slice(0, 20);
}
export const addTime = (s: string, t: number): string => readTimes(`${s}.${Math.round(t)}`).join('.');

/* ---------- Ansprüche der Arten ---------- */

export type Plant = 'flechte' | 'moos' | 'weidenroeschen' | 'birke' | 'himbeere' | 'sauerklee' | 'buche';
export const PLANTS: readonly Plant[] = ['flechte', 'moos', 'weidenroeschen', 'birke', 'himbeere', 'sauerklee', 'buche'];

/** Bereiche, in denen die Art im Modell anwächst: Licht und Bodenentwicklung je 0 bis 100 */
export const NEEDS: Record<Plant, { light: readonly [number, number]; soil: readonly [number, number]; pioneer: boolean }> = {
  flechte: { light: [60, 100], soil: [0, 15], pioneer: true },
  moos: { light: [10, 80], soil: [5, 100], pioneer: true },
  weidenroeschen: { light: [65, 100], soil: [30, 100], pioneer: true },
  birke: { light: [60, 100], soil: [20, 100], pioneer: true },
  himbeere: { light: [40, 100], soil: [50, 100], pioneer: false },
  sauerklee: { light: [5, 35], soil: [55, 100], pioneer: false },
  buche: { light: [5, 60], soil: [60, 100], pioneer: false },
};

export type Verdict = 'ok' | 'dunkel' | 'hell' | 'flach' | 'tief';
export function verdict(p: Plant, light: number, soil: number): Verdict {
  const n = NEEDS[p];
  if (soil < n.soil[0]) return 'flach';
  if (soil > n.soil[1]) return 'tief';
  if (light < n.light[0]) return 'dunkel';
  if (light > n.light[1]) return 'hell';
  return 'ok';
}

/* ---------- Störung ---------- */

export type Disturbance = 'sturm' | 'feuer' | 'mahd';
export const DISTURBANCES: readonly Disturbance[] = ['sturm', 'feuer', 'mahd'];

/** Anteil nie gestörter Felder nach t Jahren bei Wahrscheinlichkeit h (in %) je Jahr */
export const undisturbedShare = (h: number, t: number): number => (1 - h / 100) ** t;

/** Jahre seit der letzten Störung je Feld; `null`: im ganzen Zeitraum nie gestört */
export function mosaic(h: number, t: number, cells: number): (number | null)[] {
  return Array.from({ length: cells }, (_, i) => {
    const r = seededRandom(4111 + i * 2741);
    let last: number | null = null;
    for (let y = 1; y <= t; y++) if (r() < h / 100) last = y;
    return last === null ? null : t - last;
  });
}

export type Age = 'offen' | 'kraut' | 'gebuesch' | 'jung' | 'alt';
export const AGES: readonly Age[] = ['offen', 'kraut', 'gebuesch', 'jung', 'alt'];
export function ageClass(years: number): Age {
  return years < 1 ? 'offen' : years < 5 ? 'kraut' : years < 15 ? 'gebuesch' : years < 50 ? 'jung' : 'alt';
}

/** Zustand eines Felds; bei der Mahd beginnt alles als frisch gemähte Wiese */
export function fieldAge(kind: Disturbance, since: number | null, t: number): Age {
  if (since !== null) return ageClass(since);
  return kind === 'mahd' ? ageClass(t) : 'alt';
}

/* ---------- Pflege ---------- */

export type Goal = 'blumen' | 'gehoelz' | 'kurz';
export const GOALS: readonly Goal[] = ['blumen', 'gehoelz', 'kurz'];
export const YEARS = 30;

export interface Meadow {
  /** Deckung 0 bis 1 */
  blumen: number;
  graeser: number;
  gehoelze: number;
}

/** Wiese nach `j` Jahren bei `m` Schnitten je Jahr (Modell) */
export function meadow(m: number, j: number): Meadow {
  const end: Meadow[] = [
    { blumen: 0.15, graeser: 0.2, gehoelze: 0.9 },
    { blumen: 0.85, graeser: 0.6, gehoelze: 0.03 },
    { blumen: 0.65, graeser: 0.75, gehoelze: 0 },
    { blumen: 0.25, graeser: 0.95, gehoelze: 0 },
  ];
  const e = end[Math.max(0, Math.min(3, Math.round(m)))]!;
  const start: Meadow = { blumen: 0.5, graeser: 0.8, gehoelze: 0 };
  const k = Math.min(1, Math.max(0, j / (m < 0.5 ? 22 : 8)));
  const mix = (a: number, b: number) => a + (b - a) * k;
  return { blumen: mix(start.blumen, e.blumen), graeser: mix(start.graeser, e.graeser), gehoelze: mix(start.gehoelze, e.gehoelze) };
}

/** Passt das Ergebnis nach 30 Jahren zum Ziel? */
export function reaches(m: number, goal: Goal): boolean {
  const w = meadow(m, YEARS);
  return goal === 'blumen' ? w.blumen >= 0.6 : goal === 'gehoelz' ? w.gehoelze >= 0.6 : Math.round(m) === 3;
}
