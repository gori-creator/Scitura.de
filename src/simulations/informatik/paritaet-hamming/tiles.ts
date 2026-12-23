/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  kabel: 'netzwerkkabel.webp',
  gewitter: 'blitz.webp',
  chip: 'speicherkarte.webp',
  speicher: 'speicherriegel.webp',
  antenne: 'satellitenschuessel.webp',
  cd: 'cd.webp',
  sonde: 'raumsonde.webp',
  satellit: 'gps-satellit.webp',
  router: 'heimrouter.webp',
  handy: 'handy.webp',
  server: 'server.webp',
  usb: 'usb-stick.webp',
  festplatte: 'festplatte.webp',
  lochstreifen: 'lochstreifen.webp',
  seekabel: 'seekabel.webp',
  mast: 'funkmast.webp',
  lupe: 'lupe.webp',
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
  kabel: (p) => {
    p.box(18, 34, 30, 22, 3, p.fill(0));
    p.box(112, 64, 30, 22, 3, p.fill(0));
    p.path([
      [48, 45],
      [70, 45],
      [90, 75],
      [112, 75],
    ]);
    row(4, (i) => p.box(20 + i * 6, 26, 3, 8, 0, p.fill(3)));
  },
  gewitter: (p) => {
    p.oval(60, 40, 32, 20, p.grey);
    p.oval(98, 38, 34, 22, p.grey);
    p.path(
      [
        [84, 58],
        [62, 88],
        [78, 88],
        [68, 114],
        [100, 78],
        [84, 78],
        [94, 58],
      ],
      p.fill(3, 0.8),
      true,
    );
  },
  chip: (p) => {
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
    p.box(60, 56, 42, 36, 2, p.grey);
  },
  speicher: (p) => {
    p.box(10, 38, 140, 40, 2, p.fill(2));
    row(6, (i) => p.box(18 + i * 22, 45, 14, 20, 1, p.grey));
    row(22, (i) => p.box(14 + i * 6, 72, 3, 10, 0, p.fill(3, 0.8)));
  },
  antenne: (p) => {
    p.oval(72, 48, 30, 40, p.fill(0, 0.25));
    p.path([
      [72, 48],
      [116, 34],
    ]);
    p.disc(118, 33, 6, p.fill(1));
    p.path([
      [70, 86],
      [70, 110],
    ]);
    p.box(46, 106, 50, 6, 1, p.grey);
  },
  cd: (p) => {
    p.disc(80, 60, 50, p.fill(4, 0.25));
    p.disc(80, 60, 16, p.grey);
    p.disc(80, 60, 7);
    p.path([
      [98, 24],
      [112, 48],
    ]);
  },
  sonde: (p) => {
    p.oval(72, 36, 34, 14, p.fill(0, 0.25));
    p.box(58, 50, 30, 26, 2, p.fill(3));
    p.path([
      [88, 62],
      [146, 46],
    ]);
    p.path([
      [58, 68],
      [18, 98],
    ]);
    p.path([
      [72, 36],
      [72, 14],
    ]);
  },
  satellit: (p) => {
    p.box(66, 42, 28, 36, 2, p.fill(3));
    row(2, (i) => {
      p.box(10 + i * 94, 48, 46, 24, 1, p.fill(0));
      p.path([
        [33 + i * 94, 48],
        [33 + i * 94, 72],
      ]);
    });
    p.oval(80, 86, 14, 6, p.grey);
  },
  router: (p) => {
    p.box(22, 64, 116, 32, 5, p.grey);
    row(2, (i) =>
      p.path([
        [40 + i * 80, 64],
        [34 + i * 92, 20],
      ]),
    );
    row(4, (i) => p.disc(58 + i * 14, 80, 3, p.fill(2, 0.9)));
  },
  handy: (p) => {
    p.box(54, 8, 52, 104, 8, p.grey);
    p.box(59, 18, 42, 82, 2, p.fill(0, 0.3));
  },
  server: (p) => {
    p.box(44, 6, 72, 108, 3, p.grey);
    row(5, (i) => {
      p.box(50, 14 + i * 19, 60, 14, 1, p.fill(0, 0.3));
      p.disc(102, 21 + i * 19, 2.5, p.fill(2, 0.9));
    });
  },
  usb: (p) => {
    p.box(20, 44, 82, 32, 6, p.fill(1));
    p.box(102, 49, 34, 22, 1, p.grey);
    row(2, (i) => p.box(116, 53 + i * 9, 8, 5, 0, p.fill(3)));
  },
  festplatte: (p) => {
    p.box(36, 8, 88, 104, 4, p.grey);
    p.disc(80, 50, 36, p.fill(0, 0.25));
    p.disc(80, 50, 9);
    p.path([
      [108, 98],
      [84, 62],
    ]);
  },
  lochstreifen: (p) => {
    p.box(8, 34, 144, 52, 1, p.fill(3, 0.25));
    row(10, (i) => {
      row(5, (k) => (i * 3 + k * k) % 3 !== 0 && p.disc(18 + i * 14, 42 + k * 9, 3, p.grey));
    });
  },
  seekabel: (p) => {
    p.box(6, 44, 70, 34, 0, p.fill(4, 0.6));
    p.box(76, 49, 30, 24, 0, p.grey);
    p.box(106, 54, 22, 14, 0, p.fill(3, 0.8));
    row(3, (i) =>
      p.path([
        [128, 57 + i * 4],
        [152, 48 + i * 13],
      ]),
    );
  },
  mast: (p) => {
    p.path(
      [
        [60, 112],
        [80, 12],
        [100, 112],
      ],
      undefined,
    );
    row(4, (i) =>
      p.path([
        [65 + i * 4, 88 - i * 20],
        [95 - i * 4, 88 - i * 20],
      ]),
    );
    row(2, (i) => p.box(64 + i * 26, 22, 6, 24, 1, p.fill(0)));
    p.disc(80, 12, 4, p.fill(1));
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
  },
};
