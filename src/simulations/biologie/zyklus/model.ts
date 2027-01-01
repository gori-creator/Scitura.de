/**
 * Rechenlogik „Pubertät, Zyklus und Schwangerschaft“.
 * Hormonkurven sind Modellkurven in Prozent des jeweiligen Höchstwerts, keine Laborwerte.
 */

/** Glocke mit verschiedener Breite links und rechts */
const bell = (x: number, left: number, right = left): number => Math.exp(-((x / (x < 0 ? left : right)) ** 2));

/** Die zweite Zyklushälfte dauert im Modell immer 14 Tage; nur die erste ist verschieden lang. */
export const LUTEAL = 14;
export const ovulation = (len: number): number => len - LUTEAL;

export const HORMONES = ['fsh', 'lh', 'oestrogen', 'progesteron'] as const;
export type Hormone = (typeof HORMONES)[number];

/** Hormonspiegel am Tag `d` (ab 1) in Prozent; `bf`: Befruchtung und Einnistung haben stattgefunden */
export function hormone(h: Hormone, d: number, len: number, bf = false): number {
  const t = d - ovulation(len);
  // nach der Einnistung (etwa Tag 7) hält HCG den Gelbkörper am Leben
  const keep = bf && t > 7;
  switch (h) {
    case 'fsh':
      return 15 + 20 * bell(d - 3, 3, 4) + 45 * bell(t + 1, 1.1) * (bf && t > 2 ? 0 : 1);
    case 'lh':
      return 8 + 92 * bell(t + 1, 1);
    case 'oestrogen':
      return 10 + 90 * bell(t + 2, 4, 1.6) + 48 * (keep ? 1 : bell(t - 7, 4, 4));
    case 'progesteron':
      return 3 + 92 * (keep ? 1 : bell(t - 7, 4, 3.8));
  }
}

/** Dicke der Gebärmutterschleimhaut in Millimetern (gerundete Richtwerte) */
export function lining(d: number, len: number): number {
  const ov = ovulation(len);
  if (d <= 5) return 5 - (3 * (d - 1)) / 4;
  if (d <= ov) return 2 + 8 * ((d - 5) / (ov - 5)) ** 0.8;
  return 10 + 2 * Math.min(1, (d - ov) / 7);
}

export type Phase = 'blutung' | 'reifung' | 'eisprung' | 'gelbkoerper';
export function phase(d: number, len: number): Phase {
  const ov = ovulation(len);
  const k = Math.round(d);
  return k <= 5 ? 'blutung' : k < ov ? 'reifung' : k === ov ? 'eisprung' : 'gelbkoerper';
}

/* ---------- Vom Eisprung zur Einnistung ---------- */

export type Stage = 'ei' | 'zygote' | 'zwei' | 'vier' | 'acht' | 'morula' | 'blastozyste' | 'einnistung';
/** Stadium ab diesem Tag nach dem Eisprung, mit Zellzahl (Richtwerte) */
export const STAGES: readonly { id: Stage; from: number; cells: number }[] = [
  { id: 'ei', from: 0, cells: 1 },
  { id: 'zygote', from: 0.5, cells: 1 },
  { id: 'zwei', from: 1.5, cells: 2 },
  { id: 'vier', from: 2, cells: 4 },
  { id: 'acht', from: 3, cells: 8 },
  { id: 'morula', from: 3.5, cells: 16 },
  { id: 'blastozyste', from: 5, cells: 100 },
  { id: 'einnistung', from: 6.5, cells: 200 },
];
export const stageAt = (d: number) => [...STAGES].reverse().find((s) => d >= s.from)!;

/* ---------- Entwicklung im Mutterleib ---------- */

/**
 * Gerundete Richtwerte je Schwangerschaftswoche (gezählt ab der letzten Blutung):
 * Länge in cm, Masse in g. Bis Woche 16 Scheitel bis Steiß, ab Woche 20 Scheitel bis Ferse.
 */
export const GROWTH: readonly (readonly [number, number, number])[] = [
  [4, 0.1, 0], [6, 0.5, 0], [8, 1.6, 1], [12, 5, 15], [16, 12, 100], [20, 26, 300], [24, 30, 600], [28, 38, 1000], [32, 42, 1700], [36, 47, 2600], [40, 51, 3400],
];
function between(week: number, col: 1 | 2): number {
  const w = Math.max(4, Math.min(40, week));
  const i = Math.max(1, GROWTH.findIndex(([k]) => k >= w));
  const a = GROWTH[i - 1]!;
  const b = GROWTH[i]!;
  return a[col] + ((b[col] - a[col]) * (w - a[0])) / (b[0] - a[0]);
}
export const lengthAt = (week: number): number => between(week, 1);
export const massAt = (week: number): number => between(week, 2);

/* ---------- Plazenta ---------- */

export const SUBSTANCES = ['sauerstoff', 'zucker', 'antikoerper', 'kohlendioxid', 'harnstoff', 'alkohol', 'blutzellen'] as const;
export type Substance = (typeof SUBSTANCES)[number];
/** Richtung durch die Plazenta: zum Kind, zur Mutter oder gar nicht */
export const PASSAGE: Record<Substance, 'kind' | 'mutter' | 'nein'> = {
  sauerstoff: 'kind',
  zucker: 'kind',
  antikoerper: 'kind',
  kohlendioxid: 'mutter',
  harnstoff: 'mutter',
  alkohol: 'kind',
  blutzellen: 'nein',
};

/* ---------- Pubertät ---------- */

/** Altersspannen in Jahren (Richtwerte); `mid`: Alter, in dem es die Hälfte erreicht hat, wenn es belegt ist */
export interface Change {
  id: string;
  from: number;
  to: number;
  mid?: number;
}
export const CHANGES: Record<'m' | 'j', readonly Change[]> = {
  m: [
    { id: 'brust', from: 8, to: 13 },
    { id: 'haare', from: 8, to: 14, mid: 10.8 },
    { id: 'wachsen', from: 9.5, to: 14.5 },
    { id: 'blutung', from: 10, to: 16, mid: 12.8 },
  ],
  j: [
    { id: 'hoden', from: 9.5, to: 14 },
    { id: 'haare', from: 9, to: 15, mid: 10.9 },
    { id: 'wachsen', from: 10.5, to: 16 },
    { id: 'erguss', from: 11, to: 16 },
    { id: 'stimme', from: 12, to: 17, mid: 15.1 },
  ],
};
/** 0: bei den meisten noch nicht, 1: bei manchen schon, 2: bei fast allen */
export const stateAt = (c: Change, age: number): 0 | 1 | 2 => (age < c.from ? 0 : age < c.to ? 1 : 2);

/* ---------- Verhütung ---------- */

export const METHODS = ['ohne', 'tage', 'kondom', 'pille', 'spirale'] as const;
export type Method = (typeof METHODS)[number];
/**
 * Schwangerschaften bei 100 Paaren in einem Jahr: im Alltag und bei fehlerfreier Anwendung.
 * `under`: Wert bedeutet „weniger als“. Quelle: Steckbrief.
 */
export const RATES: Record<Method, { typical: number; perfect: number; underT?: boolean; underP?: boolean; infection: boolean }> = {
  ohne: { typical: 85, perfect: 85, infection: false },
  tage: { typical: 15, perfect: 5, infection: false },
  kondom: { typical: 13, perfect: 2, infection: true },
  pille: { typical: 7, perfect: 1, underP: true, infection: false },
  spirale: { typical: 1, perfect: 1, underT: true, underP: true, infection: false },
};
