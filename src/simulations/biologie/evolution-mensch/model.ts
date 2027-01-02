/**
 * Daten und Rechenlogik „Evolution des Menschen“. Zeiten in Millionen Jahren vor heute,
 * Hirnvolumen in Millilitern; alles gerundete Richtwerte aus Fossilfunden.
 */
export const SPECIES = ['sahelanthropus', 'ardipithecus', 'afarensis', 'africanus', 'boisei', 'habilis', 'erectus', 'heidelbergensis', 'naledi', 'neandertaler', 'floresiensis', 'sapiens'] as const;
export type Species = (typeof SPECIES)[number];
/** Gruppe für die Farbe: frühe Formen, Australopithecus, Paranthropus, Homo */
export type Group = 'frueh' | 'austra' | 'para' | 'homo';
export interface Find {
  from: number;
  to: number;
  /** mittleres Hirnvolumen */
  brain: number;
  group: Group;
}
export const FINDS: Record<Species, Find> = {
  sahelanthropus: { from: 7, to: 6, brain: 350, group: 'frueh' },
  ardipithecus: { from: 4.5, to: 4.3, brain: 325, group: 'frueh' },
  afarensis: { from: 3.9, to: 2.9, brain: 450, group: 'austra' },
  africanus: { from: 3.3, to: 2.1, brain: 460, group: 'austra' },
  boisei: { from: 2.3, to: 1.2, brain: 510, group: 'para' },
  habilis: { from: 2.4, to: 1.4, brain: 610, group: 'homo' },
  erectus: { from: 1.9, to: 0.11, brain: 950, group: 'homo' },
  heidelbergensis: { from: 0.7, to: 0.2, brain: 1200, group: 'homo' },
  naledi: { from: 0.34, to: 0.24, brain: 540, group: 'homo' },
  neandertaler: { from: 0.4, to: 0.04, brain: 1450, group: 'homo' },
  floresiensis: { from: 0.1, to: 0.05, brain: 420, group: 'homo' },
  sapiens: { from: 0.3, to: 0, brain: 1350, group: 'homo' },
};
export const aliveAt = (t: number): Species[] => SPECIES.filter((s) => t <= FINDS[s].from + 1e-9 && t >= FINDS[s].to - 1e-9);

/* ---------- Schädel und Gang ---------- */

export const SKULLS = ['schimpanse', 'afarensis', 'erectus', 'neandertaler', 'sapiens'] as const;
export type SkullId = (typeof SKULLS)[number];
export const BRAIN: Record<SkullId, number> = { schimpanse: 390, afarensis: FINDS.afarensis.brain, erectus: FINDS.erectus.brain, neandertaler: FINDS.neandertaler.brain, sapiens: FINDS.sapiens.brain };
export interface Traits {
  /** Überaugenwulst 0 kein, 1 mittel, 2 stark */
  brow: 0 | 1 | 2;
  /** vorstehender Kiefer 0 bis 2 */
  snout: 0 | 1 | 2;
  /** Kinn vorhanden */
  chin: boolean;
  /** Eckzähne groß */
  canine: boolean;
}
export const TRAITS: Record<SkullId, Traits> = {
  schimpanse: { brow: 2, snout: 2, chin: false, canine: true },
  afarensis: { brow: 1, snout: 2, chin: false, canine: false },
  erectus: { brow: 2, snout: 1, chin: false, canine: false },
  neandertaler: { brow: 2, snout: 1, chin: false, canine: false },
  sapiens: { brow: 0, snout: 0, chin: true, canine: false },
};
export const PARTS = ['kopf', 'wirbel', 'becken', 'fuss'] as const;
export type Part = (typeof PARTS)[number];

/* ---------- Ausbreitung von Homo sapiens ---------- */

export interface Route {
  id: string;
  /** Beginn und Ende in Tausend Jahren vor heute */
  from: number;
  to: number;
  pts: readonly (readonly [number, number])[];
}
/** Punkte als Längen- und Breitengrad; Amerika mit Länge + 360, damit es rechts liegt */
export const ROUTES: readonly Route[] = [
  { id: 'afrika', from: 300, to: 200, pts: [[-8, 31], [5, 18], [22, 12], [36, 5]] },
  { id: 'sued', from: 250, to: 160, pts: [[36, 5], [33, -10], [26, -28]] },
  { id: 'levante', from: 180, to: 120, pts: [[36, 5], [33, 22], [35.5, 32]] },
  { id: 'australien', from: 70, to: 50, pts: [[38, 8], [46, 15], [62, 25], [78, 18], [95, 20], [103, 8], [115, -5], [131, -14]] },
  { id: 'asien', from: 60, to: 40, pts: [[95, 20], [107, 28], [116, 39]] },
  { id: 'europa', from: 55, to: 45, pts: [[46, 15], [44, 34], [34, 39], [22, 46], [2, 46]] },
  { id: 'sibirien', from: 50, to: 30, pts: [[44, 34], [62, 42], [85, 52], [110, 56], [140, 66]] },
  { id: 'amerika', from: 25, to: 15, pts: [[140, 66], [186, 65], [212, 63], [236, 52], [248, 36], [262, 22], [281, 6], [284, -14], [289, -33], [288, -46]] },
  { id: 'pazifik', from: 5, to: 0.75, pts: [[121, 24], [124, 9], [148, -6], [170, -15], [184, -18], [174, -39]] },
];
/** Anteil einer Strecke, der vor `ka` Tausend Jahren schon zurückgelegt war */
export const progress = (r: Route, ka: number): number => Math.max(0, Math.min(1, (r.from - ka) / (r.from - r.to)));
/** frühester gerundeter Nachweis je Erdteil in Tausend Jahren */
export const ARRIVAL = { afrika: 300, asien: 70, australien: 50, europa: 45, amerika: 20, neuseeland: 0.75 } as const;
export type Land = keyof typeof ARRIVAL;
export const reached = (ka: number): Land[] => (Object.keys(ARRIVAL) as Land[]).filter((l) => ka <= ARRIVAL[l]);

/* ---------- DNA im Vergleich ---------- */

export const PAIRS = ['nachbarn', 'kontinente', 'neandertaler', 'schimpanse'] as const;
export type Pair = (typeof PAIRS)[number];
/** unterschiedliche Bausteine je 1000 (gerundet, nur einzelne Austausche) */
export const DIFF: Record<Pair, number> = { nachbarn: 1, kontinente: 1, neandertaler: 2, schimpanse: 12 };

/* ---------- Kulturelle Evolution ---------- */

/** Erfindungen: Jahre vor heute, gerundet */
export const CULTURE = [
  { id: 'stein', ago: 3.3e6 },
  { id: 'faustkeil', ago: 1.76e6 },
  { id: 'feuer', ago: 4e5 },
  // Schöningen, neu datiert 2025 (Science Advances, doi 10.1126/sciadv.adv0752)
  { id: 'speer', ago: 2e5 },
  { id: 'kunst', ago: 51000 },
  { id: 'acker', ago: 11500 },
  { id: 'schrift', ago: 5300 },
  { id: 'druck', ago: 570 },
  { id: 'netz', ago: 35 },
] as const;
export type CultureId = (typeof CULTURE)[number]['id'];

export const GENERATION = 25;
const START = 0.01;
const logistic = (x: number): number => 1 / (1 + (1 / START - 1) * Math.exp(-x));
/** Anteil mit vorteilhaftem Merkmal nach `years`, Vorteil `s` Prozent je Generation */
export const byGenes = (years: number, s: number): number => logistic((s / 100) * (years / GENERATION));
/** Anteil, der es gelernt hat; jede Person gibt es in 10 Jahren an `k` Personen weiter */
export const byLearning = (years: number, k: number): number => logistic((k / 10) * years);
/** Jahre, bis die Hälfte es hat */
export const halfGenes = (s: number): number => (Math.log(1 / START - 1) / (s / 100)) * GENERATION;
export const halfLearning = (k: number): number => Math.log(1 / START - 1) / (k / 10);
