/**
 * Erfundene Datensätze. Alle Werte sind von Hand gewählt; keine Messungen,
 * keine echten Personen, Titel oder Marken.
 */
import type { Cls, Point, Profile } from './model';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface Feature {
  name: Txt;
  unit: Txt;
  /** Wert am Rasterplatz 0 und Schrittweite je Rasterplatz. */
  from: number;
  step: number;
  /** Nachkommastellen zur Anzeige. */
  digits: number;
}
export interface DataSet {
  id: 'obst' | 'buch';
  label: Txt;
  features: readonly [Feature, Feature];
  classes: readonly [Txt, Txt, Txt];
  train: readonly Point[];
  test: readonly Point[];
}

/** Rasterwerte in den Einheiten des Merkmals. */
export const value = (f: Feature, i: number): number => Number((f.from + i * f.step).toFixed(4));
export const indexOfValue = (f: Feature, v: number): number => Math.round((v - f.from) / f.step);

const pts = (list: readonly (readonly [number, number, Cls])[]): Point[] => list.map(([x, y, c]) => ({ x, y, c }));

/** Obst: x = Masse (50 g + 5 g je Schritt), y = Durchmesser (4 cm + 0,1 cm je Schritt). */
const OBST_TRAIN = pts([
  // Äpfel
  [18, 27, 0],
  [21, 33, 0],
  [23, 29, 0],
  [25, 35, 0],
  [27, 31, 0],
  [20, 37, 0],
  [29, 37, 0],
  [31, 33, 0],
  [24, 40, 0],
  // Ausreißer: ein winziger Apfel mitten unter den Zitronen
  [12, 20, 0],
  // Orangen
  [30, 40, 1],
  [34, 38, 1],
  [33, 44, 1],
  [37, 42, 1],
  [39, 46, 1],
  [42, 41, 1],
  [28, 45, 1],
  [44, 47, 1],
  // Zitronen
  [8, 16, 2],
  [10, 22, 2],
  [12, 17, 2],
  [14, 21, 2],
  [9, 19, 2],
  [16, 24, 2],
  [13, 25, 2],
]);
const OBST_TEST = pts([
  [19, 31, 0],
  [26, 33, 0],
  [22, 36, 0],
  [30, 35, 0],
  [28, 39, 0],
  [36, 40, 1],
  [31, 43, 1],
  [40, 44, 1],
  [33, 39, 1],
  [12, 21, 2],
  [11, 20, 2],
  [11, 24, 2],
  [15, 20, 2],
  [14, 26, 2],
  // Ein großer Apfel, der wie eine Orange gemessen wird
  [32, 40, 0],
]);

/** Bücher: x = Höhe (10 cm + 0,4 cm je Schritt), y = Seitenzahl (12 je Schritt). */
const BOOK_TRAIN = pts([
  // Taschenbücher: klein, mittel bis viele Seiten
  [19, 18, 0],
  [21, 25, 0],
  [20, 31, 0],
  [23, 22, 0],
  [22, 35, 0],
  [18, 27, 0],
  [24, 28, 0],
  [20, 14, 0],
  // Bilderbücher: hoch, wenige Seiten
  [38, 3, 1],
  [42, 2, 1],
  [35, 4, 1],
  [45, 5, 1],
  [40, 7, 1],
  [33, 6, 1],
  [30, 3, 1],
  // Nachschlagewerke: hoch, sehr viele Seiten
  [36, 40, 2],
  [40, 45, 2],
  [34, 44, 2],
  [43, 38, 2],
  [38, 49, 2],
  [32, 37, 2],
  [30, 47, 2],
]);
const BOOK_TEST = pts([
  [20, 20, 0],
  [22, 29, 0],
  [19, 33, 0],
  [25, 24, 0],
  [37, 5, 1],
  [41, 4, 1],
  [32, 8, 1],
  [38, 42, 2],
  [33, 40, 2],
  [41, 48, 2],
  [28, 36, 2],
  [27, 10, 1],
]);

export const SETS: readonly DataSet[] = [
  {
    id: 'obst',
    label: txt('Obst', 'Fruit'),
    features: [
      { name: txt('Masse', 'Mass'), unit: txt('g', 'g'), from: 50, step: 5, digits: 0 },
      { name: txt('Durchmesser', 'Diameter'), unit: txt('cm', 'cm'), from: 4, step: 0.1, digits: 1 },
    ],
    classes: [txt('Apfel', 'apple'), txt('Orange', 'orange'), txt('Zitrone', 'lemon')],
    train: OBST_TRAIN,
    test: OBST_TEST,
  },
  {
    id: 'buch',
    label: txt('Bücher', 'Books'),
    features: [
      { name: txt('Höhe', 'Height'), unit: txt('cm', 'cm'), from: 10, step: 0.4, digits: 1 },
      { name: txt('Seiten', 'Pages'), unit: txt('', ''), from: 0, step: 12, digits: 0 },
    ],
    classes: [txt('Taschenbuch', 'paperback'), txt('Bilderbuch', 'picture book'), txt('Nachschlagewerk', 'reference book')],
    train: BOOK_TRAIN,
    test: BOOK_TEST,
  },
];
export const setOf = (id: string): DataSet => SETS.find((s) => s.id === id) ?? SETS[0]!;

/** Kurzer Name eines Trainingspunkts: A, B, …, Z, dann A2, B2, … */
export const pointName = (i: number): string => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26) + 1) : '');

/* ------------------------------------------------------------------ */
/* Empfehlungen                                                        */
/* ------------------------------------------------------------------ */

export const FILMS: readonly Txt[] = [
  txt('Die Mondfähre', 'The Moon Ferry'),
  txt('Kater auf Reisen', 'A Cat on Tour'),
  txt('Das Rätsel im Leuchtturm', 'The Lighthouse Riddle'),
  txt('Roboter im Garten', 'Robots in the Garden'),
  txt('Sturm über Tannwald', 'Storm over Tannwald'),
  txt('Der verschwundene Kuchen', 'The Vanishing Cake'),
];
export const PROFILES: readonly Profile[] = [
  { name: 'Ada', stars: [5, 2, 5, 4, 2, 1] },
  { name: 'Ben', stars: [1, 5, 2, 1, 5, 5] },
  { name: 'Cem', stars: [4, 1, 4, 5, 3, 2] },
  { name: 'Dia', stars: [2, 4, 1, 2, 4, 4] },
  { name: 'Emil', stars: [5, 3, 4, 3, 1, 2] },
  { name: 'Fee', stars: [3, 3, 3, 3, 3, 3] },
  { name: 'Gül', stars: [1, 4, 2, 2, 5, 3] },
];
/** Eigene Sterne zu Beginn (0 = noch nicht gesehen). */
export const MY_STARS: readonly number[] = [5, 2, 4, 0, 0, 0];
