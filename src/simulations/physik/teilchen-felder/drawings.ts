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

const coil = (p: Pen, x: number, y: number, n: number, h: number): void => {
  for (let k = 0; k < n; k++) p.box(x + k * 9, y, 7, h, 3, p.fill(3, 0.55));
};

const zylinder = (p: Pen, x: number, y: number): void => {
  p.box(x, y, 34, 40, 6, p.grey);
  p.path([[x, y + 6], [x + 17, y + 11], [x + 34, y + 6]]);
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  scope: (p) => {
    p.box(14, 18, 132, 84, 8, p.grey);
    p.box(22, 26, 84, 66, 4, p.fill(2, 0.25));
    p.path([[24, 60], [36, 36], [50, 60], [64, 84], [78, 60], [92, 36], [104, 60]]);
    for (const y of [36, 56, 76]) p.disc(126, y, 7, p.grey);
  },
  earth: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.55));
    p.path([[56, 34], [78, 30], [84, 46], [68, 52], [72, 70], [60, 82], [48, 60]], p.fill(2, 0.7), true);
    p.path([[96, 52], [116, 58], [108, 78], [94, 70]], p.fill(2, 0.7), true);
  },
  strahlrohr: (p) => {
    p.box(12, 50, 80, 20, 8, p.fill(5, 0.2));
    p.disc(122, 60, 30, p.fill(5, 0.2));
    p.box(22, 54, 18, 12, 2, p.fill(3, 0.6));
    p.path([[40, 60], [152, 60]]);
    for (const x of [6, 10]) p.path([[x, 55], [x + 6, 55]]);
  },
  netzgeraet: (p) => {
    p.box(18, 28, 124, 70, 6, p.grey);
    p.box(70, 40, 58, 24, 3, p.fill(0, 0.25));
    p.disc(42, 52, 12, p.fill(0, 0.5));
    p.disc(84, 82, 6, p.fill(1, 0.8));
    p.disc(108, 82, 6, p.grey);
  },
  teslameter: (p) => {
    p.box(30, 18, 52, 88, 8, p.grey);
    p.box(38, 28, 36, 26, 3, p.fill(2, 0.25));
    for (const y of [68, 82]) for (const x of [44, 56, 68]) p.disc(x, y, 4, p.grey);
    p.path([[56, 18], [56, 8], [108, 8], [108, 40], [122, 56], [122, 96]]);
    p.box(118, 92, 8, 22, 2, p.fill(3, 0.7));
  },
  kupferspule: (p) => {
    p.box(30, 40, 100, 40, 4, p.grey);
    coil(p, 40, 36, 9, 48);
    p.path([[40, 84], [30, 104]]);
    p.path([[118, 84], [130, 104]]);
  },
  fadenrohr: (p) => {
    p.disc(80, 52, 40, p.fill(5, 0.18));
    p.disc(80, 52, 49);
    p.disc(80, 52, 44);
    p.disc(80, 58, 20, undefined);
    p.box(72, 76, 16, 24, 2, p.grey);
    p.box(56, 100, 48, 10, 4, p.grey);
  },
  chlor: (p) => {
    p.path([[72, 110], [72, 42], [78, 32], [78, 10], [82, 10], [82, 32], [88, 42], [88, 110]], p.fill(2, 0.35), true);
  },
  graphit: (p) => {
    p.path([[24, 78], [40, 48], [74, 42], [104, 52], [136, 46], [142, 72], [112, 86], [60, 88]], p.fill(0, 0.2), true);
    p.path([[40, 64], [90, 58], [132, 62]]);
    p.path([[34, 76], [80, 72], [120, 76]]);
  },
  neon: (p) => {
    p.box(66, 12, 28, 96, 14, p.fill(1, 0.45));
    p.box(72, 6, 16, 8, 2, p.grey);
    p.box(72, 106, 16, 8, 2, p.grey);
  },
  uran: (p) => {
    zylinder(p, 30, 46);
    zylinder(p, 66, 30);
    zylinder(p, 92, 62);
  },
  wafer: (p) => {
    p.disc(80, 60, 48, p.fill(4, 0.3));
    for (let k = -2; k <= 2; k++) {
      p.path([[80 + k * 16, 22], [80 + k * 16, 98]]);
      p.path([[42, 60 + k * 16], [118, 60 + k * 16]]);
    }
  },
  kupfer: (p) => {
    for (const r of [40, 36, 32, 28]) p.disc(80, 62, r);
    p.path([[108, 34], [138, 18]]);
  },
  sonne: (p) => {
    p.disc(80, 60, 40, p.fill(3, 0.75));
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      p.path([[80 + 46 * Math.cos(a), 60 + 46 * Math.sin(a)], [80 + 56 * Math.cos(a), 60 + 56 * Math.sin(a)]]);
    }
  },
  ablenkroehre: (p) => {
    p.disc(92, 56, 46, p.fill(5, 0.18));
    p.box(10, 46, 44, 20, 6, p.grey);
    p.box(70, 34, 44, 6, 2, p.fill(1, 0.8));
    p.box(70, 74, 44, 6, 2, p.fill(0, 0.8));
    p.path([[54, 56], [70, 56], [100, 52], [132, 40]]);
    p.box(72, 102, 40, 10, 3, p.grey);
  },
  roehrentv: (p) => {
    p.box(22, 16, 116, 88, 10, p.grey);
    p.box(32, 26, 76, 66, 12, p.fill(0, 0.3));
    p.disc(122, 42, 7, p.grey);
    p.disc(122, 66, 7, p.grey);
    p.path([[40, 104], [32, 114]]);
    p.path([[120, 104], [128, 114]]);
  },
  millikan: (p) => {
    p.box(20, 92, 120, 14, 4, p.grey);
    p.box(34, 40, 46, 52, 6, p.fill(5, 0.2));
    p.box(40, 56, 34, 4, 1, p.fill(1, 0.8));
    p.box(40, 74, 34, 4, 1, p.fill(0, 0.8));
    p.path([[84, 62], [124, 46], [130, 58], [90, 74]], p.grey, true);
    p.box(100, 66, 12, 26, 2, p.grey);
  },
  zerstaeuber: (p) => {
    p.box(56, 58, 44, 50, 8, p.fill(3, 0.35));
    p.box(68, 40, 20, 18, 3, p.grey);
    p.path([[78, 40], [78, 30], [46, 30]]);
    p.disc(116, 46, 16, p.fill(1, 0.45));
    p.path([[88, 46], [100, 46]]);
    for (const [x, y] of [[30, 22], [22, 34], [34, 40], [14, 24]] as const) p.disc(x, y, 2.5, p.fill(3, 0.9));
  },
  zyklotron: (p) => {
    p.box(16, 96, 128, 12, 3, p.grey);
    p.box(36, 24, 88, 72, 18, p.fill(4, 0.3));
    p.disc(80, 60, 30, p.grey);
    p.disc(80, 60, 12, p.fill(3, 0.6));
    p.path([[110, 60], [152, 60]]);
  },
  pet: (p) => {
    p.disc(56, 58, 46, p.grey);
    p.disc(56, 58, 24, p.fill(0, 0.2));
    p.box(58, 68, 94, 12, 5, p.fill(5, 0.3));
    p.box(126, 80, 14, 30, 2, p.grey);
    p.box(30, 102, 54, 10, 3, p.grey);
  },
  drehzahl: (p) => {
    p.disc(62, 62, 42, p.grey);
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      p.path([[62 + 42 * Math.cos(a), 62 + 42 * Math.sin(a)], [62 + 50 * Math.cos(a), 62 + 50 * Math.sin(a)]]);
    }
    p.disc(62, 62, 10, p.fill(0, 0.3));
    p.box(116, 54, 24, 16, 3, p.fill(3, 0.7));
    p.path([[140, 62], [154, 62], [154, 108]]);
  },
  spektrometer: (p) => {
    p.box(14, 44, 132, 62, 6, p.grey);
    p.box(26, 56, 46, 26, 3, p.fill(0, 0.25));
    p.path([[32, 78], [40, 62], [46, 78], [56, 70], [64, 78]]);
    p.box(90, 24, 40, 20, 4, p.fill(4, 0.3));
    p.disc(110, 72, 14, p.fill(5, 0.3));
  },
  polarlicht: (p) => {
    for (let k = 0; k < 9; k++) p.path([[22 + k * 14, 18 + ((k * 7) % 13)], [28 + k * 14, 66 + ((k * 5) % 11)]]);
    p.path([[14, 40], [52, 26], [96, 44], [148, 22]]);
    p.path([[6, 114], [6, 94], [38, 76], [62, 92], [96, 70], [154, 100], [154, 114]], p.fill(0, 0.5), true);
  },
  ekg: (p) => {
    p.box(18, 20, 124, 82, 8, p.grey);
    p.box(28, 30, 104, 54, 3, p.fill(2, 0.2));
    p.path([[30, 60], [52, 60], [58, 52], [64, 68], [70, 36], [76, 76], [82, 60], [130, 60]]);
    for (const x of [46, 68, 90]) p.disc(x, 93, 4, p.fill(0, 0.6));
  },
};
