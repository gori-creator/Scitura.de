/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  formen: 'papierformen.webp',
  schild: 'verkehrsschild.webp',
  karte: 'landkarte.webp',
  plakat: 'plakatwand.webp',
  plotter: 'schneideplotter.webp',
  zirkel: 'zirkel.webp',
  lupe: 'lupe.webp',
  mosaik: 'mosaik.webp',
  stich: 'kreuzstich.webp',
  perlen: 'buegelperlen.webp',
  papagei: 'papagei.webp',
  kamera: 'kamera.webp',
  dreieck: 'geodreieck.webp',
  faecher: 'farbfaecher.webp',
  laptop: 'laptop.webp',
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
/** Punktraster für Mosaik, Kreuzstich und Bügelperlen: ein Herz aus Kästchen. */
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const cells = (f: (x: number, y: number, on: boolean) => void): void => HEART.forEach((line, y) => [...line].forEach((c, x) => f(24 + x * 16, 12 + y * 16, c === '#')));
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  formen: (p) => {
    p.box(18, 44, 70, 60, 2, p.fill(0));
    p.disc(92, 48, 32, p.fill(3));
    p.path(
      [
        [104, 40],
        [146, 108],
        [64, 108],
      ],
      p.fill(2),
      true,
    );
  },
  schild: (p) => {
    p.box(76, 88, 8, 28, 1, p.grey);
    p.path(
      [
        [80, 8],
        [132, 92],
        [28, 92],
      ],
      p.fill(1),
      true,
    );
    p.path(
      [
        [80, 30],
        [114, 82],
        [46, 82],
      ],
      p.grey,
      true,
    );
  },
  karte: (p) => {
    row(4, (i) =>
      p.path(
        [
          [16 + i * 32, i % 2 ? 26 : 16],
          [48 + i * 32, i % 2 ? 16 : 26],
          [48 + i * 32, i % 2 ? 96 : 106],
          [16 + i * 32, i % 2 ? 106 : 96],
        ],
        p.fill(i % 2 ? 2 : 3, 0.3),
        true,
      ),
    );
    p.path([
      [18, 80],
      [50, 60],
      [76, 74],
      [112, 40],
      [142, 34],
    ]);
  },
  plakat: (p) => {
    p.box(12, 14, 136, 66, 2, p.grey);
    p.box(20, 22, 120, 50, 1, p.fill(0, 0.25));
    p.box(38, 80, 8, 34, 1, p.fill(3));
    p.box(114, 80, 8, 34, 1, p.fill(3));
  },
  plotter: (p) => {
    p.box(14, 44, 132, 36, 6, p.grey);
    p.box(30, 60, 100, 8, 1, p.fill(0));
    p.box(70, 38, 18, 26, 3, p.fill(1));
    p.path(
      [
        [34, 80],
        [126, 80],
        [136, 112],
        [24, 112],
      ],
      p.fill(3, 0.3),
      true,
    );
    p.disc(80, 96, 9);
  },
  zirkel: (p) => {
    p.path([
      [80, 18],
      [52, 100],
    ]);
    p.path([
      [80, 18],
      [110, 96],
    ]);
    p.disc(80, 16, 7, p.fill(0));
    p.oval(52, 102, 46, 10);
    p.box(104, 78, 10, 20, 2, p.fill(3));
  },
  lupe: (p) => {
    p.disc(66, 48, 36, p.fill(0, 0.2));
    p.path(
      [
        [90, 76],
        [98, 70],
        [136, 104],
        [126, 112],
      ],
      p.fill(3),
      true,
    );
  },
  mosaik: (p) => cells((x, y, on) => p.box(x, y, 14, 14, 1, on ? p.fill(1) : p.fill(0, 0.2))),
  stich: (p) =>
    cells((x, y, on) => {
      p.box(x, y, 15, 15, 0, on ? p.fill(1, 0.25) : p.grey);
      if (!on) return;
      p.path([
        [x + 3, y + 3],
        [x + 12, y + 12],
      ]);
      p.path([
        [x + 12, y + 3],
        [x + 3, y + 12],
      ]);
    }),
  perlen: (p) =>
    cells((x, y, on) => {
      p.disc(x + 7, y + 7, 7, on ? p.fill(2) : p.fill(3, 0.25));
      p.disc(x + 7, y + 7, 2.5);
    }),
  papagei: (p) => {
    p.oval(78, 62, 24, 40, p.fill(1));
    p.disc(84, 28, 18, p.fill(1));
    p.path(
      [
        [100, 22],
        [116, 32],
        [100, 38],
      ],
      p.fill(3),
      true,
    );
    p.disc(88, 24, 3, p.grey);
    p.oval(68, 66, 10, 28, p.fill(0));
    p.path([
      [30, 104],
      [134, 100],
    ]);
  },
  kamera: (p) => {
    p.box(22, 34, 116, 72, 8, p.grey);
    p.box(50, 20, 40, 16, 3, p.grey);
    p.disc(80, 70, 26, p.fill(0));
    p.disc(80, 70, 13, p.fill(4));
  },
  dreieck: (p) => {
    p.path(
      [
        [80, 24],
        [150, 94],
        [10, 94],
      ],
      p.fill(0, 0.2),
      true,
    );
    row(13, (i) => p.box(26 + i * 9, i % 5 ? 88 : 84, 0.5, i % 5 ? 6 : 10, 0));
  },
  faecher: (p) =>
    row(5, (i) =>
      p.path(
        [
          [80, 108],
          [16 + i * 28, 30 + Math.abs(i - 2) * 8],
          [38 + i * 28, 24 + Math.abs(i - 1.5) * 8],
        ],
        p.fill(i, 0.6),
        true,
      ),
    ),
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
