/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  petrischale: 'petrischale.webp',
  schneeflocke: 'schneeflocke.webp',
  muschelschale: 'muschelschale.webp',
  fliesen: 'fliesen.webp',
  karopapier: 'karopapier.webp',
  mosaik: 'mosaik.webp',
  puzzle: 'puzzle.webp',
  auto: 'auto.webp',
  kegelschnecke: 'kegelschnecke.webp',
  gobrett: 'gobrett.webp',
  stau: 'stau.webp',
  waldbrand: 'waldbrand.webp',
  domino: 'domino.webp',
  schachbrett: 'schachbrett.webp',
  webstoff: 'webstoff.webp',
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
const line = (p: Pen, ...pts: P[]): void => p.path(pts);
/** Quadratisches Raster mit gefärbten Feldern. */
function board(p: Pen, n: number, x: number, y: number, c: number, on: (i: number, j: number) => string | undefined): void {
  row(n, (j) => row(n, (i) => p.box(x + i * c, y + j * c, c, c, 0, on(i, j) ?? p.grey)));
}
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  petrischale: (p) => {
    p.oval(80, 64, 62, 42, p.grey);
    p.oval(80, 60, 54, 35, p.fill(3, 0.2));
    for (const [x, y, s] of [
      [58, 50, 7],
      [84, 44, 5],
      [102, 62, 8],
      [72, 72, 6],
      [92, 78, 4],
    ] as const)
      p.disc(x, y, s, p.fill(2, 0.5));
  },
  schneeflocke: (p) =>
    row(6, (i) => {
      const a = (i * Math.PI) / 3;
      const at = (r: number, d = 0): P => [80 + r * Math.cos(a + d), 60 + r * Math.sin(a + d)];
      line(p, [80, 60], at(48));
      line(p, at(40, 0.35), at(28), at(40, -0.35));
    }),
  muschelschale: (p) => {
    p.path(
      [
        [80, 104],
        [28, 50],
        [44, 26],
        [80, 16],
        [116, 26],
        [132, 50],
      ] as P[],
      p.fill(3, 0.3),
      true,
    );
    for (const x of [44, 62, 80, 98, 116]) line(p, [80, 104], [x, 24]);
  },
  fliesen: (p) => board(p, 4, 32, 12, 24, (i, j) => ((i + j) % 2 ? p.fill(0, 0.3) : undefined)),
  karopapier: (p) => board(p, 6, 32, 12, 16, () => undefined),
  mosaik: (p) => board(p, 6, 32, 12, 16, (i, j) => p.fill((i * 2 + j) % 4, 0.45)),
  puzzle: (p) => {
    p.box(34, 30, 60, 60, 4, p.fill(0, 0.3));
    p.disc(102, 60, 12, p.fill(0, 0.3));
  },
  auto: (p) => {
    p.box(24, 34, 112, 52, 18, p.fill(0, 0.4));
    p.box(52, 40, 44, 40, 8, p.grey);
    line(p, [98, 42], [110, 48], [110, 72], [98, 78]);
  },
  kegelschnecke: (p) => {
    p.path(
      [
        [80, 110],
        [44, 40],
        [58, 22],
        [80, 10],
        [102, 22],
        [116, 40],
      ] as P[],
      p.fill(3, 0.25),
      true,
    );
    for (const [x, y] of [
      [66, 38],
      [92, 38],
      [79, 56],
      [70, 74],
      [90, 72],
    ] as const)
      p.path(
        [
          [x, y - 8],
          [x + 9, y + 7],
          [x - 9, y + 7],
        ] as P[],
        p.fill(1, 0.4),
        true,
      );
  },
  gobrett: (p) => {
    p.box(28, 8, 104, 104, 3, p.fill(3, 0.25));
    row(5, (i) => {
      line(p, [40 + i * 20, 20], [40 + i * 20, 100]);
      line(p, [40, 20 + i * 20], [120, 20 + i * 20]);
    });
    p.disc(80, 40, 9, p.fill(0, 0.9));
    p.disc(100, 60, 9, p.fill(0, 0.9));
    p.disc(60, 80, 9, p.fill(0, 0.9));
  },
  stau: (p) => {
    p.box(6, 24, 148, 72, 2, p.grey);
    row(2, (j) => row(4, (i) => p.box(9 + i * 36 + j * 6, 32 + j * 34, 28, 20, 6, p.fill((i + j) % 4, 0.45))));
  },
  waldbrand: (p) => {
    row(4, (i) =>
      p.path(
        [
          [24 + i * 34, 96],
          [38 + i * 34, 30],
          [52 + i * 34, 96],
        ] as P[],
        p.fill(i < 2 ? 2 : 3, 0.45),
        true,
      ),
    );
    p.path(
      [
        [88, 98],
        [94, 66],
        [104, 80],
        [112, 54],
        [122, 78],
        [130, 66],
        [136, 98],
      ] as P[],
      p.fill(1, 0.5),
      true,
    );
  },
  domino: (p) =>
    row(6, (i) => {
      const x = 20 + i * 22;
      const d = Math.max(0, 24 - i * 8);
      p.path(
        [
          [x, 96],
          [x + d, 40],
          [x + d + 9, 44],
          [x + 9, 96],
        ] as P[],
        p.fill(0, 0.35),
        true,
      );
    }),
  schachbrett: (p) => board(p, 8, 32, 12, 12, (i, j) => ((i + j) % 2 ? p.fill(3, 0.7) : undefined)),
  webstoff: (p) => row(6, (j) => row(9, (i) => p.box(26 + i * 12, 14 + j * 16, 12, 16, 1, (i + 2 * j) % 4 < 2 ? p.fill(0, 0.5) : p.fill(3, 0.3)))),
};
