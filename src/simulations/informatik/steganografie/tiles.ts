/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  brief: 'brief-siegel.webp',
  umschlag: 'briefumschlag.webp',
  lupe: 'lupe.webp',
  scheibe: 'chiffrierscheibe.webp',
  zettel: 'zettel.webp',
  kamera: 'kamera.webp',
  karte: 'speicherkarte.webp',
  wachstafel: 'wachstafel.webp',
  papierkorb: 'papierkorb.webp',
  geheimtinte: 'geheimtinte.webp',
  tarnung: 'blattinsekt.webp',
  heuhaufen: 'heuhaufen.webp',
  buchversteck: 'buchversteck.webp',
  bilderrahmen: 'bilderrahmen.webp',
  wasserzeichen: 'wasserzeichen.webp',
  mikropunkt: 'mikropunkt.webp',
  schubfach: 'geheimfach.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Foto oder Ersatzgrafik, eingepasst in ein Rechteck. */
export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    // etwas Rand, damit hohe Fotos den Rahmen nicht berühren
    const s = Math.min((r.w - 8) / img.naturalWidth, (r.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else withPen(v, r, DRAWINGS[key]);
}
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
  drawPicture(v, pic, key);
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
type P = [number, number];
const lines = (p: Pen, x: number, y: number, w: number, n: number, gap: number): void =>
  row(n, (i) =>
    p.path([
      [x, y + i * gap],
      [x + w - (i % 3) * 8, y + i * gap],
    ] as P[]),
  );
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  brief: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.path([
      [18, 28],
      [80, 74],
      [142, 28],
    ] as P[]);
    p.disc(80, 72, 15, p.fill(1, 0.75));
  },
  umschlag: (p) => {
    p.box(16, 26, 128, 74, 4, p.fill(3, 0.2));
    p.path([
      [16, 28],
      [80, 72],
      [144, 28],
    ] as P[]);
    p.path([
      [16, 98],
      [62, 60],
    ] as P[]);
    p.path([
      [144, 98],
      [98, 60],
    ] as P[]);
  },
  lupe: (p) => {
    p.disc(68, 50, 36, p.fill(0, 0.2));
    p.path(
      [
        [93, 75],
        [97, 71],
        [134, 104],
        [128, 110],
      ] as P[],
      p.fill(3, 0.6),
      true,
    );
  },
  scheibe: (p) => {
    p.disc(80, 60, 52, p.fill(0, 0.2));
    p.disc(80, 60, 36, p.fill(3, 0.3));
    row(24, (i) => {
      const a = (i * Math.PI) / 12;
      p.path([
        [80 + 36 * Math.cos(a), 60 + 36 * Math.sin(a)],
        [80 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)],
      ] as P[]);
    });
    p.disc(80, 60, 5, p.fill(1, 0.7));
  },
  zettel: (p) => {
    p.path(
      [
        [26, 30],
        [112, 18],
        [134, 88],
        [48, 104],
      ] as P[],
      p.fill(3, 0.16),
      true,
    );
    row(4, (i) =>
      p.path([
        [44 + i * 4, 42 + i * 13],
        [106 + i * 4, 33 + i * 13],
      ] as P[]),
    );
  },
  kamera: (p) => {
    p.box(22, 34, 116, 70, 8, p.grey);
    p.box(54, 20, 40, 16, 4, p.grey);
    p.disc(82, 70, 27, p.fill(0, 0.4));
    p.disc(82, 70, 14, p.fill(0, 0.7));
    p.disc(124, 46, 5, p.fill(1));
  },
  karte: (p) => {
    p.path(
      [
        [48, 14],
        [98, 14],
        [114, 30],
        [114, 106],
        [48, 106],
      ] as P[],
      p.fill(0, 0.4),
      true,
    );
    row(6, (i) => p.box(54 + i * 8, 20, 5, 16, 1, p.fill(3)));
  },
  wachstafel: (p) => {
    p.box(20, 18, 56, 86, 4, p.fill(3, 0.7));
    p.box(84, 18, 56, 86, 4, p.fill(3, 0.7));
    p.box(27, 25, 42, 72, 2, p.fill(1, 0.2));
    p.box(91, 25, 42, 72, 2, p.fill(1, 0.2));
    lines(p, 32, 38, 34, 4, 13);
    lines(p, 96, 38, 34, 4, 13);
  },
  papierkorb: (p) => {
    p.path(
      [
        [46, 40],
        [114, 40],
        [104, 110],
        [56, 110],
      ] as P[],
      p.grey,
      true,
    );
    row(5, (i) =>
      p.path([
        [56 + i * 12, 42],
        [62 + i * 9, 108],
      ] as P[]),
    );
    p.disc(66, 32, 12, p.fill(3, 0.3));
    p.disc(90, 28, 14, p.fill(3, 0.3));
  },
  geheimtinte: (p) => {
    p.path(
      [
        [24, 20],
        [128, 16],
        [134, 92],
        [30, 98],
      ] as P[],
      p.fill(3, 0.18),
      true,
    );
    row(4, (i) =>
      p.path([
        [40, 36 + i * 14],
        [58, 30 + i * 14],
        [74, 38 + i * 14],
        [92, 31 + i * 14],
        [114, 36 + i * 14],
      ] as P[]),
    );
    p.path(
      [
        [118, 112],
        [112, 92],
        [122, 76],
        [130, 94],
      ] as P[],
      p.fill(1, 0.7),
      true,
    );
  },
  tarnung: (p) => {
    row(4, (i) =>
      p.path(
        [
          [14 + i * 34, 100],
          [22 + i * 34, 50],
          [44 + i * 34, 28],
          [40 + i * 34, 74],
        ] as P[],
        p.fill(2, 0.35),
        true,
      ),
    );
    p.oval(82, 66, 34, 14, p.fill(2, 0.7));
    p.disc(118, 64, 7, p.fill(2, 0.7));
    row(3, (i) =>
      p.path([
        [66 + i * 14, 78],
        [60 + i * 16, 98],
      ] as P[]),
    );
  },
  heuhaufen: (p) => {
    p.path(
      [
        [10, 106],
        [34, 54],
        [76, 22],
        [122, 50],
        [150, 106],
      ] as P[],
      p.fill(3, 0.5),
      true,
    );
    row(14, (i) =>
      p.path([
        [26 + i * 8, 98 - ((i * 13) % 34)],
        [38 + i * 8, 84 - ((i * 17) % 34)],
      ] as P[]),
    );
  },
  buchversteck: (p) => {
    p.box(18, 22, 124, 82, 4, p.fill(0, 0.5));
    p.box(24, 26, 112, 74, 2, p.fill(3, 0.12));
    p.box(48, 42, 64, 42, 3, p.fill(0, 0.25));
    p.disc(66, 63, 9, p.fill(3, 0.8));
    p.path([
      [75, 63],
      [102, 63],
      [102, 71],
    ] as P[]);
  },
  bilderrahmen: (p) => {
    p.box(16, 14, 128, 92, 3, p.fill(3, 0.7));
    p.box(28, 26, 104, 68, 1, p.fill(0, 0.25));
    p.path(
      [
        [28, 94],
        [62, 50],
        [84, 78],
        [100, 62],
        [132, 94],
      ] as P[],
      p.fill(2, 0.5),
      true,
    );
    p.disc(112, 42, 8, p.fill(3, 0.8));
  },
  wasserzeichen: (p) => {
    p.box(12, 28, 136, 66, 3, p.fill(2, 0.2));
    p.oval(50, 61, 22, 25, p.fill(2, 0.25));
    row(5, (i) =>
      p.path([
        [88, 42 + i * 10],
        [136, 42 + i * 10],
      ] as P[]),
    );
  },
  mikropunkt: (p) => {
    p.box(26, 14, 108, 94, 3, p.fill(3, 0.14));
    lines(p, 38, 30, 84, 6, 13);
    p.disc(112, 95, 3, p.fill(1));
    p.disc(112, 95, 12);
  },
  schubfach: (p) => {
    p.box(14, 24, 132, 82, 4, p.fill(3, 0.6));
    p.box(24, 34, 112, 22, 2, p.fill(3, 0.3));
    p.box(24, 66, 112, 30, 2, p.grey);
    p.box(44, 72, 40, 34, 2, p.fill(3, 0.25));
    p.disc(80, 45, 4, p.grey);
  },
};
