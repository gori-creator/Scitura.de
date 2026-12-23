/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  karteikasten: 'karteikasten.webp',
  lupe: 'lupe.webp',
  puzzle: 'puzzle.webp',
  regal: 'buecherregal.webp',
  laptop: 'laptop.webp',
  pinguin: 'pinguin.webp',
  papagei: 'papagei.webp',
  frosch: 'frosch.webp',
  delfin: 'delfin.webp',
  hund: 'hund.webp',
  fledermaus: 'fledermaus.webp',
  arztkoffer: 'arztkoffer.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift. */
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, { size: 12 }).slice(0, 2) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 4) / img.naturalWidth, (pic.h - 4) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die Reihe. */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 190): number {
  const h = Math.min(maxH, bottom - y);
  if (h < 74 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(300, (w - (n - 1) * 8) / n);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  list.slice(0, n).forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, p.caption && h > 110 ? v.tr(p.caption) : ''));
  return h;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string, rot?: number) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
  ink: string;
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
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    oval: (x, y, rx, ry, c, rot = 0) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.14),
    ink: withAlpha(th.text, 0.75),
  });
  g.restore();
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  karteikasten: (p) => {
    for (let i = 4; i >= 0; i--) p.box(34 + i * 3, 24 + i * 9, 86, 46, 4, p.fill(i % 4, 0.3));
    p.box(24, 68, 112, 40, 5, p.fill(3, 0.5));
    p.box(62, 80, 36, 12, 3, p.grey);
  },
  lupe: (p) => {
    p.oval(66, 52, 36, 36, p.fill(0, 0.18));
    p.path([
      [94, 78],
      [132, 108],
    ]);
    p.path([
      [50, 40],
      [62, 30],
    ]);
  },
  puzzle: (p) => {
    const piece = (x: number, y: number, c: number) => {
      p.box(x, y, 40, 40, 5, p.fill(c, 0.55));
      p.oval(x + 40, y + 20, 8, 8, p.fill(c, 0.55));
    };
    piece(30, 18, 0);
    piece(84, 18, 2);
    piece(30, 66, 3);
    piece(84, 66, 1);
  },
  regal: (p) => {
    [44, 62, 80, 56, 70, 40, 66].forEach((h, i) => p.box(22 + i * 17, 100 - h, 14, h, 2, p.fill(i % 4, 0.5)));
    p.path([
      [16, 101],
      [146, 101],
    ]);
  },
  laptop: (p) => {
    p.box(36, 20, 88, 62, 5, p.fill(0, 0.35));
    p.path(
      [
        [36, 82],
        [124, 82],
        [142, 100],
        [18, 100],
      ],
      p.grey,
      true,
    );
  },
  pinguin: (p) => {
    p.oval(80, 64, 26, 44, p.ink);
    p.oval(80, 70, 17, 34, p.fill(0, 0.15));
    p.oval(80, 28, 14, 13, p.ink);
    p.path(
      [
        [92, 28],
        [108, 33],
        [92, 36],
      ],
      p.fill(3, 0.8),
      true,
    );
    p.oval(68, 110, 12, 4, p.fill(3, 0.8));
    p.oval(92, 110, 12, 4, p.fill(3, 0.8));
  },
  papagei: (p) => {
    p.path(
      [
        [70, 82],
        [52, 116],
        [68, 114],
        [84, 84],
      ],
      p.fill(0, 0.7),
      true,
    );
    p.oval(78, 62, 22, 32, p.fill(1, 0.7), 0.35);
    p.oval(92, 32, 17, 17, p.fill(1, 0.7));
    p.path(
      [
        [106, 26],
        [122, 34],
        [116, 48],
        [106, 40],
      ],
      p.grey,
      true,
    );
    p.oval(96, 30, 3, 3, p.ink);
    p.path([
      [28, 94],
      [134, 94],
    ]);
  },
  frosch: (p) => {
    p.oval(80, 76, 40, 28, p.fill(2, 0.6));
    p.oval(60, 48, 13, 13, p.fill(2, 0.6));
    p.oval(100, 48, 13, 13, p.fill(2, 0.6));
    p.oval(60, 47, 4, 4, p.ink);
    p.oval(100, 47, 4, 4, p.ink);
    p.path([
      [62, 80],
      [80, 88],
      [98, 80],
    ]);
    p.oval(42, 98, 18, 9, p.fill(2, 0.6));
    p.oval(118, 98, 18, 9, p.fill(2, 0.6));
  },
  delfin: (p) => {
    p.path(
      [
        [20, 92],
        [38, 72],
        [64, 46],
        [80, 40],
        [82, 22],
        [96, 40],
        [120, 46],
        [146, 56],
        [120, 62],
        [96, 68],
        [60, 74],
        [42, 84],
        [44, 104],
        [30, 92],
      ],
      p.fill(0, 0.45),
      true,
    );
    p.oval(122, 50, 2.5, 2.5, p.ink);
  },
  hund: (p) => {
    p.box(46, 52, 62, 30, 14, p.fill(3, 0.55));
    for (const x of [52, 68, 90, 101]) p.box(x, 76, 7, 30, 3, p.fill(3, 0.55));
    p.oval(116, 40, 18, 16, p.fill(3, 0.55));
    p.box(126, 40, 20, 13, 6, p.fill(3, 0.55));
    p.oval(106, 34, 7, 14, p.fill(1, 0.6), 0.4);
    p.oval(120, 36, 2.5, 2.5, p.ink);
    p.path([
      [48, 58],
      [30, 36],
    ]);
  },
  fledermaus: (p) => {
    for (const d of [-1, 1])
      p.path(
        [
          [80, 56],
          [80 + d * 30, 34],
          [80 + d * 68, 28],
          [80 + d * 60, 60],
          [80 + d * 46, 56],
          [80 + d * 36, 74],
          [80 + d * 22, 66],
          [80, 78],
        ],
        p.fill(4, 0.5),
        true,
      );
    p.oval(80, 64, 12, 18, p.grey);
    p.path(
      [
        [72, 50],
        [72, 34],
        [80, 46],
        [88, 34],
        [88, 50],
      ],
      p.grey,
    );
  },
  arztkoffer: (p) => {
    p.box(62, 20, 36, 22, 8);
    p.box(26, 36, 108, 68, 10, p.fill(1, 0.4));
    p.box(72, 52, 16, 38, 3, p.grey);
    p.box(61, 63, 38, 16, 3, p.grey);
  },
};
