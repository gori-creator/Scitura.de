/**
 * Artbildung: Rechenlogik ohne Zeichnen. Zahlen nach dem Steckbrief
 * docs/biologie/steckbriefe/artbildung.md; Schwellen und Zeiten sind Modellwerte.
 */
import { seededRandom } from '../../../sim-core';

/* ---------- Gleiche Art? ---------- */

export const PAIRS = ['dogge-dackel', 'pferd-esel', 'amsel-singdrossel', 'raben-nebelkraehe'] as const;
export type Pair = (typeof PAIRS)[number];

export type Animal = 'dogge' | 'dackel' | 'pferd' | 'esel' | 'maultier' | 'amsel' | 'singdrossel' | 'rabenkraehe' | 'nebelkraehe';

/** Antwort auf die Frage nach fruchtbaren Nachkommen */
export type Offspring = 'ja' | 'steril' | 'nein';
/** Urteil nach dem biologischen Artbegriff */
export type Verdict = 'eine' | 'zwei' | 'streit';

export const PAIR: Record<Pair, { a: Animal; b: Animal; offspring: Offspring; verdict: Verdict }> = {
  'dogge-dackel': { a: 'dogge', b: 'dackel', offspring: 'ja', verdict: 'eine' },
  'pferd-esel': { a: 'pferd', b: 'esel', offspring: 'steril', verdict: 'zwei' },
  'amsel-singdrossel': { a: 'amsel', b: 'singdrossel', offspring: 'nein', verdict: 'zwei' },
  'raben-nebelkraehe': { a: 'rabenkraehe', b: 'nebelkraehe', offspring: 'ja', verdict: 'streit' },
};

/** Chromosomenzahlen (2n) */
export const CHROMOSOMES = { pferd: 64, esel: 62 } as const;
/** Mischling: je ein einfacher Satz von beiden Eltern */
export const hybridCount = (a: number, b: number): number => a / 2 + b / 2;
export const MULE = hybridCount(CHROMOSOMES.pferd, CHROMOSOMES.esel);

/* ---------- Trennung (allopatrisch) ---------- */

export const GEN_MAX = 5000;
/** Zeitkonstante des Modells in Generationen */
export const TAU = 2000;
/** größter Abstand, wenn ständig Genfluss besteht (Modellfestlegung: unter 5) */
export const FLOW_MAX = 4.5;

/** genetischer Abstand D (0 … 100) nach `gen` Generationen der Trennung */
export function distance(gen: number, flow: boolean): number {
  const g = Math.max(0, gen);
  return (flow ? FLOW_MAX : 100) * (1 - Math.exp(-g / TAU));
}

/** Generationen, nach denen der Abstand D erreicht ist (ohne Genfluss) */
export const gensFor = (d: number): number => -TAU * Math.log(1 - d / 100);

export const LIMIT_MIX = 25;
export const LIMIT_SEPARATE = 60;
export type Zone = 'mischen' | 'hybride' | 'getrennt';
export const zoneOf = (d: number): Zone => (d < LIMIT_MIX ? 'mischen' : d <= LIMIT_SEPARATE ? 'hybride' : 'getrennt');

/** Fruchtbarkeit der Mischlinge im Bild (1 = wie die Eltern, 0 = keine fruchtbaren Mischlinge) */
export function hybridFertility(d: number): number {
  const z = zoneOf(d);
  if (z === 'mischen') return 1;
  if (z === 'getrennt') return 0;
  return 1 - 0.8 * ((d - LIMIT_MIX) / (LIMIT_SEPARATE - LIMIT_MIX)) - 0.1;
}

/* ---------- Isolationsmechanismen ---------- */

export const BARRIERS = ['zeit', 'oeko', 'verhalten', 'mechanik', 'gameten', 'danach'] as const;
export type Barrier = (typeof BARRIERS)[number];
export const EXAMPLES = ['frosch', 'pieper', 'saenger', 'kaefer', 'seeigel', 'maultier'] as const;
export type Example = (typeof EXAMPLES)[number];

export const BARRIER_OF: Record<Example, Barrier> = { frosch: 'zeit', pieper: 'oeko', saenger: 'verhalten', kaefer: 'mechanik', seeigel: 'gameten', maultier: 'danach' };
export const beforeFertilisation = (b: Barrier): boolean => b !== 'danach';
/** Reihenfolge der Karten im Bild (gemischt, damit die Lage nichts verrät) */
export const CARD_ORDER: readonly Example[] = ['saenger', 'maultier', 'frosch', 'seeigel', 'pieper', 'kaefer'];

/** Zuordnung aus dem Link: je Beispiel (Reihenfolge EXAMPLES) eine Ziffer 0 (offen) bis 6 (Barriere) */
export function readAssign(s: string): number[] {
  return EXAMPLES.map((_, i) => {
    const n = Number(s.charAt(i));
    return Number.isInteger(n) && n >= 1 && n <= BARRIERS.length ? n : 0;
  });
}
/** neue Zuordnung; eine Barriere nimmt nur ein Beispiel auf */
export function assign(s: string, ex: Example, barrier: Barrier): string {
  const a = readAssign(s);
  const slot = BARRIERS.indexOf(barrier) + 1;
  const list = a.map((v) => (v === slot ? 0 : v));
  list[EXAMPLES.indexOf(ex)] = slot;
  return list.join('');
}
export const solvedAssign = (): string => EXAMPLES.map((e) => BARRIERS.indexOf(BARRIER_OF[e]) + 1).join('');
export const isRight = (s: string, ex: Example): boolean => readAssign(s)[EXAMPLES.indexOf(ex)] === BARRIERS.indexOf(BARRIER_OF[ex]) + 1;
export const rightCount = (s: string): number => EXAMPLES.filter((e) => isRight(s, e)).length;

/* ---------- Gründer und Zufall (Wright-Fisher) ---------- */

export const DRIFT_SIZES = [10, 50, 500] as const;
export const DRIFT_GENS = 100;
export const DRIFT_LINES = 8;

/** mittlere Abweichung der Häufigkeit nach einer Generation: √(p·q / 2N) */
export const spread = (n: number, p = 0.5): number => Math.sqrt((p * (1 - p)) / (2 * n));

/** eine Linie: Häufigkeit eines Allels in Generation 0 … gens (Start 0,5) */
export function driftLine(n: number, seed: number, gens = DRIFT_GENS): number[] {
  const rnd = seededRandom(seed);
  const alleles = 2 * n;
  let k = n;
  const out = [0.5];
  for (let t = 1; t <= gens; t++) {
    const p = k / alleles;
    let next = 0;
    if (p >= 1) next = alleles;
    else if (p > 0) for (let i = 0; i < alleles; i++) if (rnd() < p) next++;
    k = next;
    out.push(k / alleles);
  }
  return out;
}

/** alle Linien zu Größe und Startwert; jede Linie hat ihren eigenen festen Startwert */
export function driftLines(n: number, seed: number, lines = DRIFT_LINES): number[][] {
  return Array.from({ length: lines }, (_, i) => driftLine(n, seed * 1009 + i * 77 + n));
}

export const isFixed = (p: number): boolean => p <= 0 || p >= 1;

/* ---------- Darwinfinken ---------- */

export const FINCHES = ['gross', 'klein', 'kaktus', 'specht', 'saenger'] as const;
export type Finch = (typeof FINCHES)[number];
export type Food = 'hart' | 'samen' | 'kaktus' | 'larve' | 'insekt';

/** Schnabelform: Höhe am Grund und Länge relativ zum Kopfradius, Krümmung, Spitze */
export interface Beak {
  depth: number;
  length: number;
  curve: number;
  food: Food;
}
export const BEAK: Record<Finch, Beak> = {
  gross: { depth: 1.05, length: 0.95, curve: 0.22, food: 'hart' },
  klein: { depth: 0.55, length: 0.62, curve: 0.12, food: 'samen' },
  kaktus: { depth: 0.46, length: 1.3, curve: 0.14, food: 'kaktus' },
  specht: { depth: 0.44, length: 1.02, curve: 0.02, food: 'larve' },
  saenger: { depth: 0.24, length: 0.8, curve: 0.04, food: 'insekt' },
};

/* ---------- Weizen ---------- */

export type Genome = 'A' | 'B' | 'D';
export const BASE_N = 7;
export const WHEAT_STEPS = 5;

export interface GenomeCopy {
  genome: Genome;
  /** 1 = einfach (ohne Partner), 2 = als Paar */
  copies: 1 | 2;
}
export interface Plant {
  id: 'einkorn' | 'wildgras' | 'ab' | 'emmer' | 'ziegengras' | 'abd' | 'weizen';
  genomes: GenomeCopy[];
}

const g = (genome: Genome, copies: 1 | 2): GenomeCopy => ({ genome, copies });
export const PLANTS: Record<Plant['id'], Plant> = {
  einkorn: { id: 'einkorn', genomes: [g('A', 2)] },
  wildgras: { id: 'wildgras', genomes: [g('B', 2)] },
  ab: { id: 'ab', genomes: [g('A', 1), g('B', 1)] },
  emmer: { id: 'emmer', genomes: [g('A', 2), g('B', 2)] },
  ziegengras: { id: 'ziegengras', genomes: [g('D', 2)] },
  abd: { id: 'abd', genomes: [g('A', 1), g('B', 1), g('D', 1)] },
  weizen: { id: 'weizen', genomes: [g('A', 2), g('B', 2), g('D', 2)] },
};

export const chromosomeCount = (p: Plant): number => p.genomes.reduce((s, c) => s + BASE_N * c.copies, 0);
export const unpaired = (p: Plant): number => p.genomes.reduce((s, c) => s + (c.copies === 1 ? BASE_N : 0), 0);
export const fertile = (p: Plant): boolean => unpaired(p) === 0;
export const formula = (p: Plant): string => p.genomes.map((c) => c.genome.repeat(c.copies)).join('');

export interface WheatStep {
  /** Ausgangspflanzen (bei Verdopplung nur eine) */
  from: Plant['id'][];
  result: Plant['id'];
  kind: 'eltern' | 'kreuzung' | 'verdopplung';
}
export const WHEAT: readonly WheatStep[] = [
  { from: ['einkorn', 'wildgras'], result: 'ab', kind: 'eltern' },
  { from: ['einkorn', 'wildgras'], result: 'ab', kind: 'kreuzung' },
  { from: ['ab'], result: 'emmer', kind: 'verdopplung' },
  { from: ['emmer', 'ziegengras'], result: 'abd', kind: 'kreuzung' },
  { from: ['abd'], result: 'weizen', kind: 'verdopplung' },
];

/* ---------- Raben- und Nebelkrähe ---------- */

/** Breite der Mischzone im Modell: Anteil der grauen Färbung von 10 % bis 90 %, in km */
export const ZONE_KM = 80;
const SCALE = ZONE_KM / (2 * Math.log(9));
export const X_MAX = 200;

/** Anteil der grauen Färbung am Ort x (km, negativ = Westen) */
export const greyShare = (x: number): number => 1 / (1 + Math.exp(-x / SCALE));
export const inZone = (x: number): boolean => Math.abs(x) <= ZONE_KM / 2 + 1e-9;

/** 12 Krähen am Ort x: schwarz, gemischt, grau (Anschauung; Mittel der Graufärbung = greyShare) */
export function crowMix(x: number, total = 12): { black: number; mixed: number; grey: number } {
  const p = greyShare(x);
  let mixed = Math.round(total * 2 * p * (1 - p));
  let grey = Math.round(total * p - mixed / 2);
  grey = Math.max(0, Math.min(total, grey));
  mixed = Math.max(0, Math.min(total - grey, mixed));
  return { black: total - grey - mixed, mixed, grey };
}
