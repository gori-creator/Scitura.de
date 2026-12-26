/**
 * Gezeichnete Ersatzgrafiken auf 160 × 120 (Gegenstände erkennbar, keine Figuren).
 * Für die Personenfotos steht ein Widerstand als Ersatzschaltbild des Körpers.
 */
import type { ImageKey } from './tiles';

export interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const coil = (p: Pen, x: number, y: number, n: number): void => {
  for (let i = 0; i < n; i++) p.path([[x + i * 9, y - 18], [x + i * 9 + 7, y + 18]]);
};
const plate = (p: Pen, f: string): void => p.box(64, 12, 32, 96, 3, f);
const bulbShape = (p: Pen, f: string): void => {
  p.disc(80, 48, 30, f);
  p.box(68, 76, 24, 22, 4, p.grey);
  p.path([[70, 102], [90, 102]]);
  p.path([[70, 52], [76, 62], [82, 46], [90, 56]]);
};
const socketFace = (p: Pen, x: number, y: number): void => {
  p.disc(x, y, 24);
  p.disc(x - 9, y, 3.5, p.grey);
  p.disc(x + 9, y, 3.5, p.grey);
  p.path([[x, y - 24], [x, y - 16]]);
  p.path([[x, y + 16], [x, y + 24]]);
};
const module = (p: Pen, x: number, f: string): void => {
  p.box(x, 22, 34, 76, 4, p.grey);
  p.box(x + 9, 46, 16, 24, 3, f);
  p.path([[x + 17, 12], [x + 17, 22]]);
  p.path([[x + 17, 98], [x + 17, 108]]);
};
const body = (p: Pen): void => {
  p.path([[80, 8], [80, 32]]);
  p.box(66, 32, 28, 56, 3, p.fill(3, 0.3));
  p.path([[80, 88], [80, 108]]);
  p.path([[62, 108], [98, 108]]);
};
const battery = (p: Pen, x: number, w: number, f: string): void => {
  p.box(x, 30, w, 76, 8, f);
  p.box(x + 8, 20, 12, 10, 2, p.grey);
  p.box(x + w - 20, 20, 12, 10, 2, p.grey);
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  bulb: (p) => bulbShape(p, p.fill(3, 0.4)),
  led: (p) => bulbShape(p, p.fill(0, 0.2)),
  strip: (p) => {
    p.box(8, 46, 144, 30, 8, p.grey);
    for (let i = 0; i < 4; i++) p.disc(40 + i * 30, 61, 10);
    p.box(14, 54, 10, 14, 2, p.fill(1, 0.6));
  },
  sparrow: (p) => {
    p.disc(76, 62, 22, p.fill(3, 0.5));
    p.disc(100, 44, 14, p.fill(3, 0.5));
    p.path([[112, 42], [126, 46], [112, 50]], p.fill(3, 0.9), true);
    p.path([[56, 60], [28, 48], [58, 76]], p.fill(3, 0.5), true);
    p.path([[72, 84], [72, 96]]);
    p.path([[86, 84], [86, 96]]);
    p.path([[10, 96], [150, 96]]);
  },
  stork: (p) => {
    p.disc(78, 56, 24, p.grey);
    p.path([[94, 42], [104, 22], [116, 20]]);
    p.disc(118, 20, 8, p.grey);
    p.path([[124, 20], [150, 30]]);
    p.path([[70, 80], [66, 112]]);
    p.path([[88, 80], [92, 112]]);
    p.path([[56, 54], [30, 80], [66, 70]], p.fill(0, 0.4), true);
  },
  kite: (p) => {
    p.path([[80, 6], [112, 44], [80, 90], [48, 44]], p.fill(1, 0.5), true);
    p.path([[80, 6], [80, 90]]);
    p.path([[48, 44], [112, 44]]);
    p.path([[80, 90], [66, 100], [90, 108], [74, 118]]);
  },
  lineSky: (p) => {
    for (const y of [40, 64]) p.path([[0, y], [80, y + 10], [160, y]]);
    p.path([[18, 24], [18, 112]]);
    p.path([[142, 24], [142, 112]]);
  },
  scrapyard: (p) => {
    p.path([[10, 104], [42, 66], [62, 90], [88, 52], [116, 92], [132, 74], [150, 104]], p.grey, true);
    p.path([[6, 104], [154, 104]]);
  },
  utilityRoom: (p) => {
    p.box(8, 12, 144, 96, 4, p.fill(0, 0.1));
    p.path([[8, 92], [152, 92]]);
    p.box(100, 24, 36, 30, 3, p.fill(0, 0.2));
  },
  kettle: (p) => {
    p.path([[52, 100], [58, 40], [102, 40], [108, 100]], p.grey, true);
    p.path([[104, 52], [130, 56], [126, 88], [106, 90]]);
    p.path([[58, 44], [36, 34], [56, 58]]);
    p.box(46, 100, 68, 10, 4, p.fill(0, 0.5));
  },
  dryer: (p) => {
    p.disc(70, 46, 28, p.fill(4, 0.4));
    p.box(20, 36, 32, 20, 3, p.grey);
    p.box(70, 64, 22, 48, 8, p.grey);
  },
  toaster: (p) => {
    p.box(34, 46, 92, 56, 14, p.grey);
    p.box(52, 36, 22, 16, 3, p.fill(3, 0.6));
    p.box(86, 36, 22, 16, 3, p.fill(3, 0.6));
    p.path([[126, 66], [136, 66], [136, 80]]);
  },
  heater: (p) => {
    p.box(46, 22, 68, 84, 14, p.grey);
    for (let y = 40; y <= 82; y += 14) p.path([[58, y], [102, y]]);
  },
  charger: (p) => {
    p.box(24, 40, 40, 44, 8, p.grey);
    p.path([[14, 52], [24, 52]]);
    p.path([[14, 72], [24, 72]]);
    p.path([[64, 62], [90, 62], [90, 92], [104, 92]]);
    p.box(104, 30, 32, 72, 6, p.fill(0, 0.35));
  },
  grip: body,
  stand: body,
  crane: (p) => {
    p.path([[34, 110], [34, 20], [50, 20], [50, 110]]);
    p.path([[34, 90], [50, 70], [34, 50], [50, 30]]);
    p.path([[20, 20], [140, 20]]);
    p.path([[122, 20], [122, 66]]);
    p.box(102, 66, 40, 12, 3, p.grey);
  },
  liftMagnet: (p) => {
    p.path([[80, 10], [44, 62]]);
    p.path([[80, 10], [116, 62]]);
    p.box(30, 62, 100, 28, 8, p.grey);
    p.box(44, 90, 72, 8, 2, p.fill(0, 0.5));
  },
  washer: (p) => {
    p.box(42, 14, 76, 96, 8, p.grey);
    p.disc(80, 68, 26, p.fill(0, 0.35));
    p.path([[48, 34], [112, 34]]);
    p.disc(62, 24, 4);
  },
  key: (p) => {
    p.disc(80, 30, 18, p.fill(3, 0.45));
    p.disc(80, 30, 7);
    p.box(75, 48, 10, 62, 2, p.fill(3, 0.45));
    p.box(85, 92, 14, 7, 1, p.fill(3, 0.45));
    p.box(85, 104, 10, 6, 1, p.fill(3, 0.45));
  },
  copper: (p) => plate(p, p.fill(3, 0.6)),
  nickel: (p) => plate(p, p.fill(2, 0.25)),
  silver: (p) => plate(p, p.grey),
  beaker: (p) => {
    p.box(44, 52, 72, 56, 4, p.fill(0, 0.3));
    p.path([[40, 16], [46, 22], [44, 108], [116, 108], [116, 18]]);
  },
  iron: (p) => {
    p.path([[24, 86], [140, 86], [138, 62], [96, 48], [60, 52]], p.fill(0, 0.3), true);
    p.path([[60, 52], [66, 30], [116, 30], [124, 56]]);
    p.path([[24, 92], [140, 92]]);
  },
  motor: (p) => {
    p.box(62, 40, 70, 44, 10, p.grey);
    p.path([[62, 62], [40, 62]]);
    p.box(30, 24, 14, 76, 7, p.fill(1, 0.5));
    p.path([[132, 50], [150, 46]]);
    p.path([[132, 74], [150, 78]]);
  },
  bell: (p) => {
    p.disc(70, 46, 34, p.fill(3, 0.55));
    p.disc(70, 46, 5);
    p.box(52, 80, 40, 30, 4, p.grey);
    p.path([[92, 90], [112, 70]]);
    p.disc(114, 66, 7, p.grey);
  },
  clip: (p) => {
    p.box(30, 40, 100, 40, 20);
    p.box(44, 48, 72, 24, 12);
  },
  battery: (p) => battery(p, 48, 64, p.grey),
  carbattery: (p) => battery(p, 24, 112, p.grey),
  supply: (p) => {
    p.box(22, 26, 116, 82, 6, p.grey);
    p.box(70, 38, 54, 24, 3, p.fill(2, 0.3));
    p.disc(44, 52, 12);
    p.disc(84, 86, 6, p.fill(1, 0.7));
    p.disc(108, 86, 6, p.grey);
  },
  spoon: (p) => {
    p.disc(36, 60, 20, p.grey);
    p.box(54, 56, 92, 8, 4, p.grey);
  },
  nail: (p) => {
    p.path([[36, 30], [52, 14]]);
    p.path([[44, 22], [126, 102], [118, 100], [40, 26]], p.grey, true);
  },
  coil: (p) => {
    p.box(22, 46, 116, 28, 4, p.fill(3, 0.45));
    coil(p, 34, 60, 11);
    p.path([[22, 60], [6, 86]]);
    p.path([[138, 60], [154, 86]]);
  },
  fridge: (p) => {
    p.box(48, 8, 64, 104, 6, p.grey);
    p.path([[48, 44], [112, 44]]);
    p.path([[102, 20], [102, 36]]);
    p.path([[102, 54], [102, 76]]);
  },
  mast: (p) => {
    p.path([[62, 112], [76, 10], [84, 10], [98, 112]]);
    p.path([[62, 112], [94, 82], [68, 68], [88, 46], [73, 34], [84, 10]]);
    for (const y of [30, 52]) p.path([[40, y], [120, y]]);
  },
  cable: (p) => {
    p.box(8, 46, 92, 30, 8, p.grey);
    for (let i = 0; i < 5; i++) p.path([[100, 50 + i * 6], [152, 40 + i * 11]]);
  },
  torch: (p) => {
    p.box(16, 46, 92, 28, 6, p.grey);
    p.box(108, 38, 30, 44, 6, p.grey);
    p.path([[142, 44], [156, 34]]);
    p.path([[142, 60], [158, 60]]);
    p.path([[142, 76], [156, 86]]);
  },
  fusebox: (p) => {
    p.box(16, 14, 128, 92, 6, p.grey);
    for (let i = 0; i < 6; i++) {
      p.box(26 + i * 19, 36, 15, 48, 2);
      p.box(30 + i * 19, 48, 7, 14, 2, p.fill(0, 0.6));
    }
  },
  breaker: (p) => module(p, 63, p.fill(0, 0.6)),
  rcd: (p) => {
    module(p, 46, p.fill(0, 0.6));
    module(p, 80, p.grey);
    p.box(92, 30, 10, 10, 2, p.fill(1, 0.7));
  },
  cartridge: (p) => {
    p.box(36, 44, 88, 32, 4, p.fill(2, 0.12));
    p.box(20, 42, 20, 36, 4, p.grey);
    p.box(120, 42, 20, 36, 4, p.grey);
    p.path([[40, 60], [120, 60]]);
  },
  socket: (p) => {
    p.box(36, 16, 88, 88, 10, p.grey);
    socketFace(p, 80, 60);
  },
  earthplug: (p) => {
    p.disc(70, 60, 34, p.grey);
    p.box(100, 44, 30, 8, 3, p.fill(3, 0.6));
    p.box(100, 68, 30, 8, 3, p.fill(3, 0.6));
    p.path([[46, 28], [94, 28]]);
    p.path([[36, 60], [8, 60], [8, 110]]);
  },
  meter: (p) => {
    p.box(40, 10, 80, 100, 8, p.grey);
    p.box(52, 26, 56, 26, 3, p.fill(2, 0.3));
    p.disc(80, 78, 10);
  },
  door: (p) => {
    p.box(58, 8, 34, 104, 3, p.grey);
    p.box(66, 40, 18, 40, 2, p.fill(0, 0.35));
    p.path([[92, 60], [120, 60], [120, 110]]);
  },
  tap: (p) => {
    p.path([[44, 108], [44, 40], [60, 28], [112, 28], [122, 40], [122, 56], [106, 56], [106, 46], [64, 46], [64, 108]], p.grey, true);
    p.box(46, 12, 18, 16, 4, p.grey);
  },
  immersion: (p) => {
    p.box(60, 8, 40, 30, 8, p.grey);
    p.path([[70, 38], [70, 90], [78, 102], [90, 90], [90, 38]]);
    p.path([[78, 38], [78, 78], [84, 86], [82, 38]]);
  },
};
