/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  tastatur: 'tastatur.webp',
  steine: 'steine.webp',
  setzkasten: 'setzkasten.webp',
  schalter: 'schalter.webp',
  perlen: 'perlen.webp',
  wuerfel: 'wuerfel.webp',
  klemmbrett: 'klemmbrett.webp',
  umschlag: 'umschlag.webp',
  schreibmaschine: 'schreibmaschine.webp',
  globus: 'globus.webp',
  lupe: 'lupe.webp',
  woerterbuch: 'woerterbuch.webp',
  handy: 'handy.webp',
  lochstreifen: 'lochstreifen.webp',
  morsetaste: 'morsetaste.webp',
  smiley: 'smiley.webp',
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
  tastatur: (p) => {
    p.box(8, 34, 144, 56, 5, p.grey);
    row(3, (k) => row(9 - k, (i) => p.box(16 + k * 6 + i * 14.5, 40 + k * 15, 12, 12, 2, p.fill((i + k) % 5, 0.3))));
  },
  steine: (p) => {
    row(3, (i) => p.box(14 + i * 46, 42 - (i % 2) * 8, 40, 40, 4, p.fill(i)));
    p.path([
      [24, 74],
      [34, 50],
      [44, 74],
    ]);
    p.path([
      [28, 66],
      [40, 66],
    ]);
    p.disc(80, 54, 10);
    p.path([
      [118, 50],
      [134, 50],
      [118, 74],
      [134, 74],
    ]);
  },
  setzkasten: (p) => {
    p.box(14, 14, 132, 92, 3, p.fill(3));
    row(4, (i) => row(3, (k) => p.box(20 + i * 31, 20 + k * 28, 27, 24, 1, p.grey)));
    row(6, (i) => p.box(24 + (i % 4) * 31, 28 + Math.floor(i / 4) * 28, 8, 12, 1, p.fill(0)));
  },
  schalter: (p) => {
    row(4, (i) => {
      p.box(12 + i * 35, 34, 30, 54, 3, p.grey);
      p.box(18 + i * 35, i % 2 ? 40 : 60, 18, 22, 2, p.fill(i % 2 ? 3 : 0));
    });
  },
  perlen: (p) => {
    p.path([
      [6, 60],
      [154, 60],
    ]);
    row(8, (i) => p.disc(20 + i * 17, 60, 8, p.fill([0, 3, 0, 0, 3, 3, 0, 3][i]!)));
  },
  wuerfel: (p) => {
    p.box(46, 26, 68, 68, 9, p.grey);
    [
      [62, 42],
      [98, 42],
      [80, 60],
      [62, 78],
      [98, 78],
    ].forEach(([x, y]) => p.disc(x!, y!, 5, p.fill(0, 0.9)));
  },
  klemmbrett: (p) => {
    p.box(42, 16, 76, 94, 5, p.fill(3));
    p.box(50, 28, 60, 74, 2, p.grey);
    p.box(66, 10, 28, 14, 3, p.fill(0));
    row(4, (i) =>
      p.path([
        [58, 44 + i * 14],
        [102, 44 + i * 14],
      ]),
    );
  },
  umschlag: (p) => {
    p.box(20, 26, 120, 72, 3, p.fill(3, 0.25));
    p.path([
      [20, 28],
      [80, 70],
      [140, 28],
    ]);
  },
  schreibmaschine: (p) => {
    p.box(46, 8, 68, 34, 1, p.grey);
    p.box(26, 40, 108, 14, 6, p.fill(4));
    p.path(
      [
        [34, 54],
        [126, 54],
        [142, 106],
        [18, 106],
      ],
      p.fill(0),
      true,
    );
    row(3, (k) => row(7, (i) => p.disc(40 + i * 13.5, 66 + k * 13, 4, p.grey)));
  },
  globus: (p) => {
    p.disc(80, 52, 38, p.fill(0));
    p.oval(80, 52, 16, 38);
    p.path([
      [42, 52],
      [118, 52],
    ]);
    p.path([
      [80, 90],
      [80, 104],
    ]);
    p.path([
      [56, 106],
      [104, 106],
    ]);
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  woerterbuch: (p) => {
    p.box(34, 14, 92, 92, 4, p.fill(1));
    p.box(44, 14, 78, 84, 2, p.fill(1, 0.3));
    p.path([
      [58, 36],
      [108, 36],
    ]);
    p.path([
      [58, 48],
      [94, 48],
    ]);
  },
  handy: (p) => {
    p.box(52, 8, 56, 104, 9, p.grey);
    p.box(58, 20, 44, 76, 2, p.fill(0));
    p.disc(80, 54, 14, p.fill(3));
    p.disc(75, 50, 1.5);
    p.disc(85, 50, 1.5);
  },
  // Papierstreifen: je Spalte acht Löcher oder keine, dazu die kleinen Führungslöcher
  lochstreifen: (p) => {
    p.box(6, 24, 148, 72, 2, p.fill(3, 0.35));
    const codes = [0x48, 0x41, 0x4c, 0x4c, 0x4f, 0x21, 0x37, 0x62];
    codes.forEach((c, i) =>
      row(8, (k) => {
        if ((c >> k) & 1) p.disc(19 + i * 17.5, 32 + k * 8, 3, p.fill(0, 0.9));
      }),
    );
  },
  morsetaste: (p) => {
    p.box(16, 86, 128, 14, 3, p.fill(3));
    p.box(70, 60, 14, 26, 2, p.grey);
    p.path([
      [28, 62],
      [128, 54],
    ]);
    p.box(112, 40, 30, 12, 5, p.fill(0));
    p.box(122, 52, 8, 12, 1, p.grey);
    p.box(118, 76, 16, 10, 1, p.grey);
  },
  smiley: (p) => {
    p.disc(80, 60, 46, p.fill(3));
    p.disc(64, 48, 5, p.fill(0, 0.9));
    p.disc(96, 48, 5, p.fill(0, 0.9));
    p.path([
      [54, 72],
      [64, 84],
      [80, 89],
      [96, 84],
      [106, 72],
    ]);
  },
};
