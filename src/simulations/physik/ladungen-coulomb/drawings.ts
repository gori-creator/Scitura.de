/** Gezeichnete Ersatzgrafiken auf 160 × 120 (Geräte erkennbar, keine Figuren). */
import type { ImageKey } from './tiles';

export interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

/** Stab schräg im Bild. */
const stab = (p: Pen, c: number): void => {
  p.path([[18, 86], [30, 98], [142, 34], [130, 22]], p.fill(c, 0.55), true);
  p.disc(136, 28, 9, p.fill(c, 0.55));
  p.disc(24, 92, 9, p.fill(c, 0.55));
};

/** Gewelltes Tuch. */
const tuch = (p: Pen, c: number): void => {
  p.path([[28, 40], [56, 26], [82, 38], [110, 24], [136, 46], [128, 88], [100, 100], [74, 86], [48, 100], [24, 76]], p.fill(c, 0.5), true);
  p.path([[50, 46], [66, 70], [92, 60], [110, 78]]);
};

const haus = (p: Pen): void => {
  p.box(46, 56, 68, 50, 1, p.grey);
  p.path([[36, 58], [80, 24], [124, 58]], p.fill(3, 0.45), true);
  p.box(70, 76, 20, 30, 1, p.fill(0, 0.3));
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  pvc: (p) => stab(p, 4),
  glass: (p) => stab(p, 5),
  wool: (p) => tuch(p, 3),
  silk: (p) => tuch(p, 1),
  balloon: (p) => {
    p.disc(80, 52, 36, p.fill(1, 0.6));
    p.path([[74, 88], [86, 88], [80, 98]], p.fill(1, 0.6), true);
    p.path([[80, 98], [72, 108], [86, 116]]);
  },
  storm: (p) => {
    for (const [x, y, r] of [[50, 40, 20], [78, 32, 28], [108, 44, 22]] as const) p.disc(x, y, r, p.grey);
    p.path([[84, 58], [68, 84], [82, 84], [70, 112]], undefined, false);
  },
  house: haus,
  tree: (p) => {
    p.box(74, 90, 12, 22, 2, p.fill(3, 0.7));
    p.path([[80, 10], [108, 52], [90, 52], [118, 92], [42, 92], [70, 52], [52, 52]], p.fill(2, 0.65), true);
  },
  electroscope: (p) => {
    p.disc(80, 72, 34, p.fill(5, 0.15));
    p.box(76, 18, 8, 56, 2, p.fill(3, 0.8));
    p.disc(80, 16, 10, p.fill(3, 0.8));
    p.path([[80, 70], [68, 94]]);
    p.path([[80, 70], [92, 94]]);
    p.box(56, 106, 48, 8, 3, p.grey);
  },
  sphere: (p) => {
    p.disc(80, 52, 34, p.grey);
    p.box(76, 86, 8, 24, 2, p.fill(5, 0.3));
    p.box(58, 108, 44, 8, 3, p.grey);
  },
  stand: (p) => {
    p.box(30, 102, 56, 10, 3, p.grey);
    p.box(52, 12, 7, 92, 2, p.grey);
    p.box(52, 18, 80, 6, 2, p.grey);
    p.path([[126, 24], [126, 62]]);
    p.box(118, 62, 16, 44, 7, p.fill(4, 0.5));
  },
  lineal: (p) => {
    p.box(14, 46, 132, 28, 3, p.fill(0, 0.2));
    for (let x = 22; x < 140; x += 10) p.path([[x, 46], [x, x % 20 === 2 ? 60 : 54]]);
  },
  alufolie: (p) => {
    p.path([[20, 40], [62, 22], [96, 36], [138, 28], [130, 84], [96, 98], [60, 86], [26, 92]], p.grey, true);
    p.path([[62, 22], [72, 54], [26, 92]]);
    p.path([[96, 36], [72, 54], [96, 98]]);
  },
  auto: (p) => {
    p.path([[14, 80], [20, 62], [46, 56], [62, 36], [104, 36], [122, 58], [146, 64], [148, 80]], p.fill(0, 0.55), true);
    p.path([[66, 42], [82, 42], [82, 56], [56, 56]], p.fill(5, 0.3), true);
    p.path([[88, 42], [100, 42], [112, 56], [88, 56]], p.fill(5, 0.3), true);
    p.disc(46, 82, 13, p.grey);
    p.disc(116, 82, 13, p.grey);
  },
  kirchturm: (p) => {
    p.box(62, 52, 36, 62, 1, p.grey);
    p.path([[58, 52], [80, 8], [102, 52]], p.fill(5, 0.45), true);
    p.disc(80, 68, 7, p.fill(3, 0.4));
    p.box(72, 94, 16, 20, 7, p.fill(3, 0.6));
  },
  flugzeug: (p) => {
    p.path([[14, 66], [130, 54], [150, 62], [130, 72], [30, 74]], p.grey, true);
    p.path([[70, 64], [96, 108], [108, 108], [96, 62]], p.fill(0, 0.4), true);
    p.path([[18, 66], [22, 34], [34, 34], [48, 62]], p.fill(0, 0.4), true);
  },
  goldfolie: (p) => p.path([[28, 34], [70, 24], [112, 36], [138, 30], [126, 92], [80, 84], [36, 96]], p.fill(3, 0.6), true),
  kupfer: (p) => {
    for (const dy of [0, 8, 16]) p.path([[34, 50 + dy], [60, 36 + dy], [104, 36 + dy], [128, 50 + dy], [104, 66 + dy], [60, 66 + dy], [34, 50 + dy]]);
    p.path([[60, 82], [112, 106]]);
  },
  stadion: (p) => {
    p.box(16, 22, 128, 78, 28, p.grey);
    p.box(36, 40, 88, 42, 4, p.fill(2, 0.5));
    p.path([[80, 40], [80, 82]]);
    p.disc(80, 61, 9);
  },
  stecknadel: (p) => {
    p.path([[40, 100], [112, 34]]);
    p.disc(116, 30, 11, p.fill(1, 0.8));
  },
  kamm: (p) => {
    p.box(20, 34, 120, 18, 5, p.fill(4, 0.55));
    for (let x = 26; x < 138; x += 10) p.box(x, 52, 4, 34, 2, p.fill(4, 0.55));
  },
  pullover: (p) => {
    p.path([[52, 22], [68, 30], [92, 30], [108, 22], [142, 48], [128, 66], [112, 58], [112, 106], [48, 106], [48, 58], [32, 66], [18, 48]], p.fill(3, 0.5), true);
    for (const y of [94, 100]) p.path([[50, y], [110, y]]);
  },
  klinke: (p) => {
    p.box(36, 18, 30, 88, 8, p.grey);
    p.box(48, 48, 92, 14, 7, p.fill(5, 0.3));
    p.disc(51, 84, 7);
    p.path([[140, 42], [150, 32]]);
    p.path([[144, 55], [156, 55]]);
  },
  bandgenerator: (p) => {
    p.disc(80, 34, 30, p.grey);
    p.box(72, 62, 16, 38, 2, p.fill(5, 0.3));
    p.box(42, 98, 76, 14, 4, p.grey);
    p.disc(134, 70, 11, p.grey);
    p.path([[134, 81], [134, 108]]);
  },
  drehwaage: (p) => {
    p.box(30, 20, 100, 88, 30, p.fill(5, 0.12));
    p.path([[80, 4], [80, 62]]);
    p.path([[46, 62], [114, 62]]);
    p.disc(46, 62, 9, p.fill(3, 0.7));
    p.disc(114, 62, 9, p.fill(3, 0.7));
    p.disc(62, 84, 9, p.fill(0, 0.6));
    p.box(30, 106, 100, 8, 3, p.grey);
  },
  wasserstrahl: (p) => {
    p.box(30, 14, 52, 16, 4, p.grey);
    p.box(68, 26, 14, 14, 2, p.grey);
    p.path([[72, 40], [72, 62], [78, 86], [92, 114], [102, 112], [86, 84], [80, 60], [80, 40]], p.fill(0, 0.4), true);
    p.path([[118, 50], [140, 92]]);
  },
  schnipsel: (p) => {
    for (const [x, y] of [[28, 90], [56, 78], [88, 94], [120, 82], [44, 52], [100, 44], [74, 62]] as const) p.path([[x, y], [x + 16, y - 6], [x + 20, y + 6], [x + 4, y + 12]], p.grey, true);
  },
  kopiertrommel: (p) => {
    p.box(24, 38, 112, 46, 8, p.fill(2, 0.45));
    p.disc(24, 61, 23, p.grey);
    p.disc(136, 61, 23, p.grey);
  },
  elektrofilter: (p) => {
    p.box(24, 20, 92, 84, 4, p.fill(5, 0.15));
    for (const x of [44, 68, 92]) p.box(x, 26, 6, 72, 1, p.grey);
    p.box(120, 8, 20, 100, 2, p.grey);
  },
  lackieren: (p) => {
    p.box(34, 46, 62, 22, 6, p.grey);
    p.path([[48, 68], [72, 68], [64, 108], [44, 108]], p.grey, true);
    p.box(52, 18, 28, 28, 6, p.fill(1, 0.5));
    for (const [x, y] of [[108, 46], [120, 58], [112, 72], [134, 40], [138, 66], [130, 82]] as const) p.disc(x, y, 3, p.fill(1, 0.7));
  },
  erdung: (p) => {
    p.path([[20, 34], [70, 56], [96, 56]]);
    p.path([[96, 56], [140, 38], [136, 56], [100, 62]], p.grey, true);
    p.path([[96, 62], [140, 82], [132, 94], [94, 70]], p.grey, true);
    p.disc(96, 63, 7, p.fill(3, 0.7));
    p.path([[20, 34], [12, 100]]);
  },
  blitz: (p) => {
    for (const [x, y, r] of [[40, 30, 18], [70, 24, 24], [100, 32, 18]] as const) p.disc(x, y, r, p.grey);
    p.path([[72, 46], [60, 70], [74, 70], [66, 96]]);
    p.box(24, 96, 112, 18, 2, p.fill(2, 0.35));
  },
};
