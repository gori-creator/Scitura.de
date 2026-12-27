/**
 * Fälle „Ist das wirklich ein Viertel?“: Figuren in einem 4 × 4-Feld, als Vielecke.
 * Gefragt ist immer, ob die gefärbten Teile zusammen genau ein Viertel der Figur sind.
 */
export type Point = [number, number];

export interface FairCase {
  outline: 'square' | 'circle' | 'triangle';
  /** Teile der Figur */
  parts: Point[][];
  /** Nummern der gefärbten Teile */
  colored: number[];
  /** Auflösung durch Übereinanderlegen: verschieben, um die Mitte drehen oder wenden; ohne Angabe Kästchen zählen */
  overlay?: 'move' | 'spin' | 'flip';
  /** Kurze Begründung für die Auflösung */
  why: { de: string; en: string };
}

const rect = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const poly = (...p: Point[]): Point[] => p;

/** Kreisausschnitt von a0 bis a1 (Grad, im Uhrzeigersinn ab oben) um (2, 2) mit Radius 2. */
function sector(a0: number, a1: number): Point[] {
  const pts: Point[] = [[2, 2]];
  const steps = Math.ceil((a1 - a0) / 3);
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / steps - 90) * Math.PI) / 180;
    pts.push([2 + 2 * Math.cos(a), 2 + 2 * Math.sin(a)]);
  }
  return pts;
}

/** Senkrechter Streifen des Kreises zwischen x0 und x1. */
function slice(x0: number, x1: number): Point[] {
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = x0 + ((x1 - x0) * i) / 40;
    const h = Math.sqrt(Math.max(0, 4 - (x - 2) ** 2));
    top.push([x, 2 - h]);
    bottom.unshift([x, 2 + h]);
  }
  return [...top, ...bottom];
}

const H = 2 * Math.sqrt(3);
/** Punkt im gleichseitigen Dreieck (Seite 4), y nach unten. */
const tp = (x: number, level: number): Point => [x, 4 - (level * H) / 4];
const TOP = 4 - H;

export const FAIR_CASES: readonly FairCase[] = [
  {
    overlay: 'move',
    outline: 'square',
    parts: [rect(0, 0, 2, 2), rect(2, 0, 2, 2), rect(0, 2, 2, 2), rect(2, 2, 2, 2)],
    colored: [0],
    why: { de: '4 gleich große Teile, 1 davon.', en: '4 equal parts, 1 of them.' },
  },
  {
    outline: 'square',
    parts: [rect(0, 0, 2, 4), rect(2, 0, 1, 4), rect(3, 0, 0.5, 4), rect(3.5, 0, 0.5, 4)],
    colored: [1],
    why: { de: '4 Teile, aber ungleich groß. Doch das gefärbte ist 1 von 4 gleichen Spalten.', en: '4 parts of different size. But the coloured one is 1 of 4 equal columns.' },
  },
  {
    outline: 'square',
    parts: [rect(0, 0, 1.5, 4), rect(1.5, 0, 1, 4), rect(2.5, 0, 1, 4), rect(3.5, 0, 0.5, 4)],
    colored: [0],
    why: { de: '4 Teile reichen nicht. Sie müssen gleich groß sein.', en: '4 parts are not enough. They must be equal.' },
  },
  {
    overlay: 'spin',
    outline: 'square',
    parts: [poly([0, 0], [4, 0], [2, 2]), poly([4, 0], [4, 4], [2, 2]), poly([4, 4], [0, 4], [2, 2]), poly([0, 4], [0, 0], [2, 2])],
    colored: [0],
    why: { de: '4 gleiche Dreiecke.', en: '4 equal triangles.' },
  },
  {
    outline: 'square',
    parts: [rect(0, 0, 2, 2), rect(0, 2, 2, 2), poly([2, 0], [4, 0], [4, 4]), poly([2, 0], [4, 4], [2, 4])],
    colored: [2],
    why: { de: 'Gleich groß heißt nicht gleich geformt.', en: 'Equal in size does not mean equal in shape.' },
  },
  {
    outline: 'square',
    parts: [rect(0, 0, 4, 1), poly([0, 1], [1, 1], [1, 4], [0, 4]), rect(1, 1, 3, 1), rect(1, 2, 3, 2)],
    colored: [0],
    why: { de: 'Der Streifen hat 4 Kästchen von 16. Das ist ein Viertel.', en: 'The strip has 4 of 16 squares. That is a quarter.' },
  },
  {
    outline: 'square',
    parts: [rect(1, 1, 2, 2), poly([0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]), poly([3, 0], [4, 0], [4, 3], [3, 3], [3, 1]), poly([0, 2], [1, 2], [1, 3], [4, 3], [4, 4], [0, 4])],
    colored: [0],
    why: { de: 'Die Mitte hat 4 Kästchen von 16.', en: 'The middle has 4 of 16 squares.' },
  },
  {
    outline: 'square',
    parts: [poly([2, 0], [4, 2], [2, 4], [0, 2]), poly([0, 0], [2, 0], [0, 2]), poly([2, 0], [4, 0], [4, 2]), poly([4, 2], [4, 4], [2, 4]), poly([0, 2], [2, 4], [0, 4])],
    colored: [0],
    why: { de: 'Die schräge Mitte hat 8 Kästchen. Das ist die Hälfte.', en: 'The tilted middle has 8 squares. That is a half.' },
  },
  {
    overlay: 'spin',
    outline: 'square',
    parts: [
      poly([2, 2], [1, 0], [4, 0], [4, 1]),
      poly([2, 2], [4, 1], [4, 4], [3, 4]),
      poly([2, 2], [3, 4], [0, 4], [0, 3]),
      poly([2, 2], [0, 3], [0, 0], [1, 0]),
    ],
    colored: [0],
    why: { de: '4 gleiche Teile wie ein Windrad.', en: '4 equal parts like a pinwheel.' },
  },
  {
    outline: 'square',
    parts: [poly([0, 0], [2, 2], [0, 2]), poly([0, 0], [4, 0], [4, 2], [2, 2]), poly([0, 2], [2, 2], [4, 4], [0, 4]), poly([2, 2], [4, 2], [4, 4])],
    colored: [0],
    why: { de: '4 Teile, aber das Dreieck ist zu klein.', en: '4 parts, but the triangle is too small.' },
  },
  {
    overlay: 'spin',
    outline: 'circle',
    parts: [sector(0, 90), sector(90, 180), sector(180, 270), sector(270, 360)],
    colored: [0],
    why: { de: '4 gleiche Stücke.', en: '4 equal slices.' },
  },
  {
    overlay: 'move',
    outline: 'circle',
    parts: [slice(0, 1), slice(1, 2), slice(2, 3), slice(3, 4)],
    colored: [0],
    why: { de: 'Gleich breit ist nicht gleich groß. Außen ist weniger.', en: 'Equal width is not equal size. The outside is smaller.' },
  },
  {
    overlay: 'spin',
    outline: 'circle',
    parts: [sector(0, 60), sector(60, 180), sector(180, 240), sector(240, 360)],
    colored: [0],
    why: { de: 'Das Stück ist schmaler als ein Viertel.', en: 'This slice is thinner than a quarter.' },
  },
  {
    overlay: 'flip',
    outline: 'triangle',
    parts: [
      poly([0, 4], [2, 4], tp(1, 2)),
      poly([2, 4], [4, 4], tp(3, 2)),
      poly(tp(1, 2), tp(3, 2), [2, TOP]),
      poly(tp(1, 2), [2, 4], tp(3, 2)),
    ],
    colored: [3],
    why: { de: '4 gleiche Dreiecke, eins steht auf dem Kopf.', en: '4 equal triangles, one is upside down.' },
  },
  {
    overlay: 'move',
    outline: 'triangle',
    parts: [
      poly([0, 4], [4, 4], tp(3.5, 1), tp(0.5, 1)),
      poly(tp(0.5, 1), tp(3.5, 1), tp(3, 2), tp(1, 2)),
      poly(tp(1, 2), tp(3, 2), tp(2.5, 3), tp(1.5, 3)),
      poly(tp(1.5, 3), tp(2.5, 3), [2, TOP]),
    ],
    colored: [0],
    why: { de: 'Gleich hoch ist nicht gleich groß. Unten ist mehr.', en: 'Equal height is not equal size. The bottom is larger.' },
  },
  {
    outline: 'square',
    parts: [
      poly([0, 0], [2, 0], [2, 2]), poly([0, 0], [2, 2], [0, 2]), rect(2, 0, 2, 2),
      rect(0, 2, 2, 2), poly([2, 2], [4, 2], [4, 4]), poly([2, 2], [4, 4], [2, 4]),
    ],
    colored: [0, 4],
    why: { de: '2 kleine Dreiecke sind zusammen 4 Kästchen.', en: '2 small triangles make 4 squares together.' },
  },
];

/** Flächeninhalt eines Vielecks (Gaußsche Trapezformel). */
export function area(p: readonly Point[]): number {
  let s = 0;
  p.forEach(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length]!;
    s += x * v - u * y;
  });
  return Math.abs(s) / 2;
}

/** Anteil der gefärbten Teile an der ganzen Figur. */
export function coloredShare(c: FairCase): number {
  const all = c.parts.reduce((s, p) => s + area(p), 0);
  return c.colored.reduce((s, i) => s + area(c.parts[i]!), 0) / all;
}

export const isQuarter = (c: FairCase): boolean => Math.abs(coloredShare(c) - 0.25) < 0.002;
