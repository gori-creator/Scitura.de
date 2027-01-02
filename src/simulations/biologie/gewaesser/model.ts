/** Rechnungen „Bach und See“: Güteindex, Schichtung, Sichttiefe, Selbstreinigung, Salz und Licht. */

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/* ---------- Gewässergüte ---------- */
export const ANIMALS = ['steinfliegenlarve', 'eintagsfliegenlarve', 'koecherfliegenlarve', 'bachflohkrebs', 'zuckmueckenlarve', 'schlammroehrenwurm'] as const;
/** Saprobiewerte einzelner Arten dieser Gruppen */
export const SAPROBIC = [1.2, 1.3, 2.0, 2.0, 3.4, 3.6] as const;
/** Fang je Stelle: Nummern der Tiere; jedes Tier steht für eine Häufigkeitsstufe */
export const CATCH: readonly (readonly number[])[] = [
  [0, 1, 0, 2, 1, 0, 1, 0],
  [3, 2, 3, 4, 3, 2, 2, 3],
  [5, 4, 5, 3, 4, 5, 4, 5, 4, 5],
];
export const counts = (site: number, done: string): number[] => {
  const n = [0, 0, 0, 0, 0, 0];
  CATCH[site]!.forEach((a, i) => done[i] === '1' && n[a]!++);
  return n;
};
export const index = (h: readonly number[]): number | null => {
  const sum = h.reduce((a, b) => a + b, 0);
  return sum ? h.reduce((a, b, i) => a + b * SAPROBIC[i]!, 0) / sum : null;
};
export const CLASSES = ['I', 'I–II', 'II', 'II–III', 'III', 'III–IV', 'IV'] as const;
export const LIMITS = [1, 1.5, 1.8, 2.3, 2.7, 3.2, 3.5, 4] as const;
export const classOf = (s: number): number => {
  const i = LIMITS.slice(1, -1).findIndex((l) => s < l);
  return i < 0 ? CLASSES.length - 1 : i;
};

/* ---------- See im Jahr ---------- */
export const DEPTH = 20;
/** Dichte in kg/m³ */
export const density = (t: number): number => 1000 * (1 - 6.8e-6 * (t - 4) ** 2);
/** Sauerstoffsättigung in mg/L */
export const saturation = (t: number): number => 14.6 - 0.3943 * t + 0.007714 * t * t - 0.0000646 * t ** 3;
/** Temperatur an der Oberfläche und am Grund, Mitte des Monats (Modellwerte) */
const TOP = [1, 1, 4, 7, 13, 18, 21, 21, 17, 11, 6, 3] as const;
const LOW = [4, 4, 4, 5, 5, 5, 5, 5, 5, 5.5, 6, 4] as const;
/** Sauerstoff am Grund, wenn kein Wasser von oben kommt (Modellwerte) */
const O2_LOW = [11, 10, 12, 11.8, 10, 8, 6, 4.5, 3, 2, 8, 11.5] as const;
export const ice = (month: number): boolean => month <= 2;
/** Tiefe in Meter, bis zu der der Wind mischt */
export function mixDepth(month: number, wind: number): number {
  if (ice(month)) return 0.5;
  const d = Math.abs(density(TOP[month - 1]!) - density(LOW[month - 1]!));
  return Math.min(DEPTH, 1.5 + (1.6 * wind) / Math.sqrt(Math.max(d, 1e-4)));
}
export const mixed = (month: number, wind: number): boolean => mixDepth(month, wind) >= DEPTH;
/** oben und unten fast gleich warm: keine Schichten, auch wenn kein Wind mischt */
export const even = (month: number): boolean => Math.abs(TOP[month - 1]! - LOW[month - 1]!) <= 1;
export function lake(month: number, wind: number, z: number): { t: number; o2: number } {
  const a = TOP[month - 1]!;
  const b = LOW[month - 1]!;
  const m = mixDepth(month, wind);
  if (m >= DEPTH) return { t: (a + b) / 2, o2: saturation((a + b) / 2) };
  const q = z <= m ? 1 : Math.exp(-(z - m) / 1.5);
  return { t: b + (a - b) * q, o2: O2_LOW[month - 1]! + (saturation(a) - O2_LOW[month - 1]!) * q };
}

/* ---------- Nährstoffe ---------- */
/** Sichttiefe in Meter bei P µg Phosphor je Liter */
export const sight = (p: number): number => 12 / (1 + p / 10);
/** Algen als Anteil 0 … 1 */
export const algae = (p: number): number => p / (p + 40);
/** Sauerstoff am Grund im Spätsommer, mg/L */
export const groundO2 = (p: number): number => clamp(10 - 0.11 * p, 0, 10);

/* ---------- Selbstreinigung (Streeter und Phelps) ---------- */
export const SAT20 = 9.1;
export const river = (load: number, days: number): number => clamp(SAT20 - ((0.3 * load) / 0.5) * (Math.exp(-0.3 * days) - Math.exp(-0.8 * days)), 0, SAT20);
export const DAYS = 10;
/** kritischer Bereich für Fische, mg/L */
export const NEED = { forelle: 4, karpfen: 2 } as const;

/* ---------- Salz und Licht ---------- */
/** Dichte bei s Gramm Salz je Kilogramm Wasser */
export const saltDensity = (s: number): number => 1000 + 0.77 * s;
export const WATERS = ['see', 'kueste', 'ozean'] as const;
export type Water = (typeof WATERS)[number];
const FADE: Record<Water, number> = { see: 0.6, kueste: 0.15, ozean: 0.023 };
export const light = (w: Water, z: number): number => Math.exp(-FADE[w] * z);
