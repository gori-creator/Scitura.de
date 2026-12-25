/** Gezeichnete Ersatzgrafiken für alle Fotos, jeweils in einem Feld von 160 × 120. */
import type { ImageKey } from './tiles';

export interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const wheel = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.disc(x, y, r * 0.35, p.fill(0, 0.5));
};

const spokes = (p: Pen, x: number, y: number, r: number, n: number): void => {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    p.path([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]]);
  }
};

const car = (p: Pen, c: number): void => {
  p.path([[18, 86], [20, 68], [44, 62], [60, 42], [104, 42], [122, 62], [142, 68], [142, 86]], p.fill(c, 0.45), true);
  p.path([[62, 48], [80, 48], [80, 62], [52, 62]], p.fill(0, 0.2), true);
  p.path([[86, 48], [102, 48], [112, 62], [86, 62]], p.fill(0, 0.2), true);
  wheel(p, 48, 86, 14);
  wheel(p, 116, 86, 14);
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  truck: (p) => {
    p.box(16, 62, 96, 14, 2, p.fill(0, 0.3));
    p.path([[112, 76], [112, 40], [132, 40], [144, 60], [144, 76]], p.fill(1, 0.45), true);
    wheel(p, 38, 82, 10);
    wheel(p, 126, 82, 10);
  },
  crate: (p) => {
    p.box(36, 24, 88, 76, 4, p.fill(3, 0.45));
    p.path([[36, 100], [124, 24]]);
    p.box(46, 34, 68, 56, 2);
  },
  warehouse: (p) => {
    p.path([[14, 100], [14, 48], [80, 20], [146, 48], [146, 100]], p.grey, true);
    for (let i = 0; i < 3; i++) p.box(30 + i * 36, 62, 26, 38, 2, p.fill(3, 0.3));
  },
  cabin: (p) => {
    p.box(36, 12, 88, 98, 4, p.grey);
    p.path([[80, 16], [80, 106]]);
    p.box(108, 52, 10, 22, 2, p.fill(0, 0.5));
  },
  scales: (p) => {
    p.box(28, 66, 104, 26, 8, p.grey);
    p.box(62, 70, 36, 14, 3, p.fill(0, 0.4));
  },
  person: (p) => {
    // Schuhe auf einer Waage statt einer Figur
    p.box(30, 80, 100, 20, 6, p.grey);
    p.path([[46, 78], [46, 62], [58, 62], [70, 74], [72, 80], [46, 80]], p.fill(0, 0.45), true);
    p.path([[88, 80], [90, 62], [102, 62], [116, 74], [116, 80]], p.fill(0, 0.45), true);
  },
  cart: (p) => {
    p.box(20, 52, 120, 26, 5, p.fill(0, 0.5));
    wheel(p, 48, 86, 12);
    wheel(p, 112, 86, 12);
  },
  pulley: (p) => {
    p.box(14, 70, 70, 14, 2, p.fill(3, 0.4));
    p.disc(104, 56, 30, p.grey);
    spokes(p, 104, 56, 30, 6);
    p.path([[84, 70], [104, 56]]);
    p.path([[134, 56], [134, 108]]);
  },
  piece: (p) => {
    for (let i = 0; i < 4; i++) p.box(44, 82 - i * 17, 72, 15, 4, p.fill(3, 0.5));
    p.path([[80, 31], [80, 14]]);
  },
  gate: (p) => {
    p.box(60, 20, 16, 60, 3, p.grey);
    p.box(60, 20, 50, 14, 3, p.grey);
    p.box(60, 66, 50, 14, 3, p.grey);
    p.path([[92, 34], [92, 66]], p.fill(1, 1));
    p.path([[68, 80], [68, 110]]);
  },
  countryside: (p) => {
    p.path([[0, 76], [40, 66], [90, 74], [160, 62], [160, 120], [0, 120]], p.fill(2, 0.35), true);
    p.path([[64, 120], [78, 72], [86, 72], [108, 120]], p.grey, true);
    p.disc(128, 28, 12, p.fill(3, 0.5));
  },
  auto: (p) => car(p, 0),
  schubkarre: (p) => {
    p.path([[36, 40], [120, 40], [104, 76], [56, 76]], p.fill(2, 0.45), true);
    p.path([[104, 68], [148, 46]]);
    p.path([[96, 76], [106, 102]]);
    wheel(p, 46, 90, 16);
  },
  fussball: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.path([[80, 44], [96, 56], [90, 74], [70, 74], [64, 56]], p.fill(1, 0.45), true);
    spokes(p, 80, 60, 46, 5);
  },
  fahrrad: (p) => {
    p.disc(40, 80, 28);
    p.disc(120, 80, 28);
    p.path([[40, 80], [66, 46], [104, 46], [80, 80], [40, 80]]);
    p.path([[66, 46], [80, 80]]);
    p.path([[104, 46], [120, 80]]);
    p.path([[58, 40], [74, 40]]);
    p.path([[104, 46], [98, 32], [110, 30]]);
  },
  kraftmesser: (p) => {
    p.box(64, 24, 32, 72, 8, p.grey);
    for (let i = 0; i < 6; i++) p.path([[70, 36 + i * 10], [82, 36 + i * 10]]);
    p.disc(80, 16, 7);
    p.path([[80, 96], [80, 108], [90, 108]]);
  },
  eis: (p) => {
    p.path([[8, 70], [152, 62], [152, 92], [8, 100]], p.fill(0, 0.25), true);
    p.path([[30, 80], [60, 74]]);
    p.path([[84, 82], [128, 76]]);
  },
  apfel: (p) => {
    p.disc(68, 68, 30, p.fill(1, 0.5));
    p.disc(92, 68, 30, p.fill(1, 0.5));
    p.path([[80, 44], [84, 24]]);
    p.path([[84, 28], [104, 20], [96, 34]], p.fill(2, 0.5), true);
  },
  lampe: (p) => {
    p.path([[80, 4], [80, 36]]);
    p.path([[46, 76], [62, 36], [98, 36], [114, 76]], p.fill(3, 0.4), true);
    p.disc(80, 86, 12, p.fill(3, 0.6));
  },
  zug: (p) => {
    p.path([[10, 80], [10, 46], [112, 46], [140, 62], [148, 80]], p.fill(0, 0.35), true);
    for (let i = 0; i < 5; i++) p.box(18 + i * 19, 54, 14, 12, 2, p.grey);
    wheel(p, 34, 86, 8);
    wheel(p, 116, 86, 8);
    p.path([[6, 96], [154, 96]]);
  },
  ballon: (p) => {
    p.disc(80, 46, 36, p.fill(1, 0.45));
    p.path([[60, 76], [70, 92]]);
    p.path([[100, 76], [90, 92]]);
    p.box(68, 92, 24, 18, 3, p.fill(3, 0.5));
  },
  rollstuhl: (p) => {
    p.disc(70, 80, 30);
    spokes(p, 70, 80, 30, 6);
    p.path([[56, 36], [62, 70], [108, 70], [118, 98]]);
    p.disc(118, 100, 10, p.grey);
    p.path([[62, 58], [100, 58]]);
  },
  station: (p) => {
    p.box(16, 34, 34, 52, 2, p.fill(0, 0.4));
    p.box(110, 34, 34, 52, 2, p.fill(0, 0.4));
    p.path([[50, 60], [110, 60]]);
    p.box(66, 46, 28, 28, 8, p.grey);
  },
  rollbrett: (p) => {
    p.path([[16, 52], [30, 66], [130, 66], [144, 52], [142, 62], [130, 74], [30, 74], [18, 62]], p.fill(3, 0.5), true);
    wheel(p, 44, 86, 10);
    wheel(p, 116, 86, 10);
  },
  rakete: (p) => {
    p.path([[80, 8], [94, 34], [94, 84], [66, 84], [66, 34]], p.fill(1, 0.45), true);
    p.path([[66, 62], [50, 94], [66, 84]], p.grey, true);
    p.path([[94, 62], [110, 94], [94, 84]], p.grey, true);
    p.disc(80, 44, 7, p.fill(0, 0.4));
    p.path([[72, 84], [80, 108], [88, 84]], p.fill(3, 0.6), true);
  },
  wagen: (p) => {
    p.path([[24, 26], [40, 30], [56, 78], [122, 78], [138, 40], [44, 40]], p.grey);
    for (let i = 0; i < 4; i++) p.path([[58 + i * 18, 40], [64 + i * 16, 78]]);
    p.path([[56, 78], [50, 92], [126, 92]]);
    wheel(p, 62, 100, 8);
    wheel(p, 116, 100, 8);
  },
  gurt: (p) => {
    p.path([[30, 8], [46, 8], [128, 96], [112, 104]], p.grey, true);
    p.box(100, 82, 34, 26, 5, p.fill(1, 0.5));
    p.box(108, 90, 18, 10, 2, p.fill(0, 0.4));
  },
  gedeck: (p) => {
    // Tisch mit zwei Beinen, Tischtuch, Teller, Glas
    p.path([[24, 74], [24, 112]]);
    p.path([[136, 74], [136, 112]]);
    p.path([[10, 64], [150, 64], [150, 78], [136, 74], [120, 82], [104, 74], [88, 82], [72, 74], [56, 82], [40, 74], [24, 82], [10, 78]], p.fill(0, 0.3), true);
    p.path([[42, 64], [50, 56], [94, 56], [102, 64]], p.grey, true);
    p.path([[114, 34], [134, 34], [129, 50], [119, 50]], p.fill(4, 0.3), true);
    p.path([[124, 50], [124, 64]]);
  },
  puck: (p) => {
    p.path([[34, 56], [34, 76], [56, 90], [104, 90], [126, 76], [126, 56]], p.fill(4, 0.55), true);
    p.path([[34, 56], [56, 42], [104, 42], [126, 56], [104, 70], [56, 70]], p.grey, true);
  },
  boot: (p) => {
    p.path([[12, 64], [148, 64], [128, 90], [34, 90]], p.fill(3, 0.45), true);
    p.path([[60, 64], [30, 24]]);
    p.path([[100, 64], [130, 24]]);
    p.path([[8, 96], [36, 92], [62, 98], [92, 92], [120, 98], [152, 92]]);
  },
  gespann: (p) => {
    // Traktor (rechts) mit Kabine und großem Hinterrad, Anhänger an der Deichsel
    p.box(10, 54, 54, 28, 3, p.fill(3, 0.45));
    wheel(p, 36, 92, 11);
    p.path([[64, 76], [86, 76]]);
    p.path([[86, 78], [86, 34], [108, 34], [112, 58], [148, 58], [148, 80]], p.fill(2, 0.45), true);
    wheel(p, 98, 84, 20);
    wheel(p, 140, 92, 11);
  },
  haltegriff: (p) => {
    p.path([[10, 14], [150, 14]]);
    p.path([[62, 14], [70, 56]]);
    p.path([[98, 14], [90, 56]]);
    p.box(56, 56, 48, 46, 20, p.fill(3, 0.45));
    p.box(68, 68, 24, 22, 10, p.grey);
  },
  start: (p) => {
    p.path([[80, 6], [94, 30], [94, 72], [66, 72], [66, 30]], p.grey, true);
    p.path([[66, 52], [52, 78], [66, 72]], p.fill(1, 0.4), true);
    p.path([[94, 52], [108, 78], [94, 72]], p.fill(1, 0.4), true);
    p.path([[68, 74], [58, 100], [72, 92], [80, 116], [88, 92], [102, 100], [92, 74]], p.fill(3, 0.6), true);
  },
};
