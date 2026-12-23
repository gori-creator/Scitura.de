/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  apfel: 'apfel.webp',
  orange: 'orange.webp',
  zitrone: 'zitrone.webp',
  waage: 'digitalwaage.webp',
  messschieber: 'messschieber.webp',
  lineal: 'lineal.webp',
  stadtraster: 'stadtraster.webp',
  taxi: 'taxi.webp',
  kartons: 'umzugskartons.webp',
  regal: 'buecherregal.webp',
  kinokarte: 'kinokarte.webp',
  popcorn: 'popcorn.webp',
  karteikasten: 'karteikasten.webp',
  obstschale: 'obstschale.webp',
  laptop: 'laptop.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else draw(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string, turn?: number) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}
function draw(v: View, r: Rect, f: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    g,
    box: (x, y, w, h, c) => {
      roundRect(g, x, y, w, h, 4);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    oval: (x, y, rx, ry, c, turn = 0) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const leaf = (p: Pen, x: number, y: number): void => {
  p.path([
    [x, y + 16],
    [x + 3, y],
  ]);
  p.oval(x + 16, y + 3, 13, 6, p.fill(2, 0.55), -0.4);
};
const books = (p: Pen): void => {
  p.path([
    [12, 100],
    [148, 100],
  ]);
  [62, 52, 74, 46, 68, 40, 58].forEach((h, i) => p.box(18 + i * 18, 100 - h, 15, h, p.fill(i % 5, 0.45)));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  apfel: (p) => {
    p.oval(68, 68, 30, 36, p.fill(1, 0.5));
    p.oval(92, 68, 30, 36, p.fill(1, 0.5));
    leaf(p, 80, 20);
  },
  orange: (p) => {
    p.disc(80, 66, 42, p.fill(3, 0.55));
    for (const [x, y] of [
      [62, 50],
      [96, 58],
      [72, 82],
      [100, 84],
      [84, 44],
    ] as const)
      p.disc(x, y, 1.5);
    leaf(p, 80, 14);
  },
  zitrone: (p) => {
    // Glattes Oval mit zwei kurzen Spitzen
    const outline = Array.from({ length: 40 }, (_, i) => {
      const t = (i / 40) * Math.PI * 2;
      const tip = 1 + 0.16 * Math.abs(Math.cos(t)) ** 14;
      return [80 + 46 * tip * Math.cos(t), 68 + 31 * Math.sin(t)] as const;
    });
    p.path(outline, p.fill(2, 0.45), true);
    leaf(p, 92, 30);
  },
  waage: (p) => {
    p.box(30, 58, 100, 46, p.grey);
    p.oval(80, 48, 48, 10, p.fill(0, 0.3));
    p.box(56, 72, 48, 20, p.fill(0, 0.2));
  },
  messschieber: (p) => {
    p.box(16, 46, 128, 14, p.grey);
    for (let i = 0; i <= 20; i++)
      p.path([
        [28 + i * 5.5, 46],
        [28 + i * 5.5, i % 5 ? 51 : 55],
      ]);
    p.path(
      [
        [16, 46],
        [28, 46],
        [28, 100],
        [20, 90],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [66, 40],
        [96, 40],
        [96, 66],
        [78, 66],
        [78, 100],
        [66, 90],
      ],
      p.fill(0, 0.3),
      true,
    );
  },
  lineal: (p) => {
    p.box(10, 48, 140, 30, p.fill(3, 0.25));
    for (let i = 0; i <= 26; i++)
      p.path([
        [15 + i * 5, 48],
        [15 + i * 5, i % 5 ? 55 : 63],
      ]);
  },
  stadtraster: (p) => {
    for (let c = 0; c < 4; c++) for (let row = 0; row < 3; row++) p.box(14 + c * 35, 14 + row * 33, 26, 25, p.grey);
    p.path([
      [44, 108],
      [44, 46],
      [114, 46],
      [114, 12],
    ]);
    p.disc(44, 108, 5, p.fill(0, 0.8));
    p.disc(114, 12, 5, p.fill(1, 0.8));
  },
  taxi: (p) => {
    p.path(
      [
        [18, 84],
        [22, 66],
        [46, 62],
        [60, 42],
        [102, 42],
        [118, 62],
        [142, 66],
        [144, 84],
      ],
      p.fill(2, 0.5),
      true,
    );
    p.box(70, 30, 24, 12, p.fill(3, 0.6));
    p.disc(46, 86, 12, p.grey);
    p.disc(116, 86, 12, p.grey);
  },
  kartons: (p) => {
    p.box(14, 62, 62, 42, p.fill(3, 0.35));
    p.box(80, 72, 50, 32, p.fill(3, 0.25));
    p.box(34, 24, 40, 38, p.fill(3, 0.45));
    for (const [x, y, w] of [
      [14, 74, 62],
      [80, 82, 50],
      [34, 34, 40],
    ] as const)
      p.path([
        [x, y],
        [x + w, y],
      ]);
  },
  regal: books,
  kinokarte: (p) => {
    p.box(18, 36, 124, 54, p.fill(1, 0.3));
    p.path([
      [106, 36],
      [106, 44],
      [106, 56],
      [106, 62],
      [106, 74],
      [106, 90],
    ]);
    for (const y of [52, 66, 76])
      p.path([
        [34, y],
        [y === 52 ? 92 : 76, y],
      ]);
  },
  popcorn: (p) => {
    for (const [x, y] of [
      [58, 42],
      [74, 30],
      [90, 40],
      [104, 46],
      [68, 50],
      [86, 24],
    ] as const)
      p.disc(x, y, 11, p.fill(3, 0.25));
    p.path(
      [
        [46, 52],
        [114, 52],
        [104, 106],
        [56, 106],
      ],
      p.fill(1, 0.4),
      true,
    );
    p.path([
      [70, 52],
      [72, 106],
    ]);
    p.path([
      [92, 52],
      [89, 106],
    ]);
  },
  karteikasten: (p) => {
    [0, 1, 2, 3].forEach((i) => p.box(42 + i * 6, 22 + i * 9, 70, 40, p.fill(i % 3, 0.2)));
    p.box(30, 66, 100, 40, p.grey);
    p.box(66, 78, 28, 12, p.fill(0, 0.3));
  },
  obstschale: (p) => {
    p.disc(58, 52, 20, p.fill(1, 0.5));
    p.disc(98, 54, 20, p.fill(3, 0.55));
    p.oval(80, 40, 20, 12, p.fill(2, 0.5));
    p.path(
      [
        [26, 64],
        [134, 64],
        [118, 92],
        [96, 102],
        [64, 102],
        [42, 92],
      ],
      p.grey,
      true,
    );
  },
  laptop: (p) => {
    p.box(36, 24, 88, 58, p.fill(0, 0.2));
    p.path(
      [
        [22, 96],
        [36, 82],
        [124, 82],
        [138, 96],
      ],
      p.grey,
      true,
    );
  },
};
