/** Alle Datensätze sind erfunden und werden im Code reproduzierbar erzeugt. */
import { seededRandom } from '../../../sim-core';
import type { Pt } from './model';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

type Rand = () => number;
const round1 = (x: number): number => Math.round(x * 10) / 10;

/** n Punkte in einer Kreisscheibe um (cx | cy). */
function blob(rand: Rand, cx: number, cy: number, rad: number, n: number): number[][] {
  return Array.from({ length: n }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * rad;
    return [round1(cx + r * Math.cos(a)), round1(cy + r * Math.sin(a))];
  });
}

export type SetId = 'obst' | 'stadt' | 'knoepfe' | 'gleich';

export interface PointSet {
  id: SetId;
  label: Txt;
  /** Was ein Punkt ist. */
  item: Txt;
  axes: [Txt, Txt];
  /** Beide Achsen reichen von 0 bis `domain` und haben dieselbe Einheit. */
  domain: number;
  points: readonly Pt[];
  /** Empfohlene Zahl an Gruppen. */
  k: number;
}

const make = (seed: number, groups: readonly (readonly [number, number, number, number])[]): number[][] => {
  const rand = seededRandom(seed);
  return groups.flatMap(([x, y, r, n]) => blob(rand, x, y, r, n));
};

export const SETS: readonly PointSet[] = [
  {
    id: 'obst',
    label: txt('Obst: süß und sauer', 'Fruit: sweet and sour'),
    item: txt('eine Frucht', 'one piece of fruit'),
    axes: [txt('Süße (Punkte)', 'sweetness (points)'), txt('Säure (Punkte)', 'acidity (points)')],
    domain: 10,
    points: make(11, [
      [2.4, 7.6, 1.5, 7],
      [7.6, 7.0, 1.5, 7],
      [6.4, 2.4, 1.6, 8],
    ]),
    k: 3,
  },
  {
    id: 'stadt',
    label: txt('Stadtplan: Häuser', 'Town map: houses'),
    item: txt('ein Haus', 'one house'),
    axes: [txt('nach Osten in 100 m', 'east in 100 m'), txt('nach Norden in 100 m', 'north in 100 m')],
    domain: 10,
    points: make(5, [
      [1.8, 2.0, 1.1, 6],
      [2.2, 7.8, 1.1, 6],
      [7.9, 8.0, 1.1, 6],
      [7.7, 2.3, 1.1, 6],
    ]),
    k: 4,
  },
  {
    id: 'knoepfe',
    label: txt('Knöpfe: Breite und Höhe', 'Buttons: width and height'),
    item: txt('ein Knopf', 'one button'),
    axes: [txt('Breite in mm', 'width in mm'), txt('Höhe in mm', 'height in mm')],
    domain: 40,
    points: make(8, [
      [10, 10, 3, 7],
      [23, 14, 3.5, 6],
      [29, 31, 4, 7],
    ]),
    k: 3,
  },
  {
    id: 'gleich',
    label: txt('Zufallspunkte ohne Gruppen', 'Random points without groups'),
    item: txt('ein Punkt', 'one point'),
    axes: [txt('x', 'x'), txt('y', 'y')],
    domain: 10,
    points: (() => {
      const rand = seededRandom(23);
      return Array.from({ length: 24 }, () => [round1(0.4 + rand() * 9.2), round1(0.4 + rand() * 9.2)]);
    })(),
    k: 3,
  },
];
export const setOf = (id: string): PointSet => SETS.find((s) => s.id === id) ?? SETS[0]!;

/* ---------------- Grenzen des Verfahrens ---------------- */

export type CaseId = 'ringe' | 'laenglich' | 'groessen' | 'ausreisser' | 'einheiten' | 'zufall';

export interface LimitCase {
  id: CaseId;
  label: Txt;
  points: readonly Pt[];
  /** Wie die Daten erzeugt wurden (nur zum Vergleich); `null`: ohne Gruppen. */
  truth: readonly number[] | null;
  k: number;
  axes: [Txt, Txt];
  /** Achsenbereiche [x0, x1, y0, y1]. */
  range: readonly [number, number, number, number];
}

const labelsOf = (sizes: readonly number[]): number[] => sizes.flatMap((n, i) => Array<number>(n).fill(i));
const PLAIN: [Txt, Txt] = [txt('x', 'x'), txt('y', 'y')];
const SQUARE = [0, 10, 0, 10] as const;

function ring(rand: Rand, rad: number, n: number): number[][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + rand() * 0.15;
    const r = rad + (rand() - 0.5) * 0.4;
    return [round1(5 + r * Math.cos(a)), round1(5 + r * Math.sin(a))];
  });
}

export const CASES: readonly LimitCase[] = [
  {
    id: 'ringe',
    label: txt('Zwei Ringe', 'Two rings'),
    points: (() => {
      const rand = seededRandom(31);
      return [...ring(rand, 1.3, 14), ...ring(rand, 4.1, 30)];
    })(),
    truth: labelsOf([14, 30]),
    k: 2,
    axes: PLAIN,
    range: SQUARE,
  },
  {
    id: 'laenglich',
    label: txt('Lange Streifen', 'Long strips'),
    points: (() => {
      const rand = seededRandom(41);
      return [3.6, 6.4].flatMap((y) => Array.from({ length: 16 }, (_, i) => [round1(0.6 + i * 0.58 + rand() * 0.2), round1(y + (rand() - 0.5) * 0.7)]));
    })(),
    truth: labelsOf([16, 16]),
    k: 2,
    axes: PLAIN,
    range: SQUARE,
  },
  {
    id: 'groessen',
    label: txt('Verschieden große Gruppen', 'Groups of different size'),
    points: make(52, [
      [3.8, 5, 3.3, 40],
      [8.7, 5, 0.8, 8],
    ]),
    truth: labelsOf([40, 8]),
    k: 2,
    axes: PLAIN,
    range: SQUARE,
  },
  {
    id: 'ausreisser',
    label: txt('Ein Ausreißer', 'One outlier'),
    points: [
      ...make(61, [
        [1.6, 2.2, 1, 10],
        [4.4, 2.6, 1, 10],
      ]),
      [9.6, 9.6],
    ],
    truth: [...labelsOf([10, 10]), 1],
    k: 2,
    axes: PLAIN,
    range: SQUARE,
  },
  {
    id: 'einheiten',
    label: txt('Verschiedene Einheiten', 'Different units'),
    points: (() => {
      const rand = seededRandom(71);
      return [3, 8].flatMap((sweet) => Array.from({ length: 12 }, (_, i) => [Math.round(105 + i * 8 + rand() * 6), round1(sweet + (rand() - 0.5) * 1.8)]));
    })(),
    truth: labelsOf([12, 12]),
    k: 2,
    axes: [txt('Masse in g', 'mass in g'), txt('Süße (Punkte)', 'sweetness (points)')],
    range: [90, 210, 0, 10],
  },
  {
    id: 'zufall',
    label: txt('Reiner Zufall', 'Pure chance'),
    points: SETS[3]!.points,
    truth: null,
    k: 3,
    axes: PLAIN,
    range: SQUARE,
  },
];
export const caseOf = (id: string): LimitCase => CASES.find((c) => c.id === id) ?? CASES[0]!;

/** Jede Achse auf den Bereich 0 bis 1 umrechnen (kleinster Wert 0, größter 1). */
export function rescale(points: readonly Pt[]): number[][] {
  const lo = [0, 1].map((d) => Math.min(...points.map((p) => p[d]!)));
  const hi = [0, 1].map((d) => Math.max(...points.map((p) => p[d]!)));
  return points.map((p) => p.map((x, d) => (hi[d]! > lo[d]! ? (x - lo[d]!) / (hi[d]! - lo[d]!) : 0)));
}
