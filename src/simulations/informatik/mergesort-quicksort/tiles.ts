/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  hefte: 'schulhefte.webp',
  pizza: 'pizza-geteilt.webp',
  puzzle: 'puzzle.webp',
  karten: 'zwei-kartenstapel.webp',
  reissverschluss: 'reissverschluss.webp',
  aepfel: 'aepfel-sortiert.webp',
  sieb: 'sieb.webp',
  wuerfel: 'wuerfel.webp',
  muenzen: 'gleiche-muenzen.webp',
  waage: 'balkenwaage.webp',
  hase: 'hase.webp',
  schnecke: 'schnecke.webp',
  uhr: 'stoppuhr.webp',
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
      g.arc(x, y, rad, 0, Math.PI * 2);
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  hefte: (p) => {
    for (let i = 0; i < 5; i++) p.box(34 + (i % 2) * 8, 92 - i * 17, 84, 15, 2, p.fill([0, 1, 2, 3, 4][i]!));
  },
  pizza: (p) => {
    p.disc(76, 60, 46, p.fill(3, 0.4));
    p.disc(76, 60, 40, p.fill(1, 0.25));
    p.path([
      [76, 14],
      [76, 106],
    ]);
    p.path([
      [30, 60],
      [122, 60],
    ]);
    for (const [x, y] of [
      [58, 42],
      [96, 40],
      [60, 80],
      [94, 82],
    ] as const)
      p.disc(x, y, 6, p.fill(1, 0.7));
  },
  puzzle: (p) => {
    [
      [28, 14, 0],
      [80, 14, 2],
      [28, 62, 3],
      [92, 70, 1],
    ].forEach(([x, y, c]) => p.box(x!, y!, 48, 44, 4, p.fill(c!)));
    p.disc(80, 36, 8, p.fill(0));
    p.disc(52, 60, 8, p.fill(0));
  },
  karten: (p) => {
    for (const x of [20, 90]) {
      for (let i = 2; i >= 0; i--) p.box(x + i * 6, 24 - i * 5 + 8, 42, 62, 5, p.fill(x < 50 ? 0 : 1, 0.25));
      p.disc(x + 21, 63, 8, p.fill(x < 50 ? 0 : 1));
    }
  },
  reissverschluss: (p) => {
    p.box(28, 6, 34, 108, 4, p.fill(0, 0.3));
    p.box(98, 6, 34, 108, 4, p.fill(0, 0.3));
    for (let i = 0; i < 9; i++) {
      const open = i < 4 ? (4 - i) * 5 : 0;
      p.box(62 - open, 10 + i * 12, 18, 6, 2, p.grey);
      p.box(80 + open, 16 + i * 12, 18, 6, 2, p.grey);
    }
    p.box(70, 52, 20, 18, 4, p.fill(3, 0.7));
  },
  aepfel: (p) => {
    p.box(12, 66, 60, 40, 4, p.fill(3, 0.4));
    p.box(88, 66, 60, 40, 4, p.fill(3, 0.4));
    for (const x of [24, 38, 52, 62]) p.disc(x, 60, 7, p.fill(2, 0.6));
    for (const x of [104, 130]) p.disc(x, 52, 14, p.fill(1, 0.6));
  },
  sieb: (p) => {
    p.oval(80, 40, 58, 18, p.fill(3, 0.35));
    for (let i = -4; i <= 4; i++)
      p.path([
        [80 + i * 12, 40 - 17 * Math.sqrt(Math.max(0, 1 - (i * 12 * i * 12) / 3364))],
        [80 + i * 12, 40 + 17 * Math.sqrt(Math.max(0, 1 - (i * 12 * i * 12) / 3364))],
      ]);
    for (const [x, y] of [
      [62, 34],
      [88, 38],
      [104, 32],
    ] as const)
      p.disc(x, y, 8, p.fill(1, 0.6));
    for (let i = 0; i < 9; i++) p.disc(46 + i * 9, 76 + ((i * 7) % 30), 3, p.fill(0, 0.6));
  },
  wuerfel: (p) => {
    p.box(22, 36, 56, 56, 9, p.fill(0, 0.3));
    p.box(88, 22, 50, 50, 9, p.fill(1, 0.3));
    for (const [x, y] of [
      [36, 50],
      [50, 64],
      [64, 78],
      [100, 34],
      [126, 34],
      [100, 60],
      [126, 60],
      [113, 47],
    ] as const)
      p.disc(x, y, 4, p.grey);
  },
  muenzen: (p) => {
    for (const x of [30, 80, 130]) for (let i = 0; i < 4; i++) p.oval(x, 96 - i * 13, 22, 9, p.fill(3, 0.5));
  },
  waage: (p) => {
    p.path([
      [80, 104],
      [80, 24],
    ]);
    p.path([
      [28, 40],
      [132, 24],
    ]);
    p.box(56, 104, 48, 8, 3, p.grey);
    p.path(
      [
        [10, 72],
        [28, 40],
        [46, 72],
      ],
      p.fill(0, 0.3),
      true,
    );
    p.path(
      [
        [114, 56],
        [132, 24],
        [150, 56],
      ],
      p.fill(1, 0.3),
      true,
    );
  },
  hase: (p) => {
    p.oval(74, 80, 40, 22, p.fill(3, 0.4));
    p.disc(118, 60, 15, p.fill(3, 0.4));
    p.oval(108, 32, 5, 18, p.fill(3, 0.4));
    p.oval(120, 32, 5, 18, p.fill(3, 0.4));
    p.disc(123, 57, 2, p.grey);
    p.disc(34, 72, 7, p.grey);
    p.oval(52, 100, 18, 6, p.fill(3, 0.4));
  },
  schnecke: (p) => {
    p.path(
      [
        [16, 104],
        [30, 92],
        [112, 92],
        [122, 60],
        [138, 60],
        [136, 104],
      ],
      p.fill(2, 0.35),
      true,
    );
    p.disc(70, 66, 32, p.fill(3, 0.45));
    p.disc(72, 68, 20, p.fill(3, 0.3));
    p.disc(74, 70, 9, p.fill(3, 0.3));
    p.path([
      [124, 60],
      [120, 40],
    ]);
    p.path([
      [136, 60],
      [140, 40],
    ]);
  },
  uhr: (p) => {
    p.box(72, 8, 16, 14, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.path([
      [80, 66],
      [80, 34],
    ]);
    p.path([
      [80, 66],
      [102, 78],
    ]);
  },
};
