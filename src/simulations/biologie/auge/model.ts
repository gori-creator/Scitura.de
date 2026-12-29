/**
 * Rechenmodell „Auge und Sehen“: Brechkraft, Akkommodation, Pupille, blinder
 * Fleck, Fehlsichtigkeit und die Lage der Sehzellen. Alle Zahlen sind Richtwerte.
 */

export const PART_IDS = [
  'hornhaut',
  'kammer',
  'iris',
  'pupille',
  'linse',
  'zonula',
  'muskel',
  'glaskoerper',
  'netzhaut',
  'gelb',
  'blind',
  'nerv',
  'aderhaut',
  'lederhaut',
] as const;
export type PartId = (typeof PART_IDS)[number];

/** Brechkraft beim Blick in die Ferne in dpt (Richtwerte, nicht einfach addierbar) */
export const CORNEA_DPT = 43;
export const LENS_DPT = 19;
export const TOTAL_DPT = 60;

/** Abstände des Gegenstands in cm */
export const D_MIN = 5;
export const D_MAX = 600;

/** Größte zusätzliche Brechkraft nach Alter (Modell), dazwischen linear */
export const ACC_BY_AGE: readonly (readonly [number, number])[] = [
  [10, 12],
  [20, 10],
  [40, 5],
  [60, 1],
];

export function maxAccommodation(age: number): number {
  const t = ACC_BY_AGE;
  if (age <= t[0]![0]) return t[0]![1];
  for (let i = 1; i < t.length; i++) {
    const [a0, d0] = t[i - 1]!;
    const [a1, d1] = t[i]!;
    if (age <= a1) return d0 + ((d1 - d0) * (age - a0)) / (a1 - a0);
  }
  return t[t.length - 1]![1];
}

/** nötige zusätzliche Brechkraft 1/a für den Abstand a in cm */
export const neededPower = (cm: number): number => 100 / cm;

/** Nahpunkt in cm */
export const nearPoint = (age: number): number => 100 / maxAccommodation(age);

export interface Focus {
  /** nötige zusätzliche Brechkraft in dpt */
  need: number;
  /** tatsächlich eingestellt */
  applied: number;
  /** größte mögliche */
  max: number;
  /** fehlende Brechkraft; > 0: Bild hinter der Netzhaut */
  lack: number;
  sharp: boolean;
}

export function focus(cm: number, age: number): Focus {
  const need = neededPower(cm);
  const max = maxAccommodation(age);
  const applied = Math.min(need, max);
  const lack = need - applied;
  return { need, applied, max, lack, sharp: lack < 0.05 };
}

/** Anteil der Naheinstellung für das Bild: 0 = fern, 1 = 12 dpt */
export const accShape = (applied: number): number => Math.max(0, Math.min(1, applied / 12));

/**
 * Anspannung des Ringmuskels 0 … 1: Er folgt der nötigen Brechkraft. Reicht die
 * Linse nicht (zu nah), ist er ganz angespannt, auch wenn die Linse nicht folgt.
 */
export const muscleShare = (f: Focus): number => (f.sharp ? accShape(f.applied) : 1);

/** Pupillendurchmesser in mm: 8 mm im Dunkeln, 2 mm im Hellen (Modell, linear) */
export const PUPIL_MIN = 2;
export const PUPIL_MAX = 8;
export const pupilDiameter = (bright: number): number => PUPIL_MAX - ((PUPIL_MAX - PUPIL_MIN) * Math.max(0, Math.min(100, bright))) / 100;

/** Fläche im Vergleich zu einer Pupille mit 2 mm */
export const areaFactor = (mm: number, ref: number = PUPIL_MIN): number => (mm / ref) ** 2;

/* ---------- Netzhaut ---------- */

/** Winkel des blinden Flecks zur Schläfenseite im Gesichtsfeld in Grad */
export const BLIND_DEG = 15;
/** halbe Breite des blinden Flecks in Grad (Richtwert) */
export const BLIND_HALF = 2.8;

/** Abstand zum Auge in cm, bei dem der Punkt im blinden Fleck liegt */
export const blindDistance = (marks: number): number => marks / Math.tan((BLIND_DEG * Math.PI) / 180);

/** Winkel in Grad, unter dem der Punkt neben dem Kreuz erscheint */
export const markAngle = (marks: number, eye: number): number => (Math.atan(marks / eye) * 180) / Math.PI;

/** Liegt der Punkt im blinden Fleck? */
export const vanishes = (marks: number, eye: number): boolean => Math.abs(markAngle(marks, eye) - BLIND_DEG) <= BLIND_HALF;

/**
 * Verlauf der Sehzellen von der Mitte (0°) zum Rand, nur qualitativ (0 … 1,
 * jede Kurve auf ihren eigenen Höchstwert bezogen).
 */
export const coneDensity = (deg: number): number => 0.05 + 0.95 * Math.exp(-Math.abs(deg) / 3.2);
export function rodDensity(deg: number): number {
  const x = Math.abs(deg);
  if (x < 1) return 0;
  const rise = 1 - Math.exp(-(x - 1) / 6.5);
  const fall = x <= 20 ? 1 : 1 - (0.45 * (x - 20)) / 40;
  return Math.min(1, rise / (1 - Math.exp(-19 / 6.5))) * fall;
}

/** Anteil der Zapfen im gezeichneten Ausschnitt (Modell) */
export function coneShare(deg: number): number {
  const x = Math.abs(deg);
  if (x < 1) return 1;
  return Math.max(0.06, Math.exp(-(x - 1) / 7));
}

/** Zapfen (Maxima in nm) und Stäbchen */
export const CONE_PEAKS = [420, 535, 565] as const;
export const ROD_PEAK = 498;

/** Wer arbeitet bei welcher Helligkeit (0 … 100, grobe Modellgrenzen) */
export type LightState = 'tag' | 'daemmerung' | 'nacht';
export const lightState = (bright: number): LightState => (bright >= 55 ? 'tag' : bright >= 20 ? 'daemmerung' : 'nacht');
/** Anteil, den Farbe im Eindruck der Szene noch hat (0 … 1) */
export const colorShare = (bright: number): number => Math.max(0, Math.min(1, (bright - 10) / 45));

/* ---------- Fehlsichtigkeit ---------- */

export const SIGHT_TYPES = ['normal', 'kurz2', 'kurz4', 'weit2', 'weit4'] as const;
export type SightType = (typeof SIGHT_TYPES)[number];

/** Fehler des Auges in dpt: > 0 kurzsichtig (Augapfel zu lang), < 0 weitsichtig */
export const sightError = (t: SightType): number => ({ normal: 0, kurz2: 2, kurz4: 4, weit2: -2, weit4: -4 })[t];

/** passende Brillenlinse in dpt (Ferne) */
export const correctionFor = (t: SightType): number => -sightError(t) || 0;

/** bleibender Fehler mit Brille: > 0 Bild vor der Netzhaut, < 0 dahinter */
export const residual = (t: SightType, lens: number): number => sightError(t) + lens;

export type ImagePlace = 'auf' | 'vor' | 'hinter';
export const imagePlace = (res: number): ImagePlace => (Math.abs(res) < 0.05 ? 'auf' : res > 0 ? 'vor' : 'hinter');

/** Fernpunkt (cm) eines kurzsichtigen Auges → Brillenstärke in dpt */
export const lensForFarPoint = (cm: number): number => -100 / cm;
