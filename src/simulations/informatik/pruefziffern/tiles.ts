/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  scanner: 'kassenscanner.webp',
  bon: 'kassenbon.webp',
  buch: 'buch.webp',
  regal: 'buecherregal.webp',
  handy: 'handy.webp',
  milch: 'milch.webp',
  dose: 'konservendose.webp',
  schachtel: 'medikamentenschachtel.webp',
  korb: 'einkaufskorb.webp',
  band: 'kassenband.webp',
  rolle: 'etikettenrolle.webp',
  lager: 'lagerregal.webp',
  lupe: 'lupe.webp',
  rechner: 'taschenrechner.webp',
  paket: 'paket.webp',
  karte: 'eintrittskarten.webp',
  ausweis: 'ausweiskarte.webp',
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
/** Dunkle Striche verschiedener Breite. */
const bars = (p: Pen, x: number, y: number, h: number): void => [0, 5, 9, 16, 20, 27].forEach((d, i) => p.box(x + d, y, i % 2 ? 2 : 3.5, h, 0, p.fill(4, 0.9)));
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  scanner: (p) => {
    p.path(
      [
        [40, 24],
        [104, 18],
        [112, 44],
        [48, 52],
      ],
      p.fill(0),
      true,
    );
    p.path(
      [
        [56, 52],
        [80, 48],
        [92, 108],
        [66, 110],
      ],
      p.grey,
      true,
    );
    p.path([
      [38, 38],
      [8, 60],
    ]);
  },
  bon: (p) => {
    p.box(50, 8, 60, 104, 1, p.grey);
    row(5, (i) => {
      p.path([
        [58, 24 + i * 13],
        [82, 24 + i * 13],
      ]);
      p.path([
        [92, 24 + i * 13],
        [102, 24 + i * 13],
      ]);
    });
    bars(p, 64, 88, 16);
  },
  buch: (p) => {
    p.box(42, 12, 76, 96, 4, p.fill(0));
    p.box(50, 12, 68, 88, 2, p.fill(0, 0.25));
    p.box(70, 70, 40, 22, 1, p.grey);
    bars(p, 74, 74, 14);
  },
  regal: (p) => {
    p.box(12, 8, 136, 104, 2, p.fill(3, 0.2));
    row(2, (k) => row(8, (i) => p.box(20 + i * 15, 16 + k * 50 + (i % 3) * 4, 12, 36 - (i % 3) * 4, 1, p.fill((i + k) % 5))));
    p.path([
      [12, 58],
      [148, 58],
    ]);
  },
  handy: (p) => {
    p.box(52, 8, 56, 104, 9, p.grey);
    p.box(58, 20, 44, 76, 2, p.fill(0));
    p.disc(80, 54, 14, p.fill(3));
    p.disc(75, 50, 1.5);
    p.disc(85, 50, 1.5);
  },
  milch: (p) => {
    p.box(50, 34, 60, 78, 2, p.fill(0, 0.3));
    p.path(
      [
        [50, 34],
        [62, 14],
        [98, 14],
        [110, 34],
      ],
      p.fill(0),
      true,
    );
    bars(p, 64, 84, 18);
  },
  dose: (p) => {
    p.box(46, 22, 68, 80, 2, p.fill(1, 0.3));
    p.oval(80, 102, 34, 8, p.fill(1, 0.3));
    p.oval(80, 22, 34, 8, p.grey);
    p.box(56, 50, 40, 30, 1, p.grey);
    bars(p, 60, 56, 18);
  },
  schachtel: (p) => {
    p.box(18, 38, 124, 50, 2, p.fill(2, 0.3));
    p.path(
      [
        [18, 38],
        [34, 24],
        [156, 24],
        [142, 38],
      ],
      p.fill(2),
      true,
    );
    bars(p, 100, 50, 26);
    p.box(30, 52, 44, 8, 1, p.grey);
  },
  korb: (p) => {
    p.path(
      [
        [20, 48],
        [140, 48],
        [126, 106],
        [34, 106],
      ],
      p.fill(1),
      true,
    );
    p.path([
      [44, 48],
      [56, 14],
      [104, 14],
      [116, 48],
    ]);
    row(5, (i) =>
      p.path([
        [44 + i * 18, 58],
        [48 + i * 16, 98],
      ]),
    );
  },
  band: (p) => {
    p.box(6, 72, 148, 16, 6, p.grey);
    p.box(20, 42, 30, 30, 2, p.fill(0));
    p.box(64, 28, 20, 44, 3, p.fill(2));
    p.box(100, 52, 40, 20, 2, p.fill(3));
    row(3, (i) => p.disc(24 + i * 56, 98, 7, p.grey));
  },
  rolle: (p) => {
    p.disc(58, 60, 44, p.fill(3, 0.25));
    p.disc(58, 60, 16, p.grey);
    p.box(58, 88, 94, 16, 1, p.grey);
    row(2, (i) => bars(p, 68 + i * 42, 91, 10));
  },
  lager: (p) => {
    row(4, (i) => p.box(12 + i * 44, 8, 4, 104, 0, p.fill(0)));
    row(3, (k) => {
      p.box(10, 38 + k * 34, 142, 4, 0, p.fill(1));
      row(3, (i) => p.box(20 + i * 44, 16 + k * 34 + (i % 2) * 4, 30, 22 - (i % 2) * 4, 1, p.fill(3)));
    });
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  rechner: (p) => {
    p.box(46, 8, 68, 104, 7, p.fill(0, 0.3));
    p.box(54, 16, 52, 20, 2, p.grey);
    row(4, (k) => row(4, (i) => p.box(54 + i * 14, 44 + k * 16, 10, 11, 2, p.fill(i === 3 ? 3 : 4, 0.4))));
  },
  paket: (p) => {
    p.box(26, 32, 108, 74, 2, p.fill(3));
    p.box(72, 32, 16, 74, 0, p.grey);
    p.box(94, 74, 34, 24, 1, p.grey);
    bars(p, 96, 78, 14);
  },
  karte: (p) => {
    p.box(14, 26, 118, 50, 5, p.fill(1, 0.35));
    p.box(28, 46, 118, 50, 5, p.fill(3));
    // Kleines Quadratmuster auf der vorderen Karte
    row(4, (k) => row(4, (i) => (i * k + i + k) % 2 === 0 && p.box(108 + i * 7, 57 + k * 7, 7, 7, 0, p.fill(4, 0.9))));
  },
  ausweis: (p) => {
    p.box(16, 26, 128, 76, 7, p.fill(0, 0.25));
    p.box(26, 38, 34, 42, 2, p.grey);
    row(3, (i) => p.box(70, 40 + i * 14, 60 - i * 10, 6, 1, p.grey));
    bars(p, 104, 82, 14);
  },
};
