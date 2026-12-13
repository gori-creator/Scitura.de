/**
 * Rechenmodell „Rotkohlsaft als Anzeiger“ (Klasse 5–7): Haushaltsstoffe mit
 * Richtwert der Zahl auf dem Teststreifen (pH), Farben von Rotkohlsaft und
 * Teststreifen, Einordnung sauer / neutral / alkalisch, Verdünnen, Essig in
 * Natronlösung, Herstellen des Safts, Ordnen und Detektiv. Alle Zahlen sind
 * Modellwerte (Prüfwerte im Steckbrief `docs/chemie/steckbriefe/rotkohl.md`).
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Einordnung                                                          */
/* ------------------------------------------------------------------ */

export type Kind = 'sauer' | 'neutral' | 'alkalisch';
export const KINDS: Kind[] = ['sauer', 'neutral', 'alkalisch'];

/** Grenzen der Einordnung (Zahl auf dem Teststreifen) */
export const NEUTRAL_LOW = 6.5;
export const NEUTRAL_HIGH = 7.5;

export function kindOf(pH: number): Kind {
  return pH < NEUTRAL_LOW ? 'sauer' : pH > NEUTRAL_HIGH ? 'alkalisch' : 'neutral';
}

export const KIND_NAME: Record<Kind, Localized> = {
  sauer: L('sauer', 'acidic'),
  neutral: L('neutral', 'neutral'),
  alkalisch: L('alkalisch', 'alkaline'),
};

export function isKind(x: unknown): x is Kind {
  return x === 'sauer' || x === 'neutral' || x === 'alkalisch';
}

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

/** Farbnamen wie in `sim-core/chem` (`IndicatorColor`) */
export type Hue = 'colorless' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink';

export const HUE_NAME: Record<Hue, Localized> = {
  colorless: L('farblos', 'colourless'),
  red: L('rot', 'red'),
  orange: L('orange', 'orange'),
  yellow: L('gelb', 'yellow'),
  green: L('grün', 'green'),
  blue: L('blau', 'blue'),
  violet: L('violett', 'violet'),
  pink: L('pink', 'pink'),
};

/** Farbstufen von Rotkohlsaft [Zahl, Farbe]; dazwischen gemischt */
export const CABBAGE_STOPS: readonly [number, Hue][] = [
  [2, 'red'],
  [4, 'pink'],
  [NEUTRAL_LOW, 'violet'],
  [NEUTRAL_HIGH, 'violet'],
  [8.5, 'blue'],
  [10.5, 'green'],
  [13, 'yellow'],
];

/** Farbstufen des Teststreifens (Universalindikator) */
export const STRIP_STOPS: readonly [number, Hue][] = [
  [1, 'red'],
  [3.5, 'orange'],
  [5.5, 'yellow'],
  [7, 'green'],
  [9.5, 'blue'],
  [12, 'violet'],
];

export interface HueMix {
  a: Hue;
  b: Hue;
  /** Anteil von b (0 … 1) */
  t: number;
}

/** Farbstufen links und rechts und Mischanteil für eine Zahl */
export function hueMix(stops: readonly [number, Hue][], pH: number): HueMix {
  if (pH <= stops[0]![0]) return { a: stops[0]![1], b: stops[0]![1], t: 0 };
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i]!;
    const [p0, c0] = stops[i - 1]!;
    if (pH <= p1) return { a: c0, b: c1, t: p1 === p0 ? 0 : (pH - p0) / (p1 - p0) };
  }
  const last = stops[stops.length - 1]![1];
  return { a: last, b: last, t: 0 };
}

/** Überwiegende Farbe */
export function mainHue(stops: readonly [number, Hue][], pH: number): Hue {
  const m = hueMix(stops, pH);
  return m.t < 0.5 ? m.a : m.b;
}

export const cabbageHue = (pH: number): Hue => mainHue(CABBAGE_STOPS, pH);
export const stripHue = (pH: number): Hue => mainHue(STRIP_STOPS, pH);

/** Farbskala für die Anzeige: Zahl 0 … 14 in Schritten */
export function scaleSteps(n = 15): number[] {
  return Array.from({ length: n }, (_, i) => (14 * i) / (n - 1));
}

/** Kräftigkeit der Farbe nach Anzahl Tropfen Rotkohlsaft (0 … 1) */
export const DROPS_FULL = 6;
export function dropStrength(drops: number): number {
  return Math.max(0, Math.min(1, drops / DROPS_FULL));
}

/* ------------------------------------------------------------------ */
/* Haushaltsstoffe                                                     */
/* ------------------------------------------------------------------ */

export type SampleId = 'zitrone' | 'essig' | 'sprudel' | 'leitung' | 'dest' | 'salz' | 'natron' | 'seife' | 'reiniger' | 'kalk';

export interface Sample {
  id: SampleId;
  name: Localized;
  short: Localized;
  /** Richtwert der Zahl auf dem Teststreifen (pH); echte Proben schwanken */
  pH: number;
  /** Änderung der Zahl je Verdünnung 1 : 10 (zur Mitte hin) */
  slope: number;
  /** Bild in `images` (Runde 18) oder null */
  image: string | null;
  /** eigene Farbe der Flüssigkeit ohne Rotkohlsaft */
  tint: Hue;
  /** Deckkraft der eigenen Farbe (0 = klar) */
  tintAlpha: number;
  /** trüb (z. B. Seifenlösung) */
  cloudy: boolean;
  /** nur die Lehrkraft (ätzend) */
  teacher: boolean;
  /** Gefahr in einfachen Worten oder null */
  hazard: Localized | null;
  /** Woher kennt man den Stoff? */
  where: Localized;
  /** Erklärung nach dem Prüfen */
  explain: Localized;
}

export const SAMPLES: readonly SampleId[] = ['zitrone', 'essig', 'sprudel', 'dest', 'salz', 'leitung', 'natron', 'seife', 'reiniger', 'kalk'];

export const SAMPLE: Record<SampleId, Sample> = {
  zitrone: {
    id: 'zitrone',
    name: L('Zitronensaft', 'Lemon juice'),
    short: L('Zitrone', 'Lemon'),
    pH: 2.4,
    slope: 0.5,
    image: 'zitronensaft',
    tint: 'yellow',
    tintAlpha: 0.25,
    cloudy: true,
    teacher: false,
    hazard: null,
    where: L('Küche: Zitronen, Salatsoße', 'Kitchen: lemons, salad dressing'),
    explain: L(
      'Zitronensaft enthält Zitronensäure. Rotkohlsaft wird darin rot: Der Saft ist sauer. Deshalb schmeckt eine Zitrone sauer – probiert wird im Labor aber nie.',
      'Lemon juice contains citric acid. Red cabbage juice turns red in it: the juice is acidic. That is why a lemon tastes sour – but in the lab you never taste anything.',
    ),
  },
  essig: {
    id: 'essig',
    name: L('Essig', 'Vinegar'),
    short: L('Essig', 'Vinegar'),
    pH: 2.8,
    slope: 0.5,
    image: 'essig',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: null,
    where: L('Küche: Salat, Gurken im Glas', 'Kitchen: salad, pickles'),
    explain: L(
      'Essig enthält Essigsäure. Rotkohlsaft wird rot bis pink: Essig ist sauer. Mit Essig entkalkt man auch den Wasserkocher.',
      'Vinegar contains acetic acid. Red cabbage juice turns red to pink: vinegar is acidic. Vinegar is also used to descale a kettle.',
    ),
  },
  sprudel: {
    id: 'sprudel',
    name: L('Sprudelwasser', 'Sparkling water'),
    short: L('Sprudel', 'Sparkling'),
    pH: 5,
    slope: 0.5,
    image: 'sprudelwasser',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: null,
    where: L('Getränk mit Kohlensäure', 'Drink with fizz'),
    explain: L(
      'Im Sprudelwasser ist Kohlenstoffdioxid gelöst. Dabei entsteht ein wenig Kohlensäure. Rotkohlsaft wird pink: Sprudelwasser ist schwach sauer.',
      'Carbon dioxide is dissolved in sparkling water. A little carbonic acid forms. Red cabbage juice turns pink: sparkling water is slightly acidic.',
    ),
  },
  leitung: {
    id: 'leitung',
    name: L('Leitungswasser', 'Tap water'),
    short: L('Leitung', 'Tap'),
    pH: 7.4,
    slope: 0,
    image: 'wasser',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: null,
    where: L('aus dem Wasserhahn', 'from the tap'),
    explain: L(
      'Rotkohlsaft bleibt violett: Leitungswasser ist neutral. Je nach Ort kann es ganz leicht alkalisch sein, dann wird der Saft etwas bläulich.',
      'Red cabbage juice stays violet: tap water is neutral. Depending on where you live it can be very slightly alkaline; then the juice turns a little bluish.',
    ),
  },
  dest: {
    id: 'dest',
    name: L('Destilliertes Wasser', 'Distilled water'),
    short: L('Dest. Wasser', 'Distilled'),
    pH: 7,
    slope: 0,
    image: 'laborflasche',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: null,
    where: L('Labor, Bügeleisen', 'Lab, steam iron'),
    explain: L(
      'Destilliertes Wasser ist sehr reines Wasser. Rotkohlsaft bleibt violett: neutral.',
      'Distilled water is very pure water. Red cabbage juice stays violet: neutral.',
    ),
  },
  salz: {
    id: 'salz',
    name: L('Salzwasser', 'Salt water'),
    short: L('Salzwasser', 'Salt water'),
    pH: 7,
    slope: 0,
    image: 'laborflasche',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: null,
    where: L('Kochsalz in Wasser', 'Table salt in water'),
    explain: L(
      'Kochsalz ist weder sauer noch alkalisch. Rotkohlsaft bleibt violett: Salzwasser ist neutral, obwohl es salzig schmeckt.',
      'Table salt is neither acidic nor alkaline. Red cabbage juice stays violet: salt water is neutral, even though it tastes salty.',
    ),
  },
  natron: {
    id: 'natron',
    name: L('Natronlösung', 'Baking soda solution'),
    short: L('Natron', 'Baking soda'),
    pH: 8.3,
    slope: 0,
    image: 'natron',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: true,
    teacher: false,
    hazard: null,
    where: L('Natron (Backpulver-Bestandteil) in Wasser', 'Baking soda in water'),
    explain: L(
      'Natron ist in Backpulver und Brausetabletten. Rotkohlsaft wird blau: Natronlösung ist schwach alkalisch.',
      'Baking soda is in baking powder and fizzy tablets. Red cabbage juice turns blue: baking soda solution is slightly alkaline.',
    ),
  },
  seife: {
    id: 'seife',
    name: L('Seifenlösung', 'Soap solution'),
    short: L('Seife', 'Soap'),
    pH: 10,
    slope: 0.5,
    image: 'fluessigseife',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: true,
    teacher: false,
    hazard: L('Nicht in die Augen bringen.', 'Keep away from the eyes.'),
    where: L('Kernseife in Wasser gelöst', 'Bar soap dissolved in water'),
    explain: L(
      'Rotkohlsaft wird blaugrün: Seifenlösung ist alkalisch. Seife brennt deshalb in den Augen. (Viele Flüssigseifen sind dagegen fast neutral.)',
      'Red cabbage juice turns blue-green: soap solution is alkaline. That is why soap stings in the eyes. (Many liquid soaps, however, are almost neutral.)',
    ),
  },
  reiniger: {
    id: 'reiniger',
    name: L('Reiniger mit Salmiak', 'Ammonia cleaner'),
    short: L('Reiniger', 'Cleaner'),
    pH: 11.5,
    slope: 0.5,
    image: 'salmiakreiniger',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: false,
    hazard: L('Reizt Augen und Haut. Nie mit anderen Reinigern mischen.', 'Irritates eyes and skin. Never mix with other cleaners.'),
    where: L('Putzmittel für Fenster und Böden', 'Cleaner for windows and floors'),
    explain: L(
      'Der Reiniger enthält Ammoniak. Rotkohlsaft wird grün: Der Reiniger ist deutlich alkalisch. Er löst Fett und Schmutz, reizt aber auch Augen und Haut.',
      'The cleaner contains ammonia. Red cabbage juice turns green: the cleaner is clearly alkaline. It dissolves grease and dirt, but it also irritates eyes and skin.',
    ),
  },
  kalk: {
    id: 'kalk',
    name: L('Kalkwasser', 'Limewater'),
    short: L('Kalkwasser', 'Limewater'),
    pH: 12.4,
    slope: 1,
    image: 'laborflasche',
    tint: 'colorless',
    tintAlpha: 0,
    cloudy: false,
    teacher: true,
    hazard: L('Ätzend! Nur die Lehrkraft, mit Schutzbrille.', 'Corrosive! Teacher only, with safety goggles.'),
    where: L('Labor (Nachweis von Kohlenstoffdioxid)', 'Lab (test for carbon dioxide)'),
    explain: L(
      'Kalkwasser ist stark alkalisch. Rotkohlsaft wird gelbgrün bis gelb. Kalkwasser ist ätzend: Nur die Lehrkraft benutzt es.',
      'Limewater is strongly alkaline. Red cabbage juice turns yellow-green to yellow. Limewater is corrosive: only the teacher uses it.',
    ),
  },
};

export function isSample(x: unknown): x is SampleId {
  return typeof x === 'string' && (SAMPLES as readonly string[]).includes(x);
}

export const sampleKind = (id: SampleId): Kind => kindOf(SAMPLE[id].pH);

/* ------------------------------------------------------------------ */
/* Verdünnen                                                           */
/* ------------------------------------------------------------------ */

/** Verdünnungsstufen: 0 = unverdünnt, 1 = 1 : 10, 2 = 1 : 100 */
export const DILUTIONS = [0, 1, 2] as const;
export type Dilution = (typeof DILUTIONS)[number];

export const DILUTION_NAME: Record<Dilution, Localized> = {
  0: L('unverdünnt', 'undiluted'),
  1: L('1 : 10 verdünnt', 'diluted 1 : 10'),
  2: L('1 : 100 verdünnt', 'diluted 1 : 100'),
};

/** Wasser (mL), um `v` mL Probe auf das Zehnfache zu bringen */
export function waterFor(v: number, steps = 1): number {
  return v * (10 ** steps - 1);
}

/**
 * Zahl nach dem Verdünnen. Schwache Säuren und Basen rücken um `slope` je
 * 1 : 10 zur Mitte, aber nie über die Grenze der Einordnung hinaus: sauer
 * bleibt sauer, alkalisch bleibt alkalisch.
 */
export function dilutedPH(id: SampleId, steps: number): number {
  const s = SAMPLE[id];
  const n = Math.max(0, steps);
  if (s.pH < NEUTRAL_LOW) return Math.min(NEUTRAL_LOW - 0.1, s.pH + s.slope * n);
  if (s.pH > NEUTRAL_HIGH) return Math.max(NEUTRAL_HIGH + 0.1, s.pH - s.slope * n);
  return s.pH;
}

/** Zahl auf dem Teststreifen (ganzzahlig gerundet, wie man sie abliest) */
export function stripNumber(pH: number): number {
  return Math.max(0, Math.min(14, Math.round(pH)));
}

/* ------------------------------------------------------------------ */
/* Essig in Natronlösung                                               */
/* ------------------------------------------------------------------ */

/** Natron in der Lösung (g) und Wasser (mL) */
export const NATRON_G = 2;
export const NATRON_WATER_ML = 100;
/** Molare Masse Natron (g/mol), Essigsäure (g/mol) */
export const M_NATRON = 84;
export const M_ACETIC = 60.05;
/** Essig mit 5 g Essigsäure je 100 mL: mmol Essigsäure je mL */
export const ACID_MMOL_PER_ML = (0.05 * 1000) / M_ACETIC;
/** Natron, das 1 mL Essig verbraucht (g) */
export const NATRON_PER_ML = (ACID_MMOL_PER_ML * M_NATRON) / 1000;
/** gelöstes Kohlenstoffdioxid höchstens (mmol/L, gesättigt beim Sprudeln) */
export const CO2_SAT = 33;
/** pKs von Kohlensäure und Essigsäure */
export const PKA_CO2 = 6.35;
export const PKA_ACETIC = 4.76;
/** Zahl, wenn genau so viel Essig wie Natron da ist (Essigsäure-Salz + gesättigtes CO₂) */
export const PH_EQUIV = 5.9;
/** größte Menge Essig auf dem Regler (mL) */
export const VINEGAR_MAX = 60;

/** mmol Natron für `g` Gramm */
export const natronMmol = (g = NATRON_G): number => (g * 1000) / M_NATRON;

/** mL Essig, bis das Natron aufgebraucht ist (Sprudeln hört auf) */
export function vinegarToUseUp(g = NATRON_G): number {
  return g / NATRON_PER_ML;
}

/** Verhältnis Essigsäure : Natron */
export function acidRatio(ml: number, g = NATRON_G): number {
  return (Math.max(0, ml) * ACID_MMOL_PER_ML) / natronMmol(g);
}

/**
 * Zahl (pH) der Natronlösung nach `ml` Essig. Vor dem Umschlag: Natron und
 * entstandenes Kohlenstoffdioxid (höchstens gesättigt) – Puffer der
 * Kohlensäure. Danach: Essigsäure-Salz und übrige Essigsäure. Dazwischen
 * höchstens bzw. mindestens die Zahl am Umschlag.
 */
export function mixPH(ml: number, g = NATRON_G): number {
  const r = acidRatio(ml, g);
  if (r <= 0) return 8.3;
  const vol = (NATRON_WATER_ML + Math.max(0, ml)) / 1000;
  const base = natronMmol(g);
  if (r < 1) {
    const hco3 = (base * (1 - r)) / vol;
    const co2 = Math.min(CO2_SAT, (base * r) / vol);
    return Math.max(PH_EQUIV, Math.min(8.3, PKA_CO2 + Math.log10(hco3 / co2)));
  }
  if (r === 1) return PH_EQUIV;
  return Math.max(2.8, Math.min(PH_EQUIV, PKA_ACETIC + Math.log10(1 / (r - 1))));
}

/** Sprudelt es noch? (Natron noch nicht aufgebraucht und schon Essig dazu) */
export function fizzing(ml: number, g = NATRON_G): boolean {
  const r = acidRatio(ml, g);
  return r > 0 && r < 1;
}

/** Gas (mL) aus `ml` Essig, höchstens bis das Natron aufgebraucht ist (24 L/mol) */
export function gasMl(ml: number, g = NATRON_G): number {
  const mmol = Math.min(Math.max(0, ml) * ACID_MMOL_PER_ML, natronMmol(g));
  return mmol * 24;
}

/** Erste Menge Essig (mL, auf 0,5 mL), ab der die Lösung eine Einordnung erreicht */
export function firstMlFor(kind: Kind, g = NATRON_G): number | null {
  for (let ml = 0; ml <= VINEGAR_MAX + 1e-9; ml += 0.5) if (kindOf(mixPH(ml, g)) === kind) return ml;
  return null;
}

export type MixGuess = 'blau' | 'pink' | 'gruen';
export const MIX_RIGHT: MixGuess = 'pink';

/* ------------------------------------------------------------------ */
/* Rotkohlsaft herstellen                                              */
/* ------------------------------------------------------------------ */

export const SAFT_STEPS = 5;
export interface SaftStep {
  title: Localized;
  text: Localized;
  /** einfache Sicherheit zu diesem Schritt oder null */
  safety: Localized | null;
}

export const SAFT: readonly SaftStep[] = [
  {
    title: L('Rotkohl bereitlegen', 'Get a red cabbage'),
    text: L('Ein Viertel Rotkohl (etwa 100 g) und ein Becherglas bereitstellen.', 'Get a quarter of a red cabbage (about 100 g) and a beaker.'),
    safety: null,
  },
  {
    title: L('Klein schneiden', 'Chop it'),
    text: L('Die Blätter in kleine Stücke schneiden. Je kleiner, desto schneller kommt der Farbstoff heraus.', 'Cut the leaves into small pieces. The smaller they are, the faster the dye comes out.'),
    safety: L('Messer vorsichtig benutzen, auf einem Brett schneiden.', 'Use the knife carefully and cut on a board.'),
  },
  {
    title: L('Heißes Wasser darüber', 'Pour hot water over it'),
    text: L('Etwa 200 mL heißes Wasser über die Stücke gießen.', 'Pour about 200 mL of hot water over the pieces.'),
    safety: L('Heißes Wasser gießt die Lehrkraft. Nicht anfassen, Verbrühungsgefahr.', 'The teacher pours the hot water. Do not touch – risk of scalding.'),
  },
  {
    title: L('Ziehen lassen', 'Let it steep'),
    text: L('Etwa 10 Minuten warten. Der Farbstoff geht aus den Blättern ins Wasser.', 'Wait about 10 minutes. The dye moves from the leaves into the water.'),
    safety: null,
  },
  {
    title: L('Abgießen', 'Pour off'),
    text: L('Durch ein Sieb oder einen Filter abgießen. Fertig ist der Rotkohlsaft – unser Anzeiger.', 'Pour through a sieve or a filter. The red cabbage juice is ready – our indicator.'),
    safety: L('Abkühlen lassen. Rotkohlsaft färbt Kleidung.', 'Let it cool down. Red cabbage juice stains clothes.'),
  },
];

/** Farbe des Wassers beim Ziehen: Anteil des Farbstoffs 0 … 1 (Schritt, Zeit 0 … 1) */
export function extractAt(step: number, t: number): number {
  if (step < 3) return 0;
  if (step === 3) return Math.max(0, Math.min(1, t));
  return 1;
}

export type SaftGuess = 'rot' | 'violett' | 'blau' | 'gruen';
/** Rotkohlsaft in Leitungswasser ist violett */
export const SAFT_RIGHT: SaftGuess = 'violett';

/* ------------------------------------------------------------------ */
/* Ordnen                                                              */
/* ------------------------------------------------------------------ */

/** Sechs Gläser mit deutlich verschiedenen Farben */
export const ROW: readonly SampleId[] = ['zitrone', 'sprudel', 'leitung', 'natron', 'seife', 'kalk'];
/** Ausgangsreihenfolge (gemischt) als Ziffern 0 … 5 */
export const ROW_START = '304152';

/** Reihenfolge aus Text: gültige Vertauschung von 0 … 5, sonst Ausgang */
export function parseRow(s: unknown): number[] {
  const t = String(s ?? '');
  const a = t.split('').map((c) => Number(c));
  const ok = a.length === ROW.length && a.every((x) => Number.isInteger(x) && x >= 0 && x < ROW.length) && new Set(a).size === ROW.length;
  return ok ? a : ROW_START.split('').map(Number);
}

export const rowText = (a: number[]): string => a.join('');

/** Zwei Plätze tauschen */
export function swapRow(a: number[], i: number, j: number): number[] {
  const b = a.slice();
  const x = b[i]!;
  b[i] = b[j]!;
  b[j] = x;
  return b;
}

/** Plätze, an denen das richtige Glas steht (aufsteigende Zahl) */
export function rowCorrect(a: number[]): boolean[] {
  const sorted = a.slice().sort((x, y) => SAMPLE[ROW[x]!].pH - SAMPLE[ROW[y]!].pH);
  return a.map((x, i) => x === sorted[i]);
}

export const rowSolved = (a: number[]): boolean => rowCorrect(a).every(Boolean);

/* ------------------------------------------------------------------ */
/* Detektiv                                                            */
/* ------------------------------------------------------------------ */

const DET_SAUER: SampleId[] = ['essig', 'sprudel'];
const DET_NEUTRAL: SampleId[] = ['dest', 'salz', 'leitung'];
const DET_ALK: SampleId[] = ['natron', 'reiniger', 'seife'];
export const BOTTLES = ['A', 'B', 'C'] as const;

/** Drei unbekannte Flüssigkeiten zum Fall `n`: je eine saure, neutrale, alkalische */
export function detCase(n: number): SampleId[] {
  const r = rng(n * 7 + 3);
  const pick = (a: SampleId[]) => a[Math.floor(r() * a.length)]!;
  const set = [pick(DET_SAUER), pick(DET_NEUTRAL), pick(DET_ALK)];
  // mischen (Fisher-Yates)
  for (let i = set.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const x = set[i]!;
    set[i] = set[j]!;
    set[j] = x;
  }
  return set;
}

/** Antworten „s/n/a/o“ je Flasche aus Text */
const KIND_CODE: Record<string, Kind> = { s: 'sauer', n: 'neutral', a: 'alkalisch' };
export const kindCode = (k: Kind): string => k.charAt(0);
export function parseDet(s: unknown): (Kind | null)[] {
  const t = String(s ?? '').padEnd(3, 'o').slice(0, 3);
  return t.split('').map((c) => KIND_CODE[c] ?? null);
}
export function detText(a: (Kind | null)[]): string {
  return a.map((k) => (k ? kindCode(k) : 'o')).join('');
}
/** getestete Flaschen aus Text „010“ */
export function parseTested(s: unknown): boolean[] {
  const t = String(s ?? '').padEnd(3, '0').slice(0, 3);
  return t.split('').map((c) => c === '1');
}
export const testedText = (a: boolean[]): string => a.map((x) => (x ? '1' : '0')).join('');

export function detScore(n: number, answers: (Kind | null)[]): { given: number; right: number } {
  const c = detCase(n);
  let given = 0;
  let right = 0;
  answers.forEach((k, i) => {
    if (!k) return;
    given++;
    if (k === sampleKind(c[i]!)) right++;
  });
  return { given, right };
}

/* ------------------------------------------------------------------ */
/* Zeit                                                                */
/* ------------------------------------------------------------------ */

/** Dauer des Zutropfens im Prüfen und Verdünnen (Modellsekunden) */
export const RUN_T = 6;

/** Tropfen Rotkohlsaft bis zur Zeit t (0 … DROPS_FULL) */
export function dropsAt(t: number): number {
  return Math.max(0, Math.min(DROPS_FULL, Math.floor((t / RUN_T) * (DROPS_FULL + 0.999))));
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Pseudozufall 0 … 1 aus einer Zahl */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function ease(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function clamp(x: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, x));
}
