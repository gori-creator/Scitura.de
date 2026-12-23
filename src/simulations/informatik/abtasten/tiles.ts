/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  mikrofon: 'mikrofon.webp',
  kopfhoerer: 'kopfhoerer.webp',
  platte: 'schallplatte.webp',
  treppe: 'treppe.webp',
  digitalthermometer: 'digitalthermometer.webp',
  wecker: 'digitalwecker.webp',
  stimmgabel: 'stimmgabel.webp',
  lautsprecher: 'lautsprecher.webp',
  oszilloskop: 'oszilloskop.webp',
  thermometer: 'thermometer.webp',
  uhr: 'uhr.webp',
  stoppuhr: 'stoppuhr.webp',
  cd: 'cd.webp',
  laptop: 'laptop.webp',
  handy: 'handy.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Zeichenwerkzeug auf 160 × 120                                       */
/* ------------------------------------------------------------------ */

interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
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
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, Math.max(0, rad), 0, Math.PI * 2);
      paint(c);
    },
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  mikrofon: (p) => {
    p.box(62, 8, 36, 62, 18, p.fill(0));
    row(4, (i) =>
      p.path([
        [64, 22 + i * 11],
        [96, 22 + i * 11],
      ]),
    );
    p.path([
      [48, 52],
      [52, 74],
      [80, 86],
      [108, 74],
      [112, 52],
    ]);
    p.box(76, 86, 8, 20, 1, p.grey);
    p.box(54, 106, 52, 8, 3, p.grey);
  },
  kopfhoerer: (p) => {
    p.path([
      [34, 74],
      [36, 44],
      [54, 22],
      [80, 14],
      [106, 22],
      [124, 44],
      [126, 74],
    ]);
    p.box(22, 62, 24, 44, 9, p.fill(0));
    p.box(114, 62, 24, 44, 9, p.fill(0));
  },
  platte: (p) => {
    p.disc(74, 62, 50, p.fill(4, 0.35));
    row(4, (i) => p.disc(74, 62, 22 + i * 7));
    p.disc(74, 62, 14, p.fill(1));
    p.disc(74, 62, 2, p.grey);
    p.path([
      [144, 14],
      [140, 62],
      [112, 78],
    ]);
  },
  treppe: (p) =>
    p.path(
      [
        [14, 108],
        [14, 90],
        [40, 90],
        [40, 72],
        [66, 72],
        [66, 54],
        [92, 54],
        [92, 36],
        [118, 36],
        [118, 18],
        [146, 18],
        [146, 108],
      ],
      p.fill(3),
      true,
    ),
  digitalthermometer: (p) => {
    p.box(18, 40, 96, 32, 14, p.grey);
    p.box(32, 47, 44, 18, 3, p.fill(2));
    p.path([
      [40, 60],
      [46, 52],
    ]);
    p.path([
      [56, 60],
      [62, 52],
    ]);
    p.box(114, 50, 30, 12, 6, p.fill(1));
  },
  wecker: (p) => {
    p.box(16, 30, 128, 64, 10, p.grey);
    p.box(28, 42, 104, 40, 4, p.fill(4, 0.3));
    [40, 60, 92, 112].forEach((x) => p.box(x, 50, 12, 24, 2, p.fill(1)));
    p.disc(82, 56, 2, p.fill(1));
    p.disc(82, 68, 2, p.fill(1));
  },
  stimmgabel: (p) => {
    p.path([
      [58, 10],
      [58, 56],
      [68, 70],
      [92, 70],
      [102, 56],
      [102, 10],
    ]);
    p.box(76, 70, 8, 42, 3, p.fill(0));
  },
  lautsprecher: (p) => {
    p.box(46, 8, 68, 104, 6, p.grey);
    p.disc(80, 76, 26, p.fill(0));
    p.disc(80, 76, 9, p.fill(4));
    p.disc(80, 30, 12, p.fill(0));
  },
  oszilloskop: (p) => {
    p.box(12, 20, 136, 80, 8, p.grey);
    p.box(22, 30, 82, 60, 3, p.fill(2, 0.25));
    p.path(Array.from({ length: 21 }, (_, i) => [24 + i * 3.9, 60 - 20 * Math.sin((i * Math.PI) / 5)] as const));
    row(3, (i) => p.disc(126, 40 + i * 20, 7, p.fill(i)));
  },
  thermometer: (p) => {
    p.box(72, 8, 16, 82, 8, p.grey);
    p.box(77, 44, 6, 50, 3, p.fill(1));
    p.disc(80, 98, 13, p.fill(1));
    row(6, (i) =>
      p.path([
        [92, 20 + i * 11],
        [i % 2 ? 98 : 104, 20 + i * 11],
      ]),
    );
  },
  uhr: (p) => {
    p.disc(80, 60, 50, p.grey);
    row(12, (i) => p.disc(80 + 42 * Math.sin((i * Math.PI) / 6), 60 - 42 * Math.cos((i * Math.PI) / 6), 1.5));
    p.path([
      [80, 60],
      [80, 28],
    ]);
    p.path([
      [80, 60],
      [102, 70],
    ]);
  },
  stoppuhr: (p) => {
    p.box(74, 6, 12, 12, 2, p.grey);
    p.disc(80, 66, 46, p.fill(0, 0.2));
    p.path([
      [80, 66],
      [102, 40],
    ]);
    p.disc(80, 66, 4, p.fill(1));
  },
  cd: (p) => {
    p.disc(80, 60, 50, p.fill(0, 0.3));
    p.disc(80, 60, 18, p.grey);
    p.disc(80, 60, 7);
  },
  handy: (p) => {
    p.box(50, 6, 60, 108, 10, p.grey);
    p.box(55, 16, 50, 84, 3, p.fill(0, 0.3));
    p.disc(80, 107, 3);
  },
  laptop: (p) => {
    p.box(34, 18, 92, 62, 4, p.grey);
    p.box(40, 24, 80, 50, 1, p.fill(0, 0.3));
    p.path(
      [
        [34, 82],
        [126, 82],
        [146, 102],
        [14, 102],
      ],
      p.grey,
      true,
    );
  },
};
