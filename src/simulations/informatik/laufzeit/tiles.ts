/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  rechner: 'taschenrechner.webp',
  zaehler: 'handzaehler.webp',
  eier: 'eierkarton.webp',
  glaeser: 'glaeser-anstossen.webp',
  papier: 'papier-gefaltet.webp',
  reis: 'schachbrett-reis.webp',
  stoppuhr: 'stoppuhr.webp',
  sanduhr: 'sanduhr.webp',
  handy: 'handy.webp',
  laptop: 'laptop.webp',
  server: 'serverschrank.webp',
  hase: 'hase.webp',
  schnecke: 'schnecke.webp',
  lupe: 'lupe.webp',
  buch: 'woerterbuch.webp',
  karten: 'spielkarten-faecher.webp',
  treppe: 'treppe.webp',
  schranke: 'hoehenbegrenzung.webp',
  puzzle: 'puzzle.webp',
  schloss: 'zahlenschloss.webp',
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
  rechner: (p) => {
    p.box(46, 8, 68, 104, 8, p.grey);
    p.box(54, 16, 52, 20, 3, p.fill(2, 0.35));
    for (let i = 0; i < 12; i++) p.box(55 + (i % 3) * 18, 44 + Math.floor(i / 3) * 16, 13, 11, 2, p.fill(i === 11 ? 1 : 0, 0.4));
  },
  zaehler: (p) => {
    p.disc(80, 66, 44, p.fill(0, 0.25));
    p.box(50, 50, 60, 26, 3, p.grey);
    for (const x of [65, 80, 95])
      p.path([
        [x, 50],
        [x, 76],
      ]);
    p.box(72, 6, 16, 16, 3, p.fill(1, 0.5));
  },
  eier: (p) => {
    p.box(14, 26, 132, 76, 8, p.fill(3, 0.3));
    for (let i = 0; i < 15; i++) p.oval(32 + (i % 5) * 24, 42 + Math.floor(i / 5) * 23, 9, 10, p.fill(5, 0.35));
  },
  glaeser: (p) => {
    for (const [x, y, a] of [
      [38, 26, 8],
      [86, 26, -8],
    ] as const) {
      p.path(
        [
          [x + a, y],
          [x + 36 + a, y],
          [x + 28, y + 66],
          [x + 8, y + 66],
        ],
        p.fill(0, 0.2),
        true,
      );
      p.path(
        [
          [x + 3 + a / 2, y + 26],
          [x + 33 + a / 2, y + 26],
          [x + 28, y + 66],
          [x + 8, y + 66],
        ],
        p.fill(3, 0.45),
        true,
      );
    }
    p.path([
      [80, 4],
      [80, 16],
    ]);
  },
  papier: (p) => {
    p.box(18, 22, 124, 80, 1, p.fill(0, 0.12));
    p.path(
      [
        [80, 22],
        [142, 22],
        [128, 12],
        [80, 12],
      ],
      p.fill(0, 0.3),
      true,
    );
    for (const x of [49, 80, 111])
      p.path([
        [x, 22],
        [x, 102],
      ]);
    p.path([
      [18, 62],
      [142, 62],
    ]);
  },
  reis: (p) => {
    for (let i = 0; i < 16; i++) p.box(32 + (i % 4) * 24, 12 + Math.floor(i / 4) * 24, 24, 24, 0, (i + Math.floor(i / 4)) % 2 ? p.fill(3, 0.4) : p.grey);
    [1, 2, 4, 8].forEach((k, x) => {
      for (let i = 0; i < k; i++) p.oval(38 + x * 24 + (i % 3) * 6, 92 + Math.floor(i / 3) * 5, 2.5, 1.5, p.fill(5, 0.8));
    });
  },
  stoppuhr: (p) => {
    p.box(72, 4, 16, 12, 2, p.grey);
    p.disc(80, 66, 46, p.fill(0, 0.15));
    p.path([
      [80, 66],
      [80, 34],
    ]);
    p.path([
      [80, 66],
      [100, 76],
    ]);
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 9, 2, p.fill(3, 0.5));
    p.box(44, 103, 72, 9, 2, p.fill(3, 0.5));
    p.path(
      [
        [54, 17],
        [106, 17],
        [82, 60],
        [106, 103],
        [54, 103],
        [78, 60],
      ],
      p.fill(0, 0.12),
      true,
    );
    p.path(
      [
        [80, 78],
        [100, 103],
        [60, 103],
      ],
      p.fill(3, 0.6),
      true,
    );
  },
  handy: (p) => {
    p.box(54, 6, 52, 108, 9, p.grey);
    p.box(59, 18, 42, 80, 2, p.fill(0, 0.3));
    p.disc(80, 106, 3, p.grey);
  },
  laptop: (p) => {
    p.box(34, 18, 92, 62, 5, p.grey);
    p.box(40, 24, 80, 50, 2, p.fill(0, 0.3));
    p.path(
      [
        [28, 84],
        [132, 84],
        [148, 104],
        [12, 104],
      ],
      p.grey,
      true,
    );
  },
  server: (p) => {
    p.box(48, 6, 64, 108, 4, p.grey);
    for (let i = 0; i < 6; i++) {
      p.box(54, 13 + i * 16, 52, 11, 2, p.fill(0, 0.25));
      p.disc(99, 18.5 + i * 16, 2, p.fill(2, 0.9));
    }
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
  treppe: (p) => {
    for (let i = 0; i < 6; i++) p.box(14 + i * 22, 14 + i * 16, 22, 96 - i * 16, 1, p.grey);
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  buch: (p) => {
    p.box(34, 14, 92, 92, 4, p.fill(1, 0.4));
    p.box(40, 14, 86, 84, 2, p.fill(5, 0.15));
    for (let i = 0; i < 5; i++) p.box(120, 20 + i * 15, 12, 11, 2, p.fill(i % 5, 0.5));
    for (let i = 0; i < 6; i++)
      p.path([
        [52, 28 + i * 11],
        [106, 28 + i * 11],
      ]);
  },
  karten: (p) => {
    for (let i = 0; i < 5; i++)
      p.path(
        [
          [60 + i * 4, 106],
          [14 + i * 26, 34 - (2 - Math.abs(i - 2)) * 9],
          [44 + i * 26, 24 - (2 - Math.abs(i - 2)) * 6],
          [84 + i * 4, 100],
        ],
        p.fill(i % 2, 0.3),
        true,
      );
  },
  schranke: (p) => {
    p.box(14, 14, 10, 98, 2, p.grey);
    p.box(136, 14, 10, 98, 2, p.grey);
    for (let i = 0; i < 7; i++) p.box(24 + i * 16, 22, 16, 13, 0, i % 2 ? p.fill(1, 0.6) : p.grey);
    p.path([
      [40, 35],
      [40, 44],
    ]);
    p.path([
      [120, 35],
      [120, 44],
    ]);
    p.box(50, 66, 60, 34, 8, p.fill(0, 0.35));
    p.disc(63, 102, 8, p.grey);
    p.disc(97, 102, 8, p.grey);
  },
  puzzle: (p) => {
    p.box(22, 20, 50, 42, 3, p.fill(0, 0.35));
    p.disc(76, 41, 8, p.fill(0, 0.35));
    p.box(22, 66, 50, 42, 3, p.fill(2, 0.35));
    p.disc(47, 62, 8, p.fill(2, 0.35));
    p.box(92, 60, 50, 42, 3, p.fill(3, 0.35));
    p.disc(117, 56, 8, p.fill(3, 0.35));
  },
  schloss: (p) => {
    p.path([
      [56, 56],
      [56, 26],
      [66, 12],
      [94, 12],
      [104, 26],
      [104, 56],
    ]);
    p.box(42, 54, 76, 56, 8, p.fill(3, 0.4));
    for (let i = 0; i < 4; i++) p.box(50 + i * 16, 74, 13, 18, 2, p.grey);
  },
};
