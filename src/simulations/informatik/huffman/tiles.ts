/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  morse: 'morsetaste.webp',
  zipper: 'reissverschluss.webp',
  zwinge: 'schraubzwinge.webp',
  gabel: 'weggabelung.webp',
  baum: 'baum.webp',
  schreib: 'schreibmaschine.webp',
  koffer: 'koffer.webp',
  buch: 'woerterbuch.webp',
  steine: 'buchstabensteine.webp',
  setzkasten: 'setzkasten.webp',
  streifen: 'lochstreifen.webp',
  kartei: 'karteikasten.webp',
  karte: 'speicherkarte.webp',
  handy: 'handy.webp',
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  morse: (p) => {
    p.box(18, 84, 124, 18, 4, p.grey);
    p.box(34, 60, 92, 9, 3, p.fill(3));
    p.box(70, 66, 10, 18, 1, p.grey);
    p.disc(44, 50, 12, p.fill(4));
    p.box(108, 70, 12, 14, 1, p.grey);
  },
  zipper: (p) => {
    row(6, (i) => p.box(52 + (i % 2) * 14, 58 + i * 9, 42, 9, 1, p.grey));
    row(4, (i) => p.box(28 + i * 7, 10 + i * 11, 26, 8, 1, p.fill(0)));
    row(4, (i) => p.box(106 - i * 7, 10 + i * 11, 26, 8, 1, p.fill(0)));
    p.box(66, 40, 28, 22, 4, p.fill(3));
  },
  zwinge: (p) => {
    p.path(
      [
        [30, 14],
        [112, 14],
        [112, 30],
        [46, 30],
        [46, 92],
        [112, 92],
        [112, 106],
        [30, 106],
      ],
      p.fill(1),
      true,
    );
    p.box(92, 30, 12, 28, 1, p.grey);
    p.box(66, 58, 62, 34, 2, p.fill(3));
    p.box(80, 4, 36, 8, 3, p.grey);
  },
  gabel: (p) => {
    p.path(
      [
        [66, 116],
        [70, 66],
        [18, 12],
        [44, 8],
        [80, 50],
        [116, 8],
        [142, 12],
        [90, 66],
        [94, 116],
      ],
      p.fill(3),
      true,
    );
    p.box(120, 60, 5, 48, 1, p.grey);
    p.box(104, 46, 40, 16, 2, p.fill(0));
  },
  baum: (p) => {
    p.box(74, 66, 12, 46, 2, p.fill(3));
    p.disc(80, 44, 32, p.fill(2));
    p.disc(54, 56, 20, p.fill(2));
    p.disc(106, 56, 20, p.fill(2));
  },
  schreib: (p) => {
    p.box(50, 6, 60, 40, 1, p.grey);
    p.box(26, 40, 108, 14, 6, p.fill(0));
    p.box(18, 54, 124, 54, 6, p.fill(0, 0.3));
    row(24, (i) => p.disc(36 + (i % 8) * 12.5, 68 + Math.floor(i / 8) * 14, 4.5, p.grey));
  },
  buch: (p) => {
    p.path(
      [
        [80, 26],
        [18, 18],
        [18, 98],
        [80, 106],
        [142, 98],
        [142, 18],
      ],
      p.grey,
      true,
    );
    p.path([
      [80, 26],
      [80, 106],
    ]);
    row(6, (i) => p.box(28, 32 + i * 10, i % 3 ? 40 : 26, 4, 1, p.fill(i % 3 ? 0 : 4)));
    row(6, (i) => p.box(92, 34 + i * 10, i % 3 ? 40 : 26, 4, 1, p.fill(i % 3 ? 0 : 4)));
  },
  steine: (p) => {
    row(4, (i) => p.box(14 + i * 34, 44, 30, 32, 4, p.fill(3)));
    p.path([
      [22, 70],
      [29, 50],
      [36, 70],
    ]);
    p.path([
      [70, 50],
      [57, 50],
      [57, 70],
      [70, 70],
    ]);
    p.disc(97, 60, 8);
    p.path([
      [124, 50],
      [138, 50],
      [131, 50],
      [131, 70],
    ]);
  },
  setzkasten: (p) => {
    p.box(12, 12, 136, 96, 3, p.fill(3, 0.3));
    row(15, (i) => p.box(18 + (i % 5) * 26, 18 + Math.floor(i / 5) * 29, 22, 25, 1, i % 4 ? p.grey : p.fill(0)));
  },
  streifen: (p) => {
    p.box(6, 36, 148, 48, 1, p.fill(3, 0.3));
    row(40, (i) => (i * 7 + Math.floor(i / 5) * 3) % 5 > 1 && p.disc(18 + Math.floor(i / 5) * 18, 43 + (i % 5) * 8.5, 2.6, p.fill(0, 0.8)));
  },
  kartei: (p) => {
    row(4, (i) => p.box(34 + i * 5, 14 + i * 9, 82, 60, 2, p.grey));
    p.path(
      [
        [22, 62],
        [138, 62],
        [130, 108],
        [30, 108],
      ],
      p.fill(3),
      true,
    );
  },
  koffer: (p) => {
    p.box(18, 40, 124, 68, 8, p.fill(3));
    p.path([
      [62, 40],
      [62, 24],
      [98, 24],
      [98, 40],
    ]);
    row(2, (i) => p.box(42 + i * 64, 40, 12, 68, 0, p.grey));
  },
  karte: (p) => {
    p.path(
      [
        [52, 14],
        [96, 14],
        [110, 30],
        [110, 106],
        [52, 106],
      ],
      p.fill(0),
      true,
    );
    row(5, (i) => p.box(58 + i * 9, 20, 5, 16, 1, p.fill(3, 0.8)));
  },
  handy: (p) => {
    p.box(54, 8, 52, 104, 8, p.grey);
    p.box(59, 18, 42, 82, 2, p.fill(0, 0.3));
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
