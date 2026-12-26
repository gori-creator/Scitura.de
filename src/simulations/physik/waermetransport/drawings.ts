/** Gezeichnete Ersatzgrafiken auf 160 × 120 (Gegenstände erkennbar, keine Figuren). */
import type { ImageKey } from './tiles';

export interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const mug = (p: Pen, f: string): void => {
  p.box(46, 40, 56, 66, 8, f);
  p.path([[102, 54], [122, 58], [122, 80], [102, 86]]);
};
const steam = (p: Pen, x: number): void => p.path([[x, 34], [x - 5, 26], [x + 5, 16], [x, 8]]);
const flame = (p: Pen, x: number, y: number, s: number): void =>
  p.path(
    [
      [x - 8 * s, y],
      [x - 10 * s, y - 14 * s],
      [x, y - 32 * s],
      [x + 10 * s, y - 14 * s],
      [x + 8 * s, y],
    ],
    p.fill(1, 0.6),
    true,
  );
const cube = (p: Pen, f: string): void => {
  p.path([[44, 44], [98, 44], [98, 98], [44, 98]], f, true);
  p.path([[44, 44], [66, 24], [120, 24], [98, 44]], f, true);
  p.path([[98, 44], [120, 24], [120, 78], [98, 98]], f, true);
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  cup: (p) => {
    mug(p, p.grey);
    steam(p, 62);
    steam(p, 82);
  },
  copperRod: (p) => p.box(10, 52, 140, 16, 6, p.fill(3, 0.6)),
  flask: (p) => {
    p.box(58, 28, 44, 82, 10, p.fill(2, 0.5));
    p.box(66, 10, 28, 18, 4, p.grey);
  },
  winter: (p) => {
    p.path([[0, 90], [50, 72], [100, 88], [160, 76], [160, 120], [0, 120]], p.grey, true);
    p.path([[40, 80], [40, 40]]);
    p.path([[40, 56], [26, 42]]);
    p.path([[40, 50], [56, 34]]);
    for (const [x, y] of [[80, 20], [110, 44], [130, 18], [96, 60]] as const) p.disc(x, y, 2.5);
  },
  roof: (p) => {
    p.path([[10, 100], [80, 40], [150, 100]], p.fill(3, 0.45), true);
    p.path([[92, 54], [134, 90], [126, 98], [84, 62]], p.fill(0, 0.55), true);
    p.disc(28, 26, 12, p.fill(3, 0.8));
  },
  cupLid: (p) => {
    mug(p, p.fill(0, 0.4));
    p.box(42, 30, 64, 10, 4, p.grey);
  },
  cupDouble: (p) => {
    p.box(46, 36, 68, 72, 10, p.grey);
    p.box(56, 46, 48, 54, 6, p.fill(3, 0.5));
  },
  room: (p) => {
    p.box(8, 14, 144, 92, 4, p.fill(3, 0.2));
    p.box(20, 66, 60, 30, 8, p.grey);
    p.box(112, 30, 24, 16, 4, p.fill(3, 0.6));
    p.path([[124, 46], [124, 96]]);
  },
  pot: (p) => {
    p.box(40, 50, 80, 50, 6, p.fill(0, 0.25));
    p.box(36, 42, 88, 8, 4, p.grey);
    p.disc(80, 36, 6, p.grey);
    p.box(34, 104, 92, 10, 4, p.grey);
  },
  thermal: (p) => {
    p.box(50, 12, 60, 96, 10, p.grey);
    p.disc(80, 34, 13, p.fill(3, 0.8));
    p.box(62, 50, 36, 50, 12, p.fill(1, 0.75));
  },
  spoon: (p) => {
    p.path([[58, 66], [150, 58], [150, 66], [58, 74]], p.grey, true);
    p.g.beginPath();
    p.g.ellipse(36, 68, 26, 17, 0, 0, Math.PI * 2);
    p.g.fillStyle = p.grey;
    p.g.fill();
    p.g.stroke();
  },
  pan: (p) => {
    p.disc(66, 60, 44, p.grey);
    p.disc(66, 60, 34);
    p.box(108, 54, 48, 12, 5, p.grey);
    p.box(52, 50, 26, 18, 4, p.fill(3, 0.7));
  },
  ice: (p) => cube(p, p.fill(0, 0.2)),
  cubeWood: (p) => {
    cube(p, p.fill(3, 0.45));
    p.path([[50, 56], [92, 56]]);
    p.path([[50, 70], [92, 74]]);
    p.path([[50, 86], [92, 84]]);
  },
  cubeIron: (p) => cube(p, p.grey),
  cubeFoam: (p) => {
    cube(p, p.fill(5, 0.1));
    for (let y = 52; y < 96; y += 12) for (let x = 52; x < 94; x += 12) p.disc(x, y, 2);
  },
  coast: (p) => {
    p.path([[0, 60], [160, 60], [160, 120], [0, 120]], p.fill(0, 0.45), true);
    p.path([[0, 60], [60, 66], [96, 120], [0, 120]], p.fill(3, 0.45), true);
    p.disc(128, 26, 11, p.fill(3, 0.8));
  },
  sun: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.8));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + 38 * Math.cos(a), 60 + 38 * Math.sin(a)], [80 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)]]);
    }
  },
  cap: (p) => {
    p.path([[40, 78], [46, 44], [64, 26], [80, 22], [96, 26], [114, 44], [120, 78]], p.fill(0, 0.4), true);
    p.box(36, 76, 88, 24, 8, p.fill(0, 0.6));
    for (let x = 46; x < 118; x += 10) p.path([[x, 80], [x, 96]]);
  },
  balloon: (p) => {
    p.disc(80, 46, 36, p.fill(1, 0.45));
    p.path([[56, 72], [72, 92]]);
    p.path([[104, 72], [88, 92]]);
    p.box(68, 94, 24, 18, 3, p.fill(3, 0.7));
  },
  brickwall: (p) => {
    for (let r = 0; r < 6; r++) for (let c = -1; c < 4; c++) p.box(10 + c * 40 + (r % 2) * 20, 10 + r * 17, 38, 15, 1, p.fill(3, 0.5));
  },
  window: (p) => {
    p.box(30, 12, 100, 96, 4, p.grey);
    p.box(38, 20, 38, 80, 2, p.fill(0, 0.3));
    p.box(84, 20, 38, 80, 2, p.fill(0, 0.3));
  },
  fanheater: (p) => {
    p.box(36, 26, 88, 80, 20, p.grey);
    p.disc(80, 62, 28);
    for (let y = 46; y <= 78; y += 8) p.path([[60, y], [100, y]]);
  },
  styrocup: (p) => p.path([[52, 24], [108, 24], [98, 108], [62, 108]], p.fill(5, 0.15), true),
  penguin: (p) => {
    p.g.beginPath();
    p.g.ellipse(80, 66, 28, 46, 0, 0, Math.PI * 2);
    p.g.fillStyle = p.grey;
    p.g.fill();
    p.g.stroke();
    p.g.beginPath();
    p.g.ellipse(80, 74, 17, 34, 0, 0, Math.PI * 2);
    p.g.fillStyle = p.fill(5, 0.15);
    p.g.fill();
    p.g.stroke();
    p.path([[92, 30], [112, 36], [94, 40]], p.fill(3, 0.8), true);
    p.disc(86, 30, 2.5);
  },
  kettle: (p) => {
    p.path([[50, 36], [104, 36], [112, 104], [42, 104]], p.grey, true);
    p.path([[104, 42], [132, 52], [128, 86], [110, 88]]);
    p.path([[50, 40], [30, 30], [46, 56]], p.grey, true);
    p.box(58, 26, 38, 10, 4, p.grey);
  },
  house: (p) => {
    p.path([[20, 58], [80, 16], [140, 58]], p.fill(1, 0.4), true);
    p.box(32, 58, 96, 50, 2, p.grey);
    p.box(70, 74, 20, 34, 2, p.fill(3, 0.7));
    p.box(42, 68, 18, 16, 2, p.fill(0, 0.4));
    p.box(100, 68, 18, 16, 2, p.fill(0, 0.4));
  },
  iron: (p) => {
    p.path([[14, 92], [60, 56], [132, 56], [140, 92]], p.fill(0, 0.4), true);
    p.path([[64, 56], [72, 32], [120, 32], [128, 56]]);
    p.box(12, 92, 132, 10, 4, p.grey);
  },
  candle: (p) => {
    p.box(66, 56, 28, 54, 4, p.fill(3, 0.2));
    p.path([[80, 56], [80, 48]]);
    flame(p, 80, 48, 1);
  },
  radiator: (p) => {
    for (let i = 0; i < 7; i++) p.box(24 + i * 16, 28, 12, 70, 6, p.grey);
    p.path([[20, 40], [140, 40]]);
    p.path([[20, 88], [140, 88]]);
    p.path([[30, 98], [30, 112]]);
    p.path([[130, 98], [130, 112]]);
  },
  blanket: (p) => {
    p.box(22, 66, 116, 34, 10, p.fill(1, 0.35));
    p.box(30, 44, 100, 26, 10, p.fill(1, 0.45));
    for (let x = 36; x < 130; x += 12) p.path([[x, 100], [x, 108]]);
  },
  sweater: (p) => {
    p.path(
      [[60, 20], [100, 20], [144, 48], [132, 68], [114, 58], [114, 106], [46, 106], [46, 58], [28, 68], [16, 48]],
      p.fill(2, 0.4),
      true,
    );
    p.path([[68, 20], [80, 30], [92, 20]]);
  },
  rescue: (p) => {
    p.path([[20, 30], [112, 18], [146, 84], [52, 104]], p.fill(3, 0.6), true);
    p.path([[40, 44], [80, 60], [70, 90]]);
    p.path([[112, 18], [96, 54], [130, 76]]);
  },
  campfire: (p) => {
    flame(p, 64, 90, 1.3);
    flame(p, 84, 90, 1.9);
    flame(p, 102, 90, 1.2);
    p.path([[36, 92], [126, 108], [124, 116], [34, 100]], p.fill(3, 0.6), true);
    p.path([[126, 92], [34, 108], [36, 116], [128, 100]], p.fill(3, 0.6), true);
  },
  insulation: (p) => {
    p.box(18, 20, 58, 86, 3, p.fill(5, 0.15));
    for (let y = 30; y < 100; y += 10) for (let x = 26; x < 72; x += 10) p.disc(x, y, 2);
    p.box(84, 34, 58, 72, 14, p.fill(3, 0.4));
    for (let y = 46; y < 100; y += 12) p.path([[90, y], [110, y - 6], [136, y + 2]]);
  },
  woodspoon: (p) => {
    p.path([[52, 62], [150, 54], [150, 66], [52, 74]], p.fill(3, 0.5), true);
    p.g.beginPath();
    p.g.ellipse(34, 68, 24, 18, 0, 0, Math.PI * 2);
    p.g.fillStyle = p.fill(3, 0.5);
    p.g.fill();
    p.g.stroke();
  },
  heatsink: (p) => {
    p.box(24, 86, 112, 16, 2, p.grey);
    for (let i = 0; i < 9; i++) p.box(28 + i * 12, 28, 6, 58, 1, p.grey);
  },
  thermohouse: (p) => {
    p.box(0, 0, 160, 120, 0, p.fill(0, 0.45));
    p.path([[24, 58], [80, 20], [136, 58]], p.fill(3, 0.5), true);
    p.box(34, 58, 92, 48, 2, p.fill(1, 0.45));
    p.box(46, 68, 22, 20, 2, p.fill(3, 0.9));
    p.box(92, 68, 22, 20, 2, p.fill(3, 0.9));
  },
  bottle: (p) => {
    p.box(46, 34, 68, 76, 18, p.fill(1, 0.45));
    p.box(68, 14, 24, 20, 3, p.grey);
    for (let y = 56; y < 100; y += 12) p.path([[56, y], [104, y]]);
  },
};
