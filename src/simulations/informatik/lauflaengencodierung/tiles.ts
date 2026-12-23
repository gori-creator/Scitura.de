/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  fax: 'faxgeraet.webp',
  strick: 'strickzeug.webp',
  zebra: 'zebra.webp',
  schach: 'schachbrett.webp',
  koffer: 'koffer.webp',
  socken: 'ringelsocken.webp',
  perlen: 'perlen.webp',
  kreuzstich: 'kreuzstich.webp',
  kamera: 'kamera.webp',
  leuchtturm: 'leuchtturm.webp',
  papagei: 'papagei.webp',
  zielflagge: 'zielflagge.webp',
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
  fax: (p) => {
    p.box(50, 8, 70, 50, 1, p.grey);
    row(3, (i) =>
      p.path([
        [60, 20 + i * 10],
        [i === 1 ? 92 : 108, 20 + i * 10],
      ]),
    );
    p.box(16, 52, 128, 54, 6, p.fill(0, 0.35));
    p.box(24, 58, 24, 42, 8, p.grey);
    row(9, (i) => p.box(66 + (i % 3) * 13, 64 + Math.floor(i / 3) * 12, 8, 7, 1, p.grey));
    p.box(112, 64, 24, 12, 1, p.fill(2, 0.6));
  },
  strick: (p) => {
    row(4, (i) => p.box(26, 30 + i * 17, 74, 17, 0, i % 2 ? p.fill(3) : p.fill(4)));
    p.path([
      [12, 22],
      [118, 34],
    ]);
    p.path([
      [12, 38],
      [118, 20],
    ]);
    p.disc(126, 86, 22, p.fill(4));
    p.oval(126, 86, 22, 9);
    p.oval(126, 86, 9, 22);
  },
  zebra: (p) => {
    p.box(34, 34, 84, 40, 16, p.grey);
    p.path(
      [
        [104, 44],
        [120, 10],
        [148, 28],
        [142, 38],
        [124, 36],
        [116, 60],
      ],
      p.grey,
      true,
    );
    row(6, (i) => p.box(44 + i * 11, 35, 5, 38, 2, p.fill(4, 0.9)));
    row(4, (i) => p.box(42 + i * 19, 74, 8, 38, 2, p.grey));
  },
  schach: (p) => {
    p.box(30, 10, 100, 100, 2, p.grey);
    row(64, (i) => (i + Math.floor(i / 8)) % 2 && p.box(32 + (i % 8) * 12, 12 + Math.floor(i / 8) * 12, 12, 12, 0, p.fill(3, 0.8)));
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
  socken: (p) => {
    row(5, (i) => p.box(54, 10 + i * 13, 34, 13, 0, i % 2 ? p.fill(3) : p.fill(4)));
    p.path(
      [
        [54, 75],
        [88, 75],
        [126, 92],
        [124, 108],
        [66, 108],
        [54, 94],
      ],
      p.fill(4),
      true,
    );
  },
  perlen: (p) => {
    p.path([
      [6, 60],
      [154, 60],
    ]);
    row(8, (i) => p.disc(22 + i * 17, 60, 9, i < 3 ? p.fill(4) : i < 6 ? p.fill(3) : p.grey));
  },
  kreuzstich: (p) => {
    p.box(24, 8, 112, 104, 2, p.grey);
    row(30, (i) => {
      const x = 32 + (i % 6) * 17;
      const y = 16 + Math.floor(i / 6) * 19;
      p.path([
        [x, y],
        [x + 11, y + 11],
      ]);
      p.path([
        [x + 11, y],
        [x, y + 11],
      ]);
    });
  },
  kamera: (p) => {
    p.box(18, 34, 124, 72, 8, p.grey);
    p.box(54, 20, 42, 14, 3, p.grey);
    p.disc(80, 70, 28, p.fill(0));
    p.disc(80, 70, 14, p.fill(0));
  },
  leuchtturm: (p) => {
    row(4, (i) => p.box(62 - i * 3, 34 + i * 18, 36 + i * 6, 18, 0, i % 2 ? p.fill(1) : p.grey));
    p.box(66, 16, 28, 18, 1, p.fill(3));
    p.path(
      [
        [62, 16],
        [80, 4],
        [98, 16],
      ],
      p.fill(1),
      true,
    );
    p.path([
      [14, 108],
      [146, 108],
    ]);
  },
  papagei: (p) => {
    p.oval(78, 64, 24, 40, p.fill(1));
    p.disc(86, 26, 17, p.fill(1));
    p.path(
      [
        [100, 20],
        [118, 32],
        [100, 34],
      ],
      p.fill(3),
      true,
    );
    p.oval(66, 68, 12, 28, p.fill(0));
    p.disc(90, 22, 2.5, p.grey);
  },
  zielflagge: (p) => {
    p.path([
      [28, 8],
      [28, 114],
    ]);
    row(30, (i) => p.box(28 + (i % 6) * 18, 12 + Math.floor(i / 6) * 13, 18, 13, 0, (i + Math.floor(i / 6)) % 2 ? p.fill(4, 0.9) : p.grey));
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
