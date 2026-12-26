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

/** Runde Brillengläser mit Steg (graue Sonnenbrille oder 3D-Brille). */
const spectacles = (p: Pen, y: number, f: string): void => {
  p.disc(50, y, 24, f);
  p.disc(110, y, 24, f);
  p.path([[74, y - 6], [86, y - 6]]);
  p.path([[26, y - 6], [10, y - 22]]);
  p.path([[134, y - 6], [150, y - 22]]);
};

const hills = (p: Pen, sky: string): void => {
  p.box(8, 10, 144, 100, 4, sky);
  p.path([[8, 86], [46, 62], [82, 84], [118, 68], [152, 88], [152, 110], [8, 110]], p.fill(2, 0.65), true);
  for (const [x, y, r] of [[96, 34, 10], [110, 28, 13], [124, 36, 9]] as const) p.disc(x, y, r, p.grey);
};

const screen = (p: Pen, x: number, y: number, w: number, h: number): void => {
  p.box(x, y, w, h, 5, p.grey);
  p.box(x + 5, y + 5, w - 10, h - 10, 2, p.fill(0, 0.3));
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  lamp: (p) => {
    p.box(24, 40, 72, 36, 6, p.grey);
    p.path([[60, 76], [60, 98]]);
    p.box(40, 98, 40, 8, 3, p.grey);
    p.path([[96, 46], [144, 34], [144, 82], [96, 70]], p.fill(3, 0.35), true);
  },
  lcd: (p) => {
    p.box(34, 14, 92, 92, 5, p.grey);
    p.box(44, 24, 72, 72, 3, p.fill(2, 0.2));
    for (let i = 0; i < 6; i++) p.path([[24, 26 + i * 13], [34, 26 + i * 13]]);
    for (let i = 0; i < 6; i++) p.path([[126, 26 + i * 13], [136, 26 + i * 13]]);
  },
  glasses: (p) => spectacles(p, 62, p.fill(5, 0.7)),
  diamond: (p) => {
    p.path([[46, 28], [114, 28], [138, 52], [80, 108], [22, 52]], p.fill(0, 0.25), true);
    p.path([[22, 52], [138, 52]]);
    p.path([[46, 28], [60, 52], [80, 108], [100, 52], [114, 28]]);
  },
  lake: (p) => {
    p.box(8, 10, 144, 100, 4, p.fill(0, 0.18));
    p.box(8, 62, 144, 48, 0, p.fill(0, 0.5));
    for (const [x, y] of [[26, 76], [70, 90], [108, 72]] as const) p.path([[x, y], [x + 26, y]]);
    p.disc(122, 34, 12, p.fill(3, 0.8));
  },
  skyNo: (p) => hills(p, p.fill(0, 0.15)),
  skyPol: (p) => hills(p, p.fill(0, 0.65)),
  cinema: (p) => spectacles(p, 62, p.grey),
  speaker: (p) => {
    p.box(46, 8, 68, 104, 5, p.grey);
    p.disc(80, 32, 11, p.fill(5, 0.6));
    p.disc(80, 78, 25, p.fill(5, 0.6));
    p.disc(80, 78, 9, p.grey);
  },
  fork: (p) => {
    p.path([[66, 10], [66, 62], [72, 72], [88, 72], [94, 62], [94, 10]]);
    p.box(76, 72, 8, 40, 3, p.grey);
  },
  radio: (p) => {
    p.box(18, 40, 124, 66, 10, p.grey);
    p.disc(52, 73, 22, p.fill(5, 0.3));
    p.disc(112, 68, 13, p.fill(3, 0.5));
    p.path([[104, 40], [136, 8]]);
  },
  phone: (p) => screen(p, 58, 8, 44, 104),
  monitor: (p) => {
    screen(p, 18, 14, 124, 74);
    p.box(74, 88, 12, 16, 1, p.grey);
    p.box(52, 104, 56, 7, 2, p.grey);
  },
  camera: (p) => {
    p.box(18, 34, 124, 70, 8, p.grey);
    p.box(30, 24, 30, 10, 2, p.grey);
    p.disc(90, 70, 28, p.fill(5, 0.7));
    p.disc(90, 70, 14, p.fill(0, 0.4));
  },
  eye: (p) => {
    p.path([[20, 60], [50, 36], [80, 30], [110, 36], [140, 60], [110, 82], [80, 88], [50, 82]], p.grey, true);
    p.disc(80, 59, 22, p.fill(3, 0.6));
    p.disc(80, 59, 10, p.fill(5, 0.9));
  },
  sun: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.8));
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      p.path([[80 + 38 * Math.cos(a), 60 + 38 * Math.sin(a)], [80 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)]]);
    }
  },
  clouds: (p) => hills(p, p.fill(0, 0.4)),
  fish: (p) => {
    p.path([[28, 60], [56, 40], [96, 38], [122, 60], [96, 82], [56, 80]], p.fill(2, 0.45), true);
    p.path([[122, 60], [146, 42], [146, 78]], p.fill(2, 0.45), true);
    p.disc(50, 54, 3, p.fill(5, 0.9));
  },
  laser: (p) => {
    p.box(18, 46, 100, 28, 6, p.grey);
    p.box(118, 52, 8, 16, 1, p.fill(5, 0.6));
    p.path([[126, 60], [154, 60]]);
  },
  prisma: (p) => {
    p.path([[80, 16], [132, 100], [28, 100]], p.fill(0, 0.2), true);
    p.path([[10, 70], [58, 58], [108, 66], [150, 80]]);
  },
  film: (p) => {
    p.box(24, 20, 70, 70, 3, p.fill(5, 0.35));
    p.box(62, 40, 70, 70, 3, p.fill(5, 0.35));
    for (let x = 32; x < 92; x += 12) p.path([[x, 24], [x, 38]]);
    for (let y = 92; y < 108; y += 6) p.path([[100, y], [126, y]]);
  },
  camfilter: (p) => {
    p.disc(80, 60, 48, p.fill(5, 0.6));
    p.disc(80, 60, 38, p.grey);
    p.disc(80, 60, 34, p.fill(0, 0.25));
    for (let k = 0; k < 24; k++) {
      const a = (k * Math.PI) / 12;
      p.path([[80 + 40 * Math.cos(a), 60 + 40 * Math.sin(a)], [80 + 46 * Math.cos(a), 60 + 46 * Math.sin(a)]]);
    }
  },
  watch: (p) => {
    p.box(58, 4, 44, 112, 8, p.grey);
    p.box(40, 30, 80, 60, 12, p.fill(5, 0.6));
    p.box(50, 42, 60, 36, 3, p.fill(2, 0.25));
    for (const x of [58, 72, 90]) p.box(x, 50, 9, 20, 1);
  },
  wetroad: (p) => {
    p.box(8, 10, 144, 100, 4, p.fill(3, 0.2));
    p.path([[60, 50], [100, 50], [150, 110], [10, 110]], p.fill(5, 0.45), true);
    p.disc(80, 34, 12, p.fill(3, 0.8));
    p.path([[80, 60], [80, 74]]);
    p.path([[80, 84], [80, 102]]);
  },
  window: (p) => {
    p.box(14, 14, 132, 96, 3, p.grey);
    p.box(24, 24, 112, 76, 2, p.fill(0, 0.25));
    p.path([[34, 92], [66, 32]]);
    p.path([[58, 92], [90, 32]]);
    p.box(96, 66, 26, 34, 2, p.fill(3, 0.4));
  },
  rope: (p) => {
    for (const x of [62, 86]) p.box(x, 8, 12, 104, 3, p.fill(3, 0.45));
    p.path([[6, 60], [22, 34], [40, 24], [60, 46], [80, 66], [100, 92], [120, 84], [140, 58], [154, 40]]);
  },
  antenna: (p) => {
    p.box(76, 20, 8, 96, 2, p.grey);
    p.path([[30, 32], [130, 32]]);
    for (let x = 40; x <= 120; x += 16) p.path([[x, 18], [x, 46]]);
  },
  bee: (p) => {
    p.disc(62, 40, 22, p.fill(0, 0.2));
    p.disc(92, 34, 24, p.fill(0, 0.2));
    p.path([[40, 74], [58, 56], [100, 56], [120, 74], [100, 92], [58, 92]], p.fill(3, 0.8), true);
    for (const x of [72, 90]) p.path([[x, 56], [x, 92]]);
    p.disc(34, 68, 14, p.fill(5, 0.7));
    p.path([[30, 56], [20, 40]]);
  },
  stress: (p) => {
    p.path([[20, 90], [30, 40], [130, 28], [142, 78]], p.fill(4, 0.3), true);
    for (const [r, c] of [[26, 0], [18, 2], [10, 3]] as const) p.disc(78, 60, r, p.fill(c, 0.45));
  },
  projector: (p) => {
    p.box(18, 40, 110, 58, 8, p.grey);
    p.disc(100, 69, 20, p.fill(5, 0.7));
    p.box(128, 44, 12, 50, 2, p.fill(0, 0.35));
    for (let x = 30; x < 70; x += 9) p.path([[x, 52], [x, 86]]);
  },
  glassstack: (p) => {
    for (let k = 0; k < 5; k++) p.path([[30, 40 + k * 14], [60, 22 + k * 14], [134, 22 + k * 14], [104, 40 + k * 14]], p.fill(0, 0.22), true);
  },
};
