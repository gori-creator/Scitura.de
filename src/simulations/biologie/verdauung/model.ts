/**
 * Verdauung: Stationen des Verdauungswegs, Zerlegen der Nährstoffe, Fetttropfen
 * (Galle und Lipase) und Oberfläche des Dünndarms. Alle Zeiten und pH-Werte sind
 * Richtwerte aus dem Steckbrief; das Modell ist vereinfacht.
 */

/* ---------- Weg der Nahrung ---------- */

export type StationId = 'mund' | 'speiseroehre' | 'magen' | 'zwoelf' | 'duenndarm' | 'dickdarm' | 'enddarm';
export interface Station {
  id: StationId;
  /** Verweildauer [von, bis] in Sekunden; fehlt, wo kein eigener Richtwert angegeben wird */
  time?: readonly [number, number];
  /** pH-Wert [von, bis] */
  ph?: readonly [number, number];
}
export const MIN = 60;
export const HOUR = 3600;
export const STATIONS: readonly Station[] = [
  { id: 'mund', time: [MIN, MIN], ph: [7, 7] },
  { id: 'speiseroehre', time: [10, 10] },
  { id: 'magen', time: [HOUR, 5 * HOUR], ph: [1, 2] },
  // erster Abschnitt des Dünndarms: hier münden die Gänge von Leber, Gallenblase und Bauchspeicheldrüse
  { id: 'zwoelf', ph: [8, 8] },
  { id: 'duenndarm', time: [3 * HOUR, 6 * HOUR], ph: [8, 8] },
  { id: 'dickdarm', time: [10 * HOUR, 40 * HOUR] },
  { id: 'enddarm' },
];

/* ---------- Nährstoffe zerlegen ---------- */

export type Nutrient = 'staerke' | 'eiweiss' | 'fett';
export type Place = 'mund' | 'magen' | 'darm' | 'wand';
export const NUTRIENTS: readonly Nutrient[] = ['staerke', 'eiweiss', 'fett'];
export const PLACES: readonly Place[] = ['mund', 'magen', 'darm', 'wand'];
export type EnzymeId = 'amylase' | 'maltase' | 'pepsin' | 'trypsin' | 'peptidasen' | 'lipase';
/** Zustände der Kette; „mittel“ und „kurz“ sind Eiweißstücke, „teile“ Glycerin und Fettsäuren */
export type Stage = 'staerke' | 'maltose' | 'glucose' | 'eiweiss' | 'mittel' | 'kurz' | 'amino' | 'fett' | 'teile';

/** Enzyme, die an einem Ort in der Simulation vorkommen */
export const AT_PLACE: Record<Place, readonly EnzymeId[]> = {
  mund: ['amylase'],
  magen: ['pepsin'],
  darm: ['amylase', 'trypsin', 'lipase'],
  wand: ['maltase', 'peptidasen'],
};
export const PH_PLACE: Record<Place, readonly [number, number]> = { mund: [7, 7], magen: [1, 2], darm: [8, 8], wand: [8, 8] };

export interface Digestion {
  from: Stage;
  to: Stage;
  /** spaltendes Enzym; null, wenn an diesem Ort nichts geschieht */
  enzyme: EnzymeId | null;
}
const D = (from: Stage, to: Stage, enzyme: EnzymeId | null): Digestion => ({ from, to, enzyme });
const TABLE: Record<Nutrient, Record<Place, Digestion>> = {
  staerke: { mund: D('staerke', 'maltose', 'amylase'), magen: D('staerke', 'staerke', null), darm: D('staerke', 'maltose', 'amylase'), wand: D('maltose', 'glucose', 'maltase') },
  eiweiss: { mund: D('eiweiss', 'eiweiss', null), magen: D('eiweiss', 'mittel', 'pepsin'), darm: D('mittel', 'kurz', 'trypsin'), wand: D('kurz', 'amino', 'peptidasen') },
  fett: { mund: D('fett', 'fett', null), magen: D('fett', 'fett', null), darm: D('fett', 'teile', 'lipase'), wand: D('teile', 'teile', null) },
};
export const digest = (n: Nutrient, p: Place): Digestion => TABLE[n][p];

/** Bausteine in einer Kette */
export const UNITS = 12;
/** durchtrennte Bindungen (0 … UNITS − 2) je Zustand einer Kette */
export function cuts(stage: Stage): number[] {
  const all = Array.from({ length: UNITS - 1 }, (_, i) => i);
  if (stage === 'maltose') return all.filter((i) => i % 2 === 1);
  if (stage === 'mittel') return [5];
  if (stage === 'kurz') return [2, 5, 8];
  if (stage === 'glucose' || stage === 'amino') return all;
  return [];
}
/** Stücklängen nach den Schnitten */
export function pieces(cut: readonly number[]): number[] {
  const out: number[] = [];
  let n = 0;
  for (let i = 0; i < UNITS; i++) {
    n++;
    if (cut.includes(i) || i === UNITS - 1) {
      out.push(n);
      n = 0;
    }
  }
  return out;
}

/* ---------- Galle und Lipase ---------- */

/** Zahl der gleich großen Tropfen, in die die Galle im Modell einen Tropfen zerteilt */
export const BILE_DROPS = 1000;
/** Gesamtoberfläche relativ zu einem Tropfen: ∛n */
export const surfaceFactor = (n: number): number => Math.cbrt(n);
/** Modellgeschwindigkeit je Zeiteinheit bei einem Tropfen */
export const FAT_RATE = 0.004;
/** Anteil des gespaltenen Fetts zur Zeit t (0 … 100, ohne Einheit) */
export function fatSplit(t: number, bile: boolean, lipase: boolean): number {
  if (!lipase) return 0;
  const f = surfaceFactor(bile ? BILE_DROPS : 1);
  return 1 - Math.exp(-FAT_RATE * f * Math.max(0, t));
}

/* ---------- Oberfläche des Dünndarms ---------- */

export const TUBE = { length: 3, diameter: 0.025 };
/** Vergrößerung je Stufe: glattes Rohr, Falten, Zotten, Mikrovilli */
export const FACTORS: readonly number[] = [1, 1.6, 6.5, 13];
export const tubeArea = (): number => Math.PI * TUBE.diameter * TUBE.length;
export const totalFactor = (stufe: number): number => FACTORS.slice(0, stufe + 1).reduce((a, b) => a * b, 1);
export const areaAt = (stufe: number): number => tubeArea() * totalFactor(stufe);
/** Badmintonfeld in m (Doppel) */
export const COURT = { length: 13.4, width: 6.1 };
export const courtArea = (): number => COURT.length * COURT.width;

/* ---------- Aufnahme in der Zotte ---------- */

export type Absorbed = 'zucker' | 'amino' | 'fett' | 'wasser';
export const ABSORBED: readonly Absorbed[] = ['zucker', 'amino', 'fett', 'wasser'];
export const routeOf = (a: Absorbed): 'blut' | 'lymphe' => (a === 'fett' ? 'lymphe' : 'blut');

/* ---------- Mahlzeit ---------- */

export type FoodId = 'brot' | 'ei' | 'butterbrot' | 'apfel' | 'bohnen';
export type Part = 'staerke' | 'eiweiss' | 'fett' | 'zucker' | 'wasser' | 'ballast';
export const FOODS: Record<FoodId, readonly Part[]> = {
  brot: ['staerke', 'eiweiss', 'wasser', 'ballast'],
  ei: ['eiweiss', 'fett', 'wasser'],
  butterbrot: ['staerke', 'eiweiss', 'fett', 'wasser', 'ballast'],
  apfel: ['zucker', 'wasser', 'ballast'],
  bohnen: ['staerke', 'eiweiss', 'wasser', 'ballast'],
};
export const FOOD_IDS = Object.keys(FOODS) as FoodId[];
export type Stop = 'mund' | 'magen' | 'duenndarm' | 'dickdarm';
export const STOPS: readonly Stop[] = ['mund', 'magen', 'duenndarm', 'dickdarm'];
/** Was an einem Ort mit einem Bestandteil geschieht: gespalten, aufgenommen, abgebaut (Bakterien) oder nichts */
export type Fate = 'spalten' | 'aufnehmen' | 'bakterien' | null;
export function fate(part: Part, stop: Stop): Fate {
  switch (part) {
    case 'staerke':
      return stop === 'mund' || stop === 'duenndarm' ? 'spalten' : null;
    case 'eiweiss':
      return stop === 'magen' || stop === 'duenndarm' ? 'spalten' : null;
    case 'fett':
      return stop === 'duenndarm' ? 'spalten' : null;
    case 'zucker':
      return stop === 'duenndarm' ? 'aufnehmen' : null;
    case 'wasser':
      return stop === 'duenndarm' || stop === 'dickdarm' ? 'aufnehmen' : null;
    case 'ballast':
      return stop === 'dickdarm' ? 'bakterien' : null;
  }
}
