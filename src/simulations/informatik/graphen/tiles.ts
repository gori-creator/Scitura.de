/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  freundschaftsbaender: 'freundschaftsbaender.webp',
  einbahnstrasse: 'einbahnstrasse.webp',
  landkarte: 'landkarte.webp',
  adressbuch: 'adressbuch.webp',
  schachbrett: 'schachbrett.webp',
  wasserringe: 'wasserringe.webp',
  wollknaeuel: 'wollknaeuel.webp',
  kabeltrommel: 'kabeltrommel.webp',
  schneepflug: 'schneepflug.webp',
  koffer: 'koffer.webp',
  steinbruecke: 'steinbruecke.webp',
  spinnennetz: 'spinnennetz.webp',
  heckenlabyrinth: 'heckenlabyrinth.webp',
  netzwerkkabel: 'netzwerkkabel.webp',
  erde: 'erde.webp',
  briefkaesten: 'briefkaesten.webp',
  strassensperre: 'strassensperre.webp',
  puzzle: 'puzzle.webp',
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

/** Regelmäßige Reihe von Kästen. */
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};

const ring = (n: number, cx: number, cy: number, r: number): [number, number][] => Array.from({ length: n }, (_, i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)]);

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  freundschaftsbaender: (p) => {
    p.oval(58, 60, 40, 30, p.fill(0, 0.3));
    p.oval(58, 60, 28, 19, p.grey);
    p.oval(102, 62, 40, 30, p.fill(1, 0.3));
    p.oval(102, 62, 28, 19, p.grey);
  },
  einbahnstrasse: (p) => {
    p.box(76, 74, 8, 44, 1, p.grey);
    p.box(16, 26, 128, 48, 5, p.fill(0, 0.6));
    p.path(
      [
        [34, 44],
        [96, 44],
        [96, 34],
        [126, 50],
        [96, 66],
        [96, 56],
        [34, 56],
      ],
      p.grey,
      true,
    );
  },
  landkarte: (p) => {
    p.path(
      [
        [12, 24],
        [56, 12],
        [104, 24],
        [148, 12],
        [148, 98],
        [104, 110],
        [56, 98],
        [12, 110],
      ],
      p.fill(2, 0.25),
      true,
    );
    p.path([
      [56, 12],
      [56, 98],
    ]);
    p.path([
      [104, 24],
      [104, 110],
    ]);
    p.path([
      [34, 80],
      [80, 44],
      [126, 70],
    ]);
    p.disc(34, 80, 6, p.fill(1, 0.7));
    p.disc(80, 44, 6, p.fill(1, 0.7));
    p.disc(126, 70, 6, p.fill(1, 0.7));
  },
  adressbuch: (p) => {
    p.box(38, 10, 78, 100, 5, p.fill(3, 0.4));
    row(4, (i) => p.box(116, 18 + i * 22, 12, 18, 2, p.fill(i, 0.6)));
    p.disc(77, 46, 14, p.grey);
    p.path([
      [56, 78],
      [98, 78],
    ]);
    p.path([
      [56, 90],
      [98, 90],
    ]);
  },
  schachbrett: (p) => {
    row(6, (i) => row(6, (j) => p.box(32 + j * 16, 12 + i * 16, 16, 16, 0, (i + j) % 2 ? p.fill(4, 0.5) : p.grey)));
  },
  wasserringe: (p) => {
    row(4, (i) => p.oval(80, 66, 70 - i * 18, 40 - i * 10, p.fill(0, 0.12)));
    p.disc(80, 66, 5, p.fill(0, 0.7));
  },
  wollknaeuel: (p) => {
    p.disc(66, 58, 44, p.fill(1, 0.45));
    p.path([
      [30, 40],
      [70, 60],
      [96, 88],
    ]);
    p.path([
      [44, 24],
      [78, 46],
      [106, 72],
    ]);
    p.path([
      [28, 74],
      [60, 50],
      [96, 28],
    ]);
    p.path([
      [80, 100],
      [112, 110],
      [130, 96],
      [152, 106],
    ]);
  },
  kabeltrommel: (p) => {
    p.disc(56, 60, 48, p.fill(3, 0.35));
    p.disc(104, 60, 48, p.fill(3, 0.35));
    row(5, (i) => p.box(62 + i * 7, 30, 7, 60, 2, p.fill(0, 0.5)));
    p.disc(104, 60, 8, p.grey);
  },
  schneepflug: (p) => {
    p.box(56, 34, 70, 44, 5, p.fill(3, 0.6));
    p.box(62, 40, 26, 18, 3, p.fill(0, 0.3));
    p.path(
      [
        [54, 50],
        [26, 44],
        [18, 90],
        [54, 84],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.disc(74, 88, 12, p.grey);
    p.disc(114, 88, 12, p.grey);
    p.path([
      [8, 102],
      [152, 102],
    ]);
  },
  koffer: (p) => {
    p.box(62, 12, 36, 20, 6);
    p.box(26, 28, 108, 78, 9, p.fill(4, 0.45));
    p.path([
      [50, 28],
      [50, 106],
    ]);
    p.path([
      [110, 28],
      [110, 106],
    ]);
  },
  steinbruecke: (p) => {
    p.path(
      [
        [6, 44],
        [80, 26],
        [154, 44],
        [154, 92],
        [122, 92],
        [112, 66],
        [92, 60],
        [80, 92],
        [68, 60],
        [48, 66],
        [38, 92],
        [6, 92],
      ],
      p.grey,
      true,
    );
    p.path([
      [4, 100],
      [156, 100],
    ]);
  },
  spinnennetz: (p) => {
    row(3, (i) => p.path(ring(8, 80, 60, 20 + i * 17), undefined, true));
    ring(8, 80, 60, 56).forEach((q) => p.path([[80, 60], q]));
  },
  heckenlabyrinth: (p) => {
    p.box(24, 8, 112, 104, 2, p.fill(2, 0.3));
    p.path([
      [80, 112],
      [80, 90],
      [44, 90],
      [44, 28],
      [116, 28],
      [116, 90],
    ]);
    p.path([
      [64, 70],
      [64, 48],
      [96, 48],
      [96, 70],
    ]);
  },
  netzwerkkabel: (p) => {
    p.path([
      [6, 96],
      [50, 100],
      [70, 60],
      [96, 60],
    ]);
    p.box(96, 40, 46, 40, 4, p.fill(0, 0.4));
    row(5, (i) =>
      p.path([
        [112 + i * 6, 44],
        [112 + i * 6, 58],
      ]),
    );
  },
  erde: (p) => {
    p.disc(80, 60, 50, p.fill(0, 0.45));
    p.oval(62, 46, 20, 16, p.fill(2, 0.6));
    p.oval(102, 74, 16, 20, p.fill(2, 0.6));
  },
  briefkaesten: (p) => row(6, (i) => p.box(22 + (i % 3) * 40, 16 + Math.floor(i / 3) * 46, 36, 40, 3, p.fill(3, 0.4))),
  strassensperre: (p) => {
    p.box(14, 34, 132, 24, 3, p.grey);
    row(4, (i) =>
      p.path(
        [
          [24 + i * 32, 58],
          [36 + i * 32, 34],
          [50 + i * 32, 34],
          [38 + i * 32, 58],
        ],
        p.fill(1, 0.7),
        true,
      ),
    );
    p.path([
      [34, 58],
      [26, 106],
    ]);
    p.path([
      [126, 58],
      [134, 106],
    ]);
  },
  puzzle: (p) => {
    p.box(24, 16, 52, 44, 3, p.fill(0, 0.45));
    p.box(84, 60, 52, 44, 3, p.fill(2, 0.45));
    p.box(24, 60, 52, 44, 3, p.fill(3, 0.45));
    p.disc(50, 60, 9, p.fill(0, 0.6));
    p.disc(76, 82, 9, p.fill(3, 0.6));
    p.box(94, 12, 52, 40, 3, p.fill(1, 0.45));
  },
};
