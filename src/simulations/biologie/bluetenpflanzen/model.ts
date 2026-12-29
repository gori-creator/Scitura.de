/**
 * Von der Blüte zur Frucht: Bau der Kirschblüte, Bestäubung, Befruchtung, Frucht,
 * Keimung und Samenverbreitung. Werte aus dem Steckbrief; Zeitraffer und Mengen
 * sind ein Modell.
 */

export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));
/** Fortschritt von `x` zwischen `a` und `b` als 0 … 1 */
export const span = (x: number, a: number, b: number): number => clamp((x - a) / (b - a));

/* ---------- Bau der Kirschblüte ---------- */

export const FLOWER = { sepals: 5, petals: 5, stamens: 25, carpels: 1 } as const;
/** Teile, die man antippen kann */
export const PARTS = ['krone', 'kelch', 'beutel', 'faden', 'narbe', 'griffel', 'knoten', 'anlage', 'becher'] as const;
export type PartId = (typeof PARTS)[number];

/* ---------- Bestäubung ---------- */

export type PollinationKind = 'insekt' | 'wind';
/** Pollenkörner je Haselkätzchen (Richtwert) */
export const HAZEL_POLLEN = 2_000_000;
export const TRAITS = ['farbe', 'duft', 'nektar', 'pollen', 'narbe'] as const;

/* ---------- Befruchtung ---------- */

export type FertStep = 'bestaeubt' | 'keimt' | 'schlauch' | 'ankunft' | 'befruchtet';
export const FERT_STEPS: readonly FertStep[] = ['bestaeubt', 'keimt', 'schlauch', 'ankunft', 'befruchtet'];
/** Schritt bei Fortschritt z (0 … 1) */
export function fertStep(z: number): FertStep {
  if (z < 0.1) return 'bestaeubt';
  if (z < 0.22) return 'keimt';
  if (z < 0.72) return 'schlauch';
  if (z < 0.88) return 'ankunft';
  return 'befruchtet';
}
/** Anteil des Pollenschlauchwegs (0 = am Korn, 1 = in der Samenanlage) */
export const tubeAt = (z: number): number => span(z, 0.14, 0.76);
/** Chromosomensätze (n = einfach) nach der Verschmelzung */
export const PLOIDY = { sperm: 1, egg: 1, polar: 1, polarCount: 2 } as const;
export const zygotePloidy = (): number => PLOIDY.sperm + PLOIDY.egg;
export const endospermPloidy = (): number => PLOIDY.sperm + PLOIDY.polarCount * PLOIDY.polar;

/* ---------- Von der Blüte zur Frucht ---------- */

/** angezeigte Wochen von der Blüte bis zur reifen Kirsche (Richtwert 2 bis 3 Monate) */
export const WEEKS = 10;
export type FruitStage = 'bluete' | 'befruchtet' | 'abfallen' | 'wachsen' | 'faerben' | 'reif';
export const FRUIT_STAGES: readonly FruitStage[] = ['bluete', 'befruchtet', 'abfallen', 'wachsen', 'faerben', 'reif'];
export function fruitStage(z: number): FruitStage {
  if (z < 0.08) return 'bluete';
  if (z < 0.18) return 'befruchtet';
  if (z < 0.32) return 'abfallen';
  if (z < 0.68) return 'wachsen';
  if (z < 0.92) return 'faerben';
  return 'reif';
}
export const weekOf = (z: number): number => Math.round(clamp(z) * WEEKS);
/** Größe des Fruchtknotens (1) bis zur reifen Frucht (≈ 4,5) */
export const fruitSize = (z: number): number => 1 + 3.5 * span(z, 0.18, 0.92);
/** Anteil abgefallener Kronblätter */
export const petalFall = (z: number): number => span(z, 0.1, 0.34);
export type Layer = 'haut' | 'fleisch' | 'stein' | 'samen';
export const LAYERS: readonly Layer[] = ['haut', 'fleisch', 'stein', 'samen'];

/* ---------- Keimung im Versuch ---------- */

export type SeedKind = 'kresse' | 'bohne';
export interface Conditions {
  wasser: boolean;
  luft: boolean;
  warm: boolean;
  licht: boolean;
}
export const CONTROL: Conditions = { wasser: true, luft: true, warm: true, licht: true };
export const SEEDS = 10;
export const MAX_DAY = 14;
export const TEMP = { warm: 20, cold: 5 } as const;
/** Keimtag (Keimwurzel sichtbar) der zehn Samen in zeitlicher Reihenfolge; null = keimt nicht */
const SCHEDULE: Record<SeedKind, { warm: readonly (number | null)[]; cold: readonly (number | null)[] }> = {
  kresse: { warm: [1, 1, 2, 2, 2, 2, 3, 3, 4, null], cold: [5, 6, 7, 7, 8, 9, 10, 12, null, null] },
  // Gartenbohnen brauchen mehr Wärme: bei 5 °C im Modell keine Keimung
  bohne: { warm: [3, 3, 3, 4, 4, 4, 5, 5, 6, null], cold: [null, null, null, null, null, null, null, null, null, null] },
};
/** Reihenfolge auf der Schale, damit die Keimlinge verteilt liegen */
const ORDER = [3, 7, 0, 9, 5, 1, 8, 2, 6, 4];

/** Keimtag des Samens an Platz i (0 … 9); null = keimt nicht */
export function germDay(kind: SeedKind, c: Conditions, i: number): number | null {
  if (!c.wasser || !c.luft) return null;
  return SCHEDULE[kind][c.warm ? 'warm' : 'cold'][ORDER[i]!]!;
}
export function germinated(kind: SeedKind, c: Conditions, day: number): number {
  let n = 0;
  for (let i = 0; i < SEEDS; i++) {
    const d = germDay(kind, c, i);
    if (d !== null && d <= day) n++;
  }
  return n;
}
/** Keimrate = gekeimte : alle Samen */
export const germRate = (count: number, all: number): number => count / all;
/** Zahl der Bedingungen, die anders sind als in der Kontrolle */
export const changedConditions = (c: Conditions): number => (Object.keys(CONTROL) as (keyof Conditions)[]).filter((k) => c[k] !== CONTROL[k]).length;

/* ---------- Keimung der Bohne ---------- */

export type BeanStage = 'trocken' | 'quellen' | 'wurzel' | 'haken' | 'durch' | 'blaetter' | 'jung';
/** Stufe am Tag (0 … 14) */
export function beanStage(day: number): BeanStage {
  if (day < 1) return 'trocken';
  if (day < 3) return 'quellen';
  if (day < 5) return 'wurzel';
  if (day < 7) return 'haken';
  if (day < 10) return 'durch';
  if (day < 13) return 'blaetter';
  return 'jung';
}
/** Richtwerte aus dem Steckbrief, in Tagen */
export const BEAN_DAYS = { root: 3, breakthrough: 7, leaves: 10, leavesOpen: 12 } as const;

/** Maße des wachsenden Keimlings in Zeichnungseinheiten; alles stetig in `day` */
export function beanShape(day: number): { swell: number; root: number; side: number; hook: number; lift: number; open: number; coat: number; leaves: number; shrink: number } {
  return {
    swell: span(day, 0, 2),
    root: day < BEAN_DAYS.root ? 0 : 0.2 + 0.55 * span(day, BEAN_DAYS.root, BEAN_DAYS.breakthrough) + 0.25 * span(day, BEAN_DAYS.breakthrough, MAX_DAY),
    side: span(day, 5, 11),
    hook: span(day, 3.4, BEAN_DAYS.breakthrough),
    lift: span(day, BEAN_DAYS.breakthrough, BEAN_DAYS.leaves),
    open: span(day, 8, 10),
    coat: 1 - span(day, 7.6, 9),
    leaves: day < 9 ? 0 : 0.2 * span(day, 9, BEAN_DAYS.leaves) + 0.6 * span(day, BEAN_DAYS.leaves, BEAN_DAYS.leavesOpen) + 0.2 * span(day, BEAN_DAYS.leavesOpen, MAX_DAY),
    shrink: span(day, 10, MAX_DAY),
  };
}

/* ---------- Samen reisen ---------- */

export type TravelId = 'loewenzahn' | 'ahorn' | 'klette' | 'kirsche' | 'kokos' | 'spring';
export type TravelWay = 'wind' | 'tier' | 'wasser' | 'schleuder';
export const TRAVELS: Record<TravelId, TravelWay> = {
  loewenzahn: 'wind',
  ahorn: 'wind',
  klette: 'tier',
  kirsche: 'tier',
  kokos: 'wasser',
  spring: 'schleuder',
};
export const TRAVEL_IDS = Object.keys(TRAVELS) as TravelId[];
