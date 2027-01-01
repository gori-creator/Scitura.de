/** Modell „Wirbeltierklassen“: Zuordnung, Körpertemperatur, Energiebedarf, Entwicklung des Grasfrosches. */

/** f Fische, a Amphibien, r Reptilien, v Vögel, s Säugetiere */
export const CLASSES = ['f', 'a', 'r', 'v', 's'] as const;
export type Cls = (typeof CLASSES)[number];

export const ANIMALS = ['forelle', 'grasfrosch', 'zauneidechse', 'amsel', 'hund', 'fledermaus', 'hai', 'pinguin', 'delfin', 'strauss', 'igel', 'schnabeltier'] as const;
export type Animal = (typeof ANIMALS)[number];
/** nur in den Übungsaufgaben */
export const EXTRA = ['feuersalamander', 'ringelnatter'] as const;
export type AnyAnimal = Animal | (typeof EXTRA)[number];
export const CLASS_OF: Record<AnyAnimal, Cls> = { feuersalamander: 'a', ringelnatter: 'r', forelle: 'f', hai: 'f', grasfrosch: 'a', zauneidechse: 'r', amsel: 'v', pinguin: 'v', strauss: 'v', hund: 's', fledermaus: 's', delfin: 's', igel: 's', schnabeltier: 's' };

const isClass = (s: string | undefined): s is Cls => !!s && (CLASSES as readonly string[]).includes(s);
export const answer = (zu: string, i: number): Cls | null => (isClass(zu[i]) ? zu[i] : null);
export const withAnswer = (zu: string, i: number, c: Cls): string => ANIMALS.map((_, j) => (j === i ? c : (answer(zu, j) ?? '-'))).join('');
/** nächstes Tier ohne richtige Klasse, sonst dasselbe */
export function nextOpen(zu: string, i: number): number {
  for (let k = 1; k <= ANIMALS.length; k++) {
    const j = (i + k) % ANIMALS.length;
    if (answer(zu, j) !== CLASS_OF[ANIMALS[j]!]) return j;
  }
  return i;
}
/** nächstes Tier ohne Antwort (verrät im verdeckten Modus nichts) */
export function nextEmpty(zu: string, i: number): number {
  for (let k = 1; k <= ANIMALS.length; k++) if (!answer(zu, (i + k) % ANIMALS.length)) return (i + k) % ANIMALS.length;
  return (i + 1) % ANIMALS.length;
}

/* ---------- Körpertemperatur ---------- */
export const T_MAX = 35;
export const warm = (c: Cls): boolean => c === 'v' || c === 's';
/** Körpertemperatur in °C bei ruhendem Tier im Schatten (Modell) */
export const bodyTemp = (c: Cls, t: number): number => (c === 'v' ? 41 : c === 's' ? 38 : t);
/** Energiebedarf von 0 bis 1 (Modell, gleich schwere Tiere): Heizen kostet viel, sonst steigt der Stoffwechsel mit der Wärme */
export const energy = (c: Cls, t: number): number => (warm(c) ? 0.3 + 0.7 * Math.max(0, (28 - t) / 28) : 0.02 * 2 ** (t / 10));

/* ---------- Haut ---------- */
/** Wasserverlust über die Haut in trockener Luft, von 0 bis 1 (Modell, nur die Reihenfolge zählt) */
export const DRYING: Record<Cls, number> = { f: 0.75, a: 0.95, r: 0.08, v: 0.18, s: 0.25 };

/* ---------- Nachwuchs ---------- */
/** gerundete Beispiele: Eier (beim Igel Jungtiere) je Gelege oder Wurf */
export const BROOD: Record<Cls, { animal: Animal; n: number }> = {
  f: { animal: 'forelle', n: 1500 },
  a: { animal: 'grasfrosch', n: 2000 },
  r: { animal: 'zauneidechse', n: 8 },
  v: { animal: 'amsel', n: 4 },
  s: { animal: 'igel', n: 5 },
};

/* ---------- Frosch ---------- */
export const WEEKS = 12;
const ramp = (x: number, a: number, b: number): number => Math.max(0, Math.min(1, (x - a) / (b - a)));
export const PARTS = ['aussen', 'innen', 'hinten', 'vorn', 'lunge', 'schwanz'] as const;
export type Part = (typeof PARTS)[number];
/** Zeitraum in Wochen, in dem das Merkmal da ist (Modell, kühler Teich) */
export const SPAN: Record<Part, readonly [number, number]> = { aussen: [2, 3.5], innen: [3.5, 10.5], hinten: [6.5, 12], vorn: [9, 12], lunge: [8.5, 12], schwanz: [2, 11.5] };
export const has = (p: Part, w: number): boolean => w >= SPAN[p][0] && w <= SPAN[p][1];
export interface Tadpole {
  hatched: boolean;
  size: number;
  gills: number;
  hind: number;
  fore: number;
  tail: number;
}
export const tadpole = (w: number): Tadpole => ({
  hatched: w >= SPAN.aussen[0],
  size: 0.45 + 0.55 * ramp(w, 2, 8),
  gills: has('aussen', w) ? 1 - 0.6 * ramp(w, 3, 3.5) : 0,
  hind: ramp(w, 6.5, 9),
  fore: ramp(w, 9, 10),
  tail: 1 - ramp(w, 9.5, 11.5),
});
export type Stage = 'laich' | 'aussen' | 'innen' | 'hinten' | 'vorn' | 'frosch';
export const stage = (w: number): Stage => (w < 2 ? 'laich' : w < 3.5 ? 'aussen' : w < 6.5 ? 'innen' : w < 9 ? 'hinten' : w < 11.5 ? 'vorn' : 'frosch');
