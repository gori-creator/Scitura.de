/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  teetasse: 'teetasse.webp',
  thermometer: 'thermometer.webp',
  petrischale: 'petrischale.webp',
  fisch: 'fisch.webp',
  seerose: 'seerose.webp',
  stausee: 'stausee.webp',
  stoppuhr: 'stoppuhr.webp',
  sanduhr: 'sanduhr.webp',
  sparschwein: 'sparschwein.webp',
  badewanne: 'badewanne.webp',
  wasserhahn: 'wasserhahn.webp',
  kaninchen: 'kaninchen.webp',
  megafon: 'megafon.webp',
  thermostat: 'thermostat.webp',
  schneeball: 'schneeball.webp',
  hefeteig: 'hefeteig.webp',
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  teetasse: (p) => {
    p.disc(122, 66, 16);
    p.box(42, 40, 76, 58, 14, p.fill(0, 0.25));
    p.oval(80, 41, 38, 9, p.fill(3, 0.6));
    p.oval(80, 106, 54, 6, p.grey);
    row(3, (i) =>
      p.path([
        [62 + i * 18, 28],
        [66 + i * 18, 20],
        [62 + i * 18, 12],
      ] as P[]),
    );
  },
  thermometer: (p) => {
    p.box(72, 10, 16, 76, 8, p.grey);
    p.box(77, 42, 6, 46, 3, p.fill(1, 0.7));
    p.disc(80, 96, 14, p.fill(1, 0.7));
    row(5, (i) =>
      p.path([
        [90, 22 + i * 13],
        [100, 22 + i * 13],
      ] as P[]),
    );
  },
  petrischale: (p) => {
    p.disc(80, 60, 50, p.fill(3, 0.2));
    p.disc(80, 60, 44);
    row(14, (i) => p.disc(80 + 34 * Math.sin(i * 2.4) * ((i % 5) / 5 + 0.15), 60 + 34 * Math.cos(i * 2.4) * ((i % 5) / 5 + 0.15), 3 + (i % 3) * 1.6, p.fill(2, 0.5)));
  },
  fisch: (p) => {
    p.path(
      [
        [108, 60],
        [142, 36],
        [136, 60],
        [142, 84],
      ] as P[],
      p.fill(3, 0.4),
      true,
    );
    p.oval(70, 60, 48, 26, p.fill(3, 0.4));
    p.disc(40, 54, 4, p.fill(0, 0.8));
  },
  seerose: (p) => {
    p.oval(80, 88, 60, 18, p.fill(2, 0.45));
    row(7, (i) => {
      const a = Math.PI + ((i + 0.5) * Math.PI) / 7;
      p.path(
        [
          [80, 84],
          [80 + 26 * Math.cos(a - 0.2), 80 + 34 * Math.sin(a - 0.2)],
          [80 + 40 * Math.cos(a), 80 + 52 * Math.sin(a)],
          [80 + 26 * Math.cos(a + 0.2), 80 + 34 * Math.sin(a + 0.2)],
        ] as P[],
        p.fill(1, 0.3),
        true,
      );
    });
  },
  stausee: (p) => {
    p.path(
      [
        [12, 40],
        [88, 40],
        [88, 100],
        [12, 100],
      ] as P[],
      p.fill(0, 0.4),
      true,
    );
    p.path(
      [
        [88, 26],
        [104, 26],
        [126, 100],
        [88, 100],
      ] as P[],
      p.grey,
      true,
    );
    p.box(118, 90, 32, 10, 2, p.fill(0, 0.4));
  },
  stoppuhr: (p) => {
    p.box(73, 8, 14, 12, 3, p.grey);
    p.disc(80, 66, 44, p.fill(0, 0.18));
    row(12, (i) => {
      const a = (i * Math.PI) / 6;
      p.path([
        [80 + 36 * Math.cos(a), 66 + 36 * Math.sin(a)],
        [80 + 41 * Math.cos(a), 66 + 41 * Math.sin(a)],
      ] as P[]);
    });
    p.path([
      [80, 66],
      [100, 44],
    ] as P[]);
  },
  sanduhr: (p) => {
    p.box(46, 10, 68, 8, 3, p.fill(3, 0.5));
    p.box(46, 102, 68, 8, 3, p.fill(3, 0.5));
    p.path(
      [
        [54, 18],
        [106, 18],
        [84, 60],
        [106, 102],
        [54, 102],
        [76, 60],
      ] as P[],
      p.fill(0, 0.15),
      true,
    );
    p.path(
      [
        [60, 100],
        [80, 78],
        [100, 100],
      ] as P[],
      p.fill(3, 0.6),
      true,
    );
  },
  sparschwein: (p) => {
    p.box(50, 82, 12, 22, 3, p.fill(1, 0.4));
    p.box(92, 82, 12, 22, 3, p.fill(1, 0.4));
    p.oval(78, 60, 46, 32, p.fill(1, 0.35));
    p.oval(124, 62, 9, 11, p.fill(1, 0.5));
    p.disc(108, 50, 3, p.fill(0, 0.9));
    p.box(66, 30, 24, 4, 2, p.grey);
  },
  badewanne: (p) => {
    p.box(20, 52, 120, 8, 4, p.grey);
    p.path(
      [
        [26, 60],
        [134, 60],
        [122, 98],
        [38, 98],
      ] as P[],
      p.fill(0, 0.3),
      true,
    );
    p.path([
      [40, 52],
      [40, 26],
      [58, 26],
      [58, 34],
    ] as P[]);
    p.path([
      [58, 38],
      [58, 52],
    ] as P[]);
    p.box(44, 98, 8, 8, 2, p.grey);
    p.box(108, 98, 8, 8, 2, p.grey);
  },
  wasserhahn: (p) => {
    p.box(20, 40, 70, 18, 5, p.grey);
    p.box(76, 40, 20, 36, 5, p.grey);
    p.box(48, 20, 8, 20, 2, p.grey);
    p.box(34, 12, 36, 9, 4, p.fill(0, 0.4));
    p.path(
      [
        [86, 84],
        [79, 97],
        [86, 106],
        [93, 97],
      ] as P[],
      p.fill(0, 0.6),
      true,
    );
  },
  kaninchen: (p) => {
    p.oval(68, 28, 8, 24, p.fill(3, 0.4));
    p.oval(92, 28, 8, 24, p.fill(3, 0.4));
    p.oval(80, 90, 34, 24, p.fill(3, 0.3));
    p.disc(80, 60, 24, p.fill(3, 0.4));
    p.disc(71, 56, 3, p.fill(0, 0.9));
    p.disc(89, 56, 3, p.fill(0, 0.9));
    p.disc(80, 66, 3, p.fill(1, 0.7));
  },
  megafon: (p) => {
    p.path(
      [
        [40, 48],
        [110, 22],
        [110, 92],
        [40, 70],
      ] as P[],
      p.fill(1, 0.4),
      true,
    );
    p.box(26, 48, 16, 22, 4, p.grey);
    p.path(
      [
        [54, 75],
        [68, 79],
        [64, 102],
        [52, 102],
      ] as P[],
      p.grey,
      true,
    );
    row(3, (i) =>
      p.path([
        [122, 38 + i * 19],
        [140, 32 + i * 25],
      ] as P[]),
    );
  },
  thermostat: (p) => {
    p.box(16, 46, 40, 26, 4, p.grey);
    p.disc(92, 59, 40, p.fill(0, 0.2));
    p.disc(92, 59, 26, p.grey);
    row(9, (i) => {
      const a = Math.PI * (0.75 + (i * 1.5) / 8);
      p.path([
        [92 + 31 * Math.cos(a), 59 + 31 * Math.sin(a)],
        [92 + 37 * Math.cos(a), 59 + 37 * Math.sin(a)],
      ] as P[]);
    });
    p.path([
      [92, 59],
      [92, 36],
    ] as P[]);
  },
  schneeball: (p) => {
    p.path(
      [
        [10, 40],
        [150, 104],
        [10, 104],
      ] as P[],
      p.fill(0, 0.15),
      true,
    );
    p.disc(40, 44, 9, p.grey);
    p.disc(70, 50, 15, p.grey);
    p.disc(110, 60, 24, p.grey);
  },
  hefeteig: (p) => {
    p.oval(80, 54, 48, 26, p.fill(3, 0.45));
    p.path(
      [
        [24, 56],
        [136, 56],
        [116, 102],
        [44, 102],
      ] as P[],
      p.fill(0, 0.3),
      true,
    );
  },
};
