/** Ersatzzeichnungen für die Fotos (Feld 160 × 120), nur solange ein Foto fehlt. */
export type Pts = [number, number][];

export interface Pen {
  box(x: number, y: number, w: number, h: number, r?: number, color?: string): void;
  disc(x: number, y: number, r: number, color?: string): void;
  oval(x: number, y: number, rx: number, ry: number, color?: string): void;
  arc(x: number, y: number, r: number, a0: number, a1: number): void;
  path(pts: Pts, color?: string, close?: boolean): void;
  line(...pts: Pts): void;
  /** Reihenfarbe mit Deckkraft */
  fill(series: number, alpha?: number): string;
  grey: string;
}

const curve = (x0: number, x1: number, f: (u: number) => number, n = 24): Pts => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, f(-1 + (2 * i) / n)]);
const mountain = (p: Pen, color: string) => {
  p.path([[8, 104], [52, 40], [70, 62], [102, 20], [152, 104]], color, true);
  p.path([[89, 37], [102, 20], [114, 40], [104, 36], [98, 44]], p.grey, true);
};
const rings = (p: Pen, x: number, y: number) => {
  [58, 42, 27, 13].forEach((r, i) => p.oval(x + i * 3, y - i * 5, r, r * 0.55, p.fill(2, 0.2 + i * 0.12)));
};

export const DRAWINGS = {
  berg: (p: Pen) => mountain(p, p.fill(0, 0.35)),
  huegel: (p: Pen) => {
    p.path([...curve(8, 152, (u) => 96 - 34 * (1 - u * u)), [152, 108], [8, 108]], p.fill(2), true);
    p.disc(124, 30, 14, p.fill(3));
  },
  kompass: (p: Pen) => {
    p.disc(80, 62, 46, p.grey);
    p.disc(80, 62, 38);
    p.path([[80, 26], [91, 62], [69, 62]], p.fill(1, 0.8), true);
    p.path([[80, 98], [91, 62], [69, 62]], p.fill(0, 0.5), true);
  },
  zelt: (p: Pen) => {
    p.path([[18, 100], [72, 26], [126, 100]], p.fill(3), true);
    p.path([[72, 26], [144, 90], [126, 100]], p.fill(3, 0.25), true);
    p.path([[56, 100], [72, 62], [88, 100]], p.grey, true);
  },
  dose: (p: Pen) => {
    p.path([[46, 30], [46, 92]], undefined);
    p.box(46, 30, 68, 64, 2, p.fill(0, 0.25));
    p.oval(80, 30, 34, 10, p.grey);
    p.oval(80, 94, 34, 10, p.fill(0, 0.25));
  },
  satellit: (p: Pen) => {
    p.box(66, 46, 28, 30, 3, p.grey);
    for (const x of [16, 106]) p.box(x, 50, 38, 22, 2, p.fill(0, 0.45));
    p.line([54, 61], [66, 61]);
    p.line([94, 61], [106, 61]);
    p.path([...curve(68, 92, (u) => 92 + 8 * (1 - u * u))], undefined);
    p.line([80, 76], [80, 96]);
  },
  schuessel: (p: Pen) => {
    p.path([...curve(34, 126, (u) => 40 + 48 * (1 - u * u))], p.fill(0, 0.2), true);
    p.oval(80, 40, 46, 11, p.grey);
    p.line([80, 40], [80, 22]);
    p.disc(80, 20, 4, p.fill(1, 0.8));
    p.path([[66, 108], [80, 88], [94, 108]], p.grey, true);
  },
  messbecher: (p: Pen) => {
    p.path([[48, 24], [54, 102], [108, 102], [114, 24]], p.fill(0, 0.12), false);
    p.path([[52, 66], [54, 102], [108, 102], [110, 66]], p.fill(0, 0.4), true);
    for (let y = 40; y < 100; y += 12) p.line([56, y], [68, y]);
  },
  notizblock: (p: Pen) => {
    p.box(42, 20, 76, 88, 4, p.grey);
    for (let x = 52; x <= 108; x += 14) p.disc(x, 20, 3);
    for (let y = 40; y <= 94; y += 13) p.line([52, y], [108, y]);
  },
  laptop: (p: Pen) => {
    p.box(36, 26, 88, 60, 4, p.fill(0, 0.2));
    p.path([[22, 100], [36, 86], [124, 86], [138, 100]], p.grey, true);
    p.line(...curve(46, 114, (u) => 70 - 26 * (1 - u * u)));
  },
  thermometer: (p: Pen) => {
    p.box(72, 14, 16, 78, 8, p.grey);
    p.disc(80, 96, 15, p.fill(1, 0.7));
    p.box(76, 50, 8, 40, 3, p.fill(1, 0.7));
    for (let y = 24; y < 80; y += 11) p.line([92, y], [102, y]);
  },
  lineal: (p: Pen) => {
    p.box(10, 48, 140, 28, 3, p.fill(3, 0.35));
    for (let x = 18; x <= 142; x += 8) p.line([x, 48], [x, x % 40 === 18 ? 64 : 57]);
  },
  ballon: (p: Pen) => {
    p.oval(80, 46, 34, 38, p.fill(1, 0.45));
    p.oval(80, 46, 14, 38, p.fill(3, 0.5));
    p.line([56, 74], [72, 96]);
    p.line([104, 74], [88, 96]);
    p.box(72, 96, 16, 13, 2, p.fill(3, 0.8));
  },
  relief: (p: Pen) => rings(p, 76, 84),
  pass: (p: Pen) => {
    // zwei Gipfel, dazwischen der Sattel mit Passweg
    p.path([[4, 100], [30, 40], [42, 28], [56, 46], [80, 70], [104, 44], [118, 22], [132, 40], [156, 100]], p.fill(0, 0.3), true);
    p.path([[34, 36], [42, 28], [50, 38], [44, 36], [40, 42]], p.grey, true);
    p.path([[110, 32], [118, 22], [126, 32], [120, 30], [115, 36]], p.grey, true);
    p.path([[60, 108], [76, 96], [68, 86], [82, 78], [80, 70]], undefined);
  },
  reitsattel: (p: Pen) => {
    p.path([[20, 52], [30, 38], [46, 46], [66, 62], [90, 62], [110, 46], [126, 30], [140, 46], [130, 68], [104, 80], [52, 80], [30, 70]], p.fill(3, 0.6), true);
    p.path([[62, 80], [94, 80], [86, 100], [70, 100]], p.fill(3, 0.35), true);
    p.line([78, 70], [78, 104]);
    p.arc(78, 110, 6, 0, Math.PI * 2);
  },
  terrassen: (p: Pen) => {
    for (let i = 0; i < 5; i++) p.path([...curve(10 + i * 8, 150 - i * 10, (u) => 100 - i * 17 - 8 * (1 - u * u)), [150 - i * 10, 108 - i * 17], [10 + i * 8, 108 - i * 17]], p.fill(2, i % 2 ? 0.3 : 0.55), true);
  },
  vulkan: (p: Pen) => {
    p.path([[8, 104], [62, 34], [70, 42], [90, 42], [98, 34], [152, 104]], p.fill(1, 0.3), true);
    p.oval(80, 36, 18, 6, p.grey);
  },
  halfpipe: (p: Pen) => {
    p.path([[10, 36], [30, 36], ...curve(30, 130, (u) => 36 + 58 * Math.sqrt(Math.max(0, 1 - u * u))), [130, 36], [150, 36], [150, 106], [10, 106]], p.fill(0, 0.25), true);
    p.line([30, 36], [30, 24]);
    p.line([130, 36], [130, 24]);
  },
  trichter: (p: Pen) => {
    p.path([[30, 28], [130, 28], [88, 76], [88, 106], [72, 106], [72, 76]], p.fill(0, 0.3), true);
    p.oval(80, 28, 50, 9, p.grey);
  },
  duene: (p: Pen) => {
    p.path([[4, 100], [60, 60], [96, 42], [110, 70], [156, 100]], p.fill(3, 0.5), true);
    p.path([[96, 42], [110, 70], [156, 100], [120, 100], [98, 74]], p.fill(3, 0.8), true);
    p.disc(34, 30, 11, p.fill(3, 0.7));
  },
  wanderschuhe: (p: Pen) => {
    p.path([[30, 40], [58, 38], [64, 60], [110, 68], [130, 78], [130, 90], [30, 90]], p.fill(3, 0.6), true);
    p.box(28, 90, 104, 10, 3, p.grey);
    for (let i = 0; i < 4; i++) p.line([60 + i * 9, 58 + i * 3], [70 + i * 9, 52 + i * 3]);
  },
  pavillon: (p: Pen) => {
    p.path([[14, 24], [80, 52], [146, 24], [126, 56], [80, 40], [34, 56]], p.fill(0, 0.4), true);
    for (const [x, y] of [[34, 56], [80, 52], [126, 56]] as const) p.line([x, y], [x, 104]);
    p.line([10, 104], [150, 104]);
  },
  schale: (p: Pen) => {
    p.path([...curve(24, 136, (u) => 46 + 46 * (1 - u * u))], p.fill(3, 0.5), true);
    p.oval(80, 46, 56, 13, p.grey);
  },
} as const;
