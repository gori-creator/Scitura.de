/**
 * Gezeichnete Ersatzgrafiken zu den Fotos, je auf einem Feld 160 × 120.
 */
import type { ImageKey } from './tiles';

export type Pts = readonly (readonly [number, number])[];
export interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  arc: (x: number, y: number, r: number, a0: number, a1: number) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const n = (k: number, f: (i: number) => void): void => {
  for (let i = 0; i < k; i++) f(i);
};

/** Würfel im Schrägbild mit Kante s an der linken unteren Ecke (x, y). */
const cube = (p: Pen, x: number, y: number, s: number, i = 3): void => {
  const d = s * 0.4;
  p.box(x, y - s, s, s, 1, p.fill(i, 0.5));
  p.path([[x, y - s], [x + d, y - s - d], [x + s + d, y - s - d], [x + s, y - s]], p.fill(i, 0.3), true);
  p.path([[x + s, y - s], [x + s + d, y - s - d], [x + s + d, y - d], [x + s, y]], p.fill(i, 0.75), true);
};

/** Haus von vorn: Wände, Giebel, Tür und Fenster. */
const gable = (p: Pen, roof: string): void => {
  p.box(36, 56, 88, 56, 1, p.grey);
  p.path([[26, 58], [80, 14], [134, 58]], p.fill(1, 0.45), true);
  p.box(70, 80, 20, 32, 1, roof);
  p.box(44, 68, 18, 18, 1, p.fill(0));
  p.box(98, 68, 18, 18, 1, p.fill(0));
};

/** Haus im Schrägblick mit verschiedenen Dächern. */
const house = (p: Pen, ridge: [number, number, number, number], kind: 'sattel' | 'walm' | 'pult'): void => {
  p.box(24, 66, 66, 42, 1, p.grey);
  p.path([[90, 66], [140, 46], [140, 88], [90, 108]], p.fill(0, 0.2), true);
  if (kind === 'sattel') {
    // Giebel vorn, First nach hinten
    const [x1, y1, x2, y2] = ridge;
    p.path([[24, 66], [x1, y1], [90, 66]], p.grey, true);
    p.path([[90, 66], [x1, y1], [x2, y2], [140, 46]], p.fill(1, 0.55), true);
  } else if (kind === 'pult') p.path([[18, 66], [70, 26], [140, 26], [140, 46], [90, 66]], p.fill(1, 0.45), true);
  else {
    const [x1, y1, x2, y2] = ridge;
    p.path([[24, 66], [x1, y1], [x2, y2], [90, 66]], p.fill(1, 0.45), true);
    p.path([[90, 66], [x2, y2], [140, 46]], p.fill(1, 0.65), true);
  }
  p.box(38, 82, 14, 26, 1, p.fill(3, 0.7));
  p.box(62, 80, 16, 14, 1, p.fill(0));
};

const stairs = (p: Pen): void => {
  n(5, (i) => p.box(28 + i * 21, 94 - i * 17, 21, 14 + i * 17, 1, p.grey));
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  haus: (p) => gable(p, p.fill(3, 0.7)),
  giebelhaus: (p) => {
    gable(p, p.fill(3, 0.7));
    p.box(108, 22, 10, 20, 1, p.fill(1, 0.7));
  },
  seitenhaus: (p) => {
    p.box(34, 60, 92, 50, 1, p.grey);
    p.path([[26, 62], [80, 20], [134, 62]], p.fill(0, 0.45), true);
    p.box(68, 72, 24, 22, 1, p.fill(0));
  },
  zelt: (p) => {
    p.path([[20, 100], [60, 32], [100, 100]], p.fill(2, 0.45), true);
    p.path([[60, 32], [118, 24], [146, 82], [100, 100]], p.fill(2, 0.65), true);
    p.path([[60, 46], [48, 100], [72, 100]], p.fill(2, 0.2), true);
  },
  ziegelwand: (p) => {
    n(6, (r) => n(r % 2 ? 5 : 4, (c) => p.box(20 + c * 30 - (r % 2) * 15, 24 + r * 13, 28, 11, 1, p.fill(1, 0.5))));
  },
  ziegelpalette: (p) => {
    n(4, (r) => n(5, (c) => p.box(34 + c * 18, 36 + r * 14, 17, 13, 1, p.fill(1, 0.55))));
    p.box(30, 94, 100, 8, 1, p.fill(3, 0.6));
    n(3, (i) => p.box(34 + i * 42, 102, 8, 8, 0, p.fill(3, 0.6)));
    p.line([52, 36], [80, 14], [108, 36]);
  },
  treppe: stairs,
  treppenhaus: (p) => {
    p.box(18, 14, 34, 44, 1, p.fill(0, 0.35));
    stairs(p);
    p.line([30, 72], [134, 12]);
  },
  geodreieck: (p) => {
    p.path([[16, 92], [144, 92], [80, 28]], p.fill(0, 0.25), true);
    p.disc(80, 46, 4);
    n(15, (i) => p.line([24 + i * 8, 92], [24 + i * 8, i % 5 === 2 ? 82 : 86]));
  },
  lineal: (p) => {
    p.box(10, 46, 140, 30, 3, p.fill(3, 0.45));
    n(27, (i) => p.line([16 + i * 5, 46], [16 + i * 5, i % 5 ? 53 : 60]));
  },
  bausteine: (p) => {
    p.box(30, 92, 100, 16, 1, p.fill(3, 0.45));
    n(3, (i) => p.box(36 + i * 32, 68, 24, 24, 1, p.fill(3, 0.6)));
    p.box(52, 46, 56, 22, 1, p.fill(3, 0.45));
    p.path([[60, 46], [80, 20], [100, 46]], p.fill(1, 0.45), true);
  },
  holzkiste: (p) => {
    cube(p, 36, 108, 66);
    p.line([40, 104], [98, 46]);
  },
  baukran: (p) => {
    p.box(46, 20, 10, 92, 0, p.fill(3, 0.6));
    p.box(20, 24, 126, 8, 0, p.fill(3, 0.6));
    p.line([51, 8], [140, 24]);
    p.line([51, 8], [24, 24]);
    p.line([51, 8], [51, 24]);
    p.line([122, 32], [122, 70]);
    p.box(112, 70, 20, 14, 1, p.fill(1, 0.6));
    p.box(34, 112, 34, 6, 0, p.grey);
  },
  kuehlschrank: (p) => {
    p.box(48, 8, 58, 106, 5, p.grey);
    p.box(54, 14, 46, 94, 3, p.fill(0, 0.2));
    n(3, (i) => p.line([54, 40 + i * 24], [100, 40 + i * 24]));
    p.path([[106, 10], [134, 4], [134, 116], [106, 112]], p.grey, true);
  },
  laptop: (p) => {
    p.box(34, 20, 92, 62, 5, p.grey);
    p.box(40, 26, 80, 50, 2, p.fill(0, 0.4));
    p.path([[34, 84], [126, 84], [146, 100], [14, 100]], p.grey, true);
  },
  faltschachtel: (p) => {
    n(4, (i) => p.box(20 + i * 30, 48, 30, 30, 0, p.fill(3, 0.5)));
    p.box(50, 18, 30, 30, 0, p.fill(3, 0.35));
    p.box(50, 78, 30, 30, 0, p.fill(3, 0.35));
  },
  kirchturm: (p) => {
    p.box(62, 46, 36, 70, 1, p.grey);
    p.path([[58, 46], [80, 4], [102, 46]], p.fill(0, 0.5), true);
    p.disc(80, 62, 8, p.fill(3, 0.5));
    p.box(72, 92, 16, 24, 6, p.fill(3, 0.7));
  },
  haustuer: (p) => {
    p.box(52, 8, 56, 106, 2, p.fill(1, 0.55));
    p.box(62, 18, 36, 38, 2);
    p.box(62, 66, 36, 38, 2);
    p.disc(100, 62, 3, p.fill(3, 1));
  },
  bauplan: (p) => {
    p.box(18, 22, 110, 80, 3, p.fill(0, 0.35));
    p.box(34, 38, 60, 46, 0);
    p.line([62, 38], [62, 84]);
    p.line([62, 60], [94, 60]);
    p.oval(132, 62, 10, 42, p.fill(0, 0.55));
    p.path([[24, 112], [110, 104], [120, 108], [110, 112]], p.fill(3, 0.8), true);
  },
  satteldach: (p) => house(p, [57, 30, 107, 10], 'sattel'),
  walmdach: (p) => house(p, [68, 26, 96, 26], 'walm'),
  pultdach: (p) => house(p, [0, 0, 0, 0], 'pult'),
  dachziegel: (p) => {
    n(4, (r) => n(5, (c) => p.path([[18 + c * 26 + (r % 2) * 8, 28 + r * 20], [40 + c * 26 + (r % 2) * 8, 28 + r * 20], [40 + c * 26 + (r % 2) * 8, 46 + r * 20], [29 + c * 26 + (r % 2) * 8, 52 + r * 20], [18 + c * 26 + (r % 2) * 8, 46 + r * 20]], p.fill(1, 0.55), true)));
  },
  dachstuhl: (p) => {
    p.line([14, 98], [146, 98]);
    n(3, (i) => {
      const x = i * 16;
      p.path([[22 + x, 98 - i * 6], [62 + x, 34 - i * 6], [102 + x, 98 - i * 6]], undefined, false);
      p.line([42 + x, 66 - i * 6], [82 + x, 66 - i * 6]);
    });
    p.line([62, 34], [94, 22]);
  },
  wuerfelstapel: (p) => {
    cube(p, 28, 108, 30);
    cube(p, 58, 108, 30);
    cube(p, 88, 108, 30);
    cube(p, 28, 78, 30);
    cube(p, 58, 78, 30);
    cube(p, 28, 48, 30);
  },
  modellhaus: (p) => {
    p.box(12, 102, 136, 8, 1, p.fill(3, 0.45));
    p.box(30, 62, 62, 40, 1, p.grey);
    p.path([[26, 62], [61, 34], [96, 62]], p.grey, true);
    p.box(92, 74, 40, 28, 1, p.grey);
    p.box(48, 78, 14, 24, 1);
    p.box(102, 82, 18, 10, 1);
  },
  zollstock: (p) => {
    n(4, (i) => p.path([[14 + i * 32, i % 2 ? 46 : 80], [46 + i * 32, i % 2 ? 80 : 46], [46 + i * 32, i % 2 ? 90 : 56], [14 + i * 32, i % 2 ? 56 : 90]], p.fill(3, 0.6), true));
    n(5, (i) => p.disc(14 + i * 32, i % 2 ? 51 : 85, 3, p.grey));
  },
  bett: (p) => {
    p.box(46, 6, 68, 108, 4, p.fill(3, 0.4));
    p.box(54, 14, 52, 22, 6, p.grey);
    p.box(50, 44, 60, 66, 3, p.fill(0, 0.4));
  },
  sofa: (p) => {
    p.box(20, 28, 120, 66, 8, p.fill(2, 0.4));
    p.box(20, 28, 120, 18, 6, p.fill(2, 0.65));
    p.box(20, 46, 16, 48, 5, p.fill(2, 0.6));
    p.box(124, 46, 16, 48, 5, p.fill(2, 0.6));
    p.line([80, 46], [80, 94]);
  },
  tisch: (p) => {
    n(2, (i) => {
      p.box(44 + i * 46, 8, 26, 20, 4, p.grey);
      p.box(44 + i * 46, 92, 26, 20, 4, p.grey);
    });
    p.box(30, 30, 100, 60, 4, p.fill(3, 0.5));
  },
  holztreppe: (p) => {
    n(6, (i) => p.box(22 + i * 19, 98 - i * 15, 24, 7, 1, p.fill(3, 0.65)));
    p.line([30, 108], [130, 30]);
    p.line([24, 62], [126, 6]);
  },
};
