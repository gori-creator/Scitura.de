/**
 * Rechenlogik „Umweltfaktoren und ökologische Nische“: Toleranzkurven, Temperaturorgel,
 * Konkurrenzmodell nach Lotka und Volterra, Gräser- und Baumschema, Seevögel und
 * Körpertemperatur. Alle Kurven sind geglättete Modelle mit Richtwerten.
 */
import { seededRandom } from '../../../sim-core';

/* ---------- Toleranzkurve ---------- */

export type FishId = 'forelle' | 'karpfen';
export const FISH_IDS: readonly FishId[] = ['forelle', 'karpfen'];

export interface Tolerance {
  min: number;
  opt: number;
  max: number;
  /** Vorzugsbereich in °C */
  pref: readonly [number, number];
}

export const FISH: Record<FishId, Tolerance> = {
  forelle: { min: 0, opt: 13, max: 25, pref: [9, 17] },
  karpfen: { min: 2, opt: 24, max: 36, pref: [18, 28] },
};

/** Pessimum: weniger als 20 % Aktivität (Festlegung des Modells) */
export const PESSIMUM = 0.2;

const smooth = (s: number): number => s * s * (3 - 2 * s);

/** Aktivität 0 … 1: null an Minimum und Maximum, 1 im Optimum */
export function activity(t: Tolerance, temp: number): number {
  if (temp <= t.min || temp >= t.max) return 0;
  return temp <= t.opt ? smooth((temp - t.min) / (t.opt - t.min)) : smooth((t.max - temp) / (t.max - t.opt));
}

/** Umkehrung von smooth auf [0, 1] */
function unsmooth(y: number): number {
  let a = 0;
  let b = 1;
  for (let i = 0; i < 50; i++) {
    const m = (a + b) / 2;
    if (smooth(m) < y) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

/** Temperaturen, an denen die Aktivität 20 % erreicht (linkes und rechtes Pessimum) */
export function pessimumEdges(t: Tolerance): [number, number] {
  const s = unsmooth(PESSIMUM);
  return [t.min + s * (t.opt - t.min), t.max - s * (t.max - t.opt)];
}

export type Zone = 'ausserhalb' | 'pessimum' | 'optimum' | 'vorzug' | 'toleranz';

export function zoneAt(t: Tolerance, temp: number): Zone {
  if (temp <= t.min || temp >= t.max) return 'ausserhalb';
  if (activity(t, temp) < PESSIMUM) return 'pessimum';
  if (Math.abs(temp - t.opt) < 0.75) return 'optimum';
  if (temp >= t.pref[0] && temp <= t.pref[1]) return 'vorzug';
  return 'toleranz';
}

/* ---------- Temperaturorgel ---------- */

export type BugId = 'heimchen' | 'feuerwanze';
export const BUG_IDS: readonly BugId[] = ['heimchen', 'feuerwanze'];
export const ORGAN_MIN = 5;
export const ORGAN_MAX = 45;
export const BUG_COUNT = 40;
/** Breite eines Abschnitts in K */
export const SECTION = 5;
export const SECTIONS = (ORGAN_MAX - ORGAN_MIN) / SECTION;
export const BUG_PREF: Record<BugId, readonly [number, number]> = { heimchen: [28, 34], feuerwanze: [24, 30] };

export interface Bug {
  /** Temperatur am Ort des Tiers in °C */
  temp: number;
  /** Lage quer zur Rinne, 0 … 1 */
  lane: number;
  /** Blickrichtung: 1 nach warm, −1 nach kalt */
  dir: 1 | -1;
  /** 0 … 1: läuft es noch? */
  walking: number;
}

interface Seed {
  start: number;
  goal: number;
  tau: number;
  lane: number;
  phase: number;
}

const seeds = new Map<BugId, Seed[]>();

function seedsOf(art: BugId): Seed[] {
  let s = seeds.get(art);
  if (s) return s;
  const r = seededRandom(art === 'heimchen' ? 2171 : 977);
  const n = BUG_COUNT;
  // Anfang: über die ganze Rinne verteilt (in jeden Abschnitt gleich viele), dann gemischt
  const starts = Array.from({ length: n }, (_, i) => ORGAN_MIN + ((i + 0.1 + 0.8 * r()) / n) * (ORGAN_MAX - ORGAN_MIN));
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [starts[i], starts[j]] = [starts[j]!, starts[i]!];
  }
  const [lo, hi] = BUG_PREF[art];
  const mid = (lo + hi) / 2;
  s = starts.map((start, i) => {
    // die meisten landen im Vorzugsbereich, einige knapp daneben
    const inside = i % 8 !== 0;
    const goal = inside ? mid + (r() + r() - 1) * ((hi - lo) / 2) * 0.95 : mid + (r() < 0.5 ? -1 : 1) * ((hi - lo) / 2 + 1 + r() * 4);
    return { start, goal, tau: 0.45 + 0.5 * r(), lane: r(), phase: r() * Math.PI * 2 };
  });
  seeds.set(art, s);
  return s;
}

/** Lage aller Tiere zum Zeitpunkt z (0 … 1); nur von z abhängig, damit Links denselben Zustand zeigen */
export function bugsAt(art: BugId, z: number): Bug[] {
  const zz = Math.min(1, Math.max(0, z));
  return seedsOf(art).map((s) => {
    const u = Math.min(1, zz / s.tau);
    const way = smooth(u);
    const wiggle = Math.sin(zz * 14 + s.phase) * 1.3 * zz * (1 - zz * 0.6) * (1 - u * 0.7);
    const temp = Math.min(ORGAN_MAX - 0.3, Math.max(ORGAN_MIN + 0.3, s.start + (s.goal - s.start) * way + wiggle));
    return { temp, lane: s.lane, dir: s.goal >= s.start ? 1 : -1, walking: u < 1 && zz > 0 ? 1 : 0.15 };
  });
}

/** Anzahl der Tiere je Abschnitt; die Summe ist immer 40 */
export function sectionCounts(art: BugId, z: number): number[] {
  const c = new Array<number>(SECTIONS).fill(0);
  for (const b of bugsAt(art, z)) c[Math.min(SECTIONS - 1, Math.floor((b.temp - ORGAN_MIN) / SECTION))]!++;
  return c;
}

export function inPreference(art: BugId, z: number): number {
  const [lo, hi] = BUG_PREF[art];
  return bugsAt(art, z).filter((b) => b.temp >= lo && b.temp <= hi).length;
}

/* ---------- Pantoffeltierchen ---------- */

export type SpeciesId = 'aurelia' | 'caudatum' | 'bursaria';
export const SPECIES_IDS: readonly SpeciesId[] = ['aurelia', 'caudatum', 'bursaria'];
export type KonkId = 'allein' | 'aurelia-caudatum' | 'caudatum-bursaria';
export const KONK_IDS: readonly KonkId[] = ['allein', 'aurelia-caudatum', 'caudatum-bursaria'];
export const DAYS = 24;

/** Wachstumsrate je Tag, Kapazität (Anteil, P. aurelia allein = 100) */
export const PARA: Record<SpeciesId, { r: number; k: number }> = {
  aurelia: { r: 0.45, k: 100 },
  caudatum: { r: 0.7, k: 60 },
  bursaria: { r: 0.4, k: 60 },
};
const START = 3;

/** Konkurrenzbeiwert: wie stark ein Tier der zweiten Art die erste hemmt (Modell) */
export function alpha(of: SpeciesId, by: SpeciesId): number {
  if (of === by) return 1;
  if (of === 'caudatum' && by === 'aurelia') return 1.5;
  if (of === 'aurelia' && by === 'caudatum') return 0.5;
  return 0.4;
}

export const speciesOf = (mit: KonkId): readonly SpeciesId[] => (mit === 'allein' ? SPECIES_IDS : (mit.split('-') as SpeciesId[]));

const STEP = 0.05;
const cache = new Map<KonkId, Record<SpeciesId, number>[]>();

function run(mit: KonkId): Record<SpeciesId, number>[] {
  let s = cache.get(mit);
  if (s) return s;
  const list = speciesOf(mit);
  const together = mit !== 'allein';
  let n: Record<SpeciesId, number> = { aurelia: 0, caudatum: 0, bursaria: 0 };
  for (const id of list) n[id] = START;
  const deriv = (m: Record<SpeciesId, number>): Record<SpeciesId, number> => {
    const d: Record<SpeciesId, number> = { aurelia: 0, caudatum: 0, bursaria: 0 };
    for (const a of list) {
      let load = m[a];
      if (together) for (const b of list) if (b !== a) load += alpha(a, b) * m[b];
      d[a] = PARA[a].r * m[a] * (1 - load / PARA[a].k);
    }
    return d;
  };
  const add = (m: Record<SpeciesId, number>, d: Record<SpeciesId, number>, h: number): Record<SpeciesId, number> => ({
    aurelia: m.aurelia + d.aurelia * h,
    caudatum: m.caudatum + d.caudatum * h,
    bursaria: m.bursaria + d.bursaria * h,
  });
  s = [n];
  for (let i = 0; i < Math.round(DAYS / STEP); i++) {
    const k1 = deriv(n);
    const k2 = deriv(add(n, k1, STEP / 2));
    const k3 = deriv(add(n, k2, STEP / 2));
    const k4 = deriv(add(n, k3, STEP));
    n = add(n, { aurelia: (k1.aurelia + 2 * k2.aurelia + 2 * k3.aurelia + k4.aurelia) / 6, caudatum: (k1.caudatum + 2 * k2.caudatum + 2 * k3.caudatum + k4.caudatum) / 6, bursaria: (k1.bursaria + 2 * k2.bursaria + 2 * k3.bursaria + k4.bursaria) / 6 }, STEP);
    s.push(n);
  }
  cache.set(mit, s);
  return s;
}

/** Menge einer Art am Tag t (Anteil); Arten, die nicht dabei sind, haben 0 */
export function amount(mit: KonkId, id: SpeciesId, t: number): number {
  const s = run(mit);
  const i = Math.min(s.length - 1, Math.max(0, t / STEP));
  const a = Math.floor(i);
  const b = Math.min(s.length - 1, a + 1);
  return s[a]![id] + (s[b]![id] - s[a]![id]) * (i - a);
}

/* ---------- Gräser ---------- */

export type GrassId = 'glatthafer' | 'trespe' | 'fuchsschwanz';
export const GRASS_IDS: readonly GrassId[] = ['fuchsschwanz', 'glatthafer', 'trespe'];
export const GW_MAX = 150;

interface Bell {
  peak: number;
  left: number;
  right: number;
  top: number;
}

/** schematische Ertragskurven (Anteil, höchster Wert allein = 100) */
export const GRASS: Record<GrassId, { allein: Bell; zusammen: Bell }> = {
  glatthafer: { allein: { peak: 35, left: 30, right: 70, top: 100 }, zusammen: { peak: 52, left: 26, right: 42, top: 82 } },
  trespe: { allein: { peak: 32, left: 30, right: 85, top: 72 }, zusammen: { peak: 118, left: 34, right: 55, top: 46 } },
  fuchsschwanz: { allein: { peak: 25, left: 28, right: 52, top: 85 }, zusammen: { peak: 10, left: 22, right: 27, top: 66 } },
};

export function yieldAt(id: GrassId, gw: number, together: boolean): number {
  const b = GRASS[id][together ? 'zusammen' : 'allein'];
  const d = (gw - b.peak) / (gw < b.peak ? b.left : b.right);
  return b.top * Math.exp(-d * d);
}

/** Lage des höchsten Ertrags (in cm, auf 1 cm genau) */
export function bestGw(id: GrassId, together: boolean): number {
  let best = 0;
  for (let gw = 1; gw <= GW_MAX; gw++) if (yieldAt(id, gw, together) > yieldAt(id, best, together)) best = gw;
  return best;
}

/* ---------- Bäume (Ökogramm nach Ellenberg, stark vereinfacht) ---------- */

export type TreeId = 'buche' | 'eiche' | 'kiefer' | 'erle';
export const TREE_IDS: readonly TreeId[] = ['buche', 'eiche', 'kiefer', 'erle'];

/** Eck­punkte im Feld: x = Feuchte (0 trocken … 1 nass), y = Säure (0 sauer … 1 kalkreich) */
export type Poly = readonly (readonly [number, number])[];

/** Bereiche, in denen der Baum allein wachsen kann */
export const TREE_CAN: Record<TreeId, readonly Poly[]> = {
  buche: [[[0.14, 0.06], [0.45, 0.02], [0.76, 0.1], [0.8, 0.5], [0.74, 0.94], [0.45, 0.99], [0.14, 0.92], [0.09, 0.5]]],
  eiche: [[[0.1, 0.02], [0.5, 0], [0.86, 0.03], [0.9, 0.45], [0.82, 0.88], [0.45, 0.94], [0.12, 0.84], [0.06, 0.45]]],
  kiefer: [[[0.02, 0.01], [0.6, 0], [0.97, 0.01], [0.97, 0.4], [0.84, 0.8], [0.7, 1], [0.05, 1], [0.02, 0.5]]],
  erle: [[[0.42, 0.2], [0.7, 0.13], [1, 0.19], [1, 0.95], [0.72, 1], [0.45, 0.9], [0.38, 0.55]]],
};

/** Bereiche, in denen er sich gegen andere durchsetzt */
export const TREE_WINS: Record<TreeId, readonly Poly[]> = {
  buche: [[[0.27, 0.17], [0.47, 0.13], [0.64, 0.2], [0.65, 0.55], [0.6, 0.85], [0.42, 0.9], [0.26, 0.8], [0.22, 0.5]]],
  eiche: [
    [[0.15, 0.04], [0.26, 0.03], [0.24, 0.22], [0.19, 0.45], [0.14, 0.34]],
    [[0.66, 0.05], [0.8, 0.07], [0.83, 0.3], [0.74, 0.42], [0.68, 0.24]],
  ],
  kiefer: [
    [[0.02, 0.01], [0.13, 0.02], [0.13, 0.4], [0.12, 0.85], [0.05, 0.99], [0.02, 0.5]],
    [[0.83, 0.01], [0.97, 0.01], [0.97, 0.22], [0.84, 0.2]],
  ],
  erle: [[[0.82, 0.32], [1, 0.29], [1, 0.94], [0.83, 0.96], [0.79, 0.62]]],
};

export function inPoly(p: Poly, x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const canGrow = (id: TreeId, x: number, y: number): boolean => TREE_CAN[id].some((p) => inPoly(p, x, y));
export const winsAt = (id: TreeId, x: number, y: number): boolean => TREE_WINS[id].some((p) => inPoly(p, x, y));

/* ---------- Vögel am See ---------- */

export type BirdId = 'graureiher' | 'stockente' | 'schwan' | 'reiherente' | 'haubentaucher';
export const BIRD_IDS: readonly BirdId[] = ['graureiher', 'stockente', 'schwan', 'reiherente', 'haubentaucher'];
export type Method = 'waten' | 'gruendeln' | 'hals' | 'tauchen';

/** Suchtiefe in m (Richtwerte) */
export const BIRDS: Record<BirdId, { from: number; to: number; method: Method }> = {
  graureiher: { from: 0, to: 0.5, method: 'waten' },
  stockente: { from: 0, to: 0.4, method: 'gruendeln' },
  schwan: { from: 0, to: 0.9, method: 'hals' },
  reiherente: { from: 1, to: 5, method: 'tauchen' },
  haubentaucher: { from: 1, to: 6, method: 'tauchen' },
};

export const LAKE_DEPTH = 6;
/** Anteil der Zeichenhöhe: oberster Meter gestreckt, darunter gestaucht (nicht gleichmäßig) */
export const depthPos = (m: number): number => (m <= 1 ? 0.4 * m : 0.4 + (0.6 * (m - 1)) / (LAKE_DEPTH - 1));

/** gemeinsame Suchtiefe zweier Arten in m */
export function overlap(a: BirdId, b: BirdId): number {
  return Math.max(0, Math.min(BIRDS[a].to, BIRDS[b].to) - Math.max(BIRDS[a].from, BIRDS[b].from));
}

/* ---------- Körpertemperatur ---------- */

export type BodyId = 'eidechse' | 'maus';
export const BODY_IDS: readonly BodyId[] = ['eidechse', 'maus'];
export const MOUSE_TEMP = 37;

export const bodyTemp = (id: BodyId, ut: number): number => (id === 'maus' ? MOUSE_TEMP : ut);

/** Energiebedarf der Maus im Verhältnis zum Bedarf bei Wärme (schematisch) */
export const mouseEnergy = (ut: number): number => 1 + Math.max(0, 30 - ut) / 20;
