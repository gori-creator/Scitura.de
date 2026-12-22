/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  navigationsgeraet: 'navigationsgeraet.webp',
  tacho: 'tacho.webp',
  wegweiser: 'wegweiser.webp',
  brotkrumen: 'brotkrumen.webp',
  gummistiefel: 'gummistiefel.webp',
  gutschein: 'gutschein.webp',
  autobahnkreuz: 'autobahnkreuz.webp',
  stau: 'stau.webp',
  lieferwagen: 'lieferwagen.webp',
  ubahnplan: 'ubahnplan.webp',
  klemmbrett: 'klemmbrett.webp',
  landkarte: 'landkarte.webp',
  strassensperre: 'strassensperre.webp',
  stoppuhr: 'stoppuhr.webp',
  muenzen: 'muenzen.webp',
  netzwerkkabel: 'netzwerkkabel.webp',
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
  navigationsgeraet: (p) => {
    p.box(20, 18, 120, 78, 9, p.grey);
    p.box(29, 26, 102, 62, 3, p.fill(0, 0.3));
    p.path([
      [44, 84],
      [52, 62],
      [82, 58],
      [90, 36],
      [118, 32],
    ]);
    p.disc(118, 32, 5, p.fill(1, 0.8));
    p.path(
      [
        [62, 96],
        [54, 112],
        [106, 112],
        [98, 96],
      ],
      p.grey,
      true,
    );
  },
  tacho: (p) => {
    p.disc(80, 66, 50, p.grey);
    row(9, (i) => {
      const a = (-210 + i * 30) * (Math.PI / 180);
      p.path([
        [80 + 40 * Math.cos(a), 66 + 40 * Math.sin(a)],
        [80 + 47 * Math.cos(a), 66 + 47 * Math.sin(a)],
      ]);
    });
    p.path([
      [80, 66],
      [108, 42],
    ]);
    p.disc(80, 66, 6, p.fill(1, 0.8));
  },
  wegweiser: (p) => {
    p.box(76, 10, 8, 104, 2, p.grey);
    p.path(
      [
        [40, 20],
        [116, 20],
        [132, 32],
        [116, 44],
        [40, 44],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.path(
      [
        [120, 54],
        [44, 54],
        [28, 66],
        [44, 78],
        [120, 78],
      ],
      p.fill(3, 0.35),
      true,
    );
  },
  brotkrumen: (p) => {
    p.path([
      [6, 112],
      [40, 74],
      [88, 66],
      [112, 34],
      [154, 12],
    ]);
    row(8, (i) => p.oval(20 + i * 17, 96 - i * 11 + (i % 2) * 6, 6, 4, p.fill(3, 0.7)));
    p.oval(130, 88, 22, 15, p.fill(3, 0.5));
  },
  gummistiefel: (p) => {
    p.path(
      [
        [34, 14],
        [64, 14],
        [62, 74],
        [84, 88],
        [84, 102],
        [32, 102],
      ],
      p.fill(2, 0.5),
      true,
    );
    p.path(
      [
        [88, 20],
        [118, 20],
        [116, 78],
        [140, 92],
        [140, 106],
        [86, 106],
      ],
      p.fill(2, 0.35),
      true,
    );
    p.path([
      [8, 112],
      [152, 112],
    ]);
  },
  gutschein: (p) => {
    p.box(16, 28, 128, 64, 5, p.fill(1, 0.3));
    p.path([
      [106, 28],
      [106, 92],
    ]);
    p.disc(125, 60, 10, p.fill(3, 0.6));
    p.path([
      [30, 48],
      [90, 48],
    ]);
    p.path([
      [30, 62],
      [76, 62],
    ]);
  },
  autobahnkreuz: (p) => {
    p.box(70, 4, 20, 112, 0, p.grey);
    p.box(6, 50, 148, 20, 0, p.fill(0, 0.25));
    p.oval(48, 34, 18, 14);
    p.oval(112, 34, 18, 14);
    p.oval(48, 86, 18, 14);
    p.oval(112, 86, 18, 14);
  },
  stau: (p) => {
    p.path([
      [10, 116],
      [60, 6],
    ]);
    p.path([
      [150, 116],
      [100, 6],
    ]);
    row(3, (i) => {
      const w = 26 - i * 6;
      p.box(76 - w - i, 84 - i * 32, w, w * 0.72, 4, p.fill(i % 2 ? 0 : 1, 0.5));
      p.box(84 + i, 84 - i * 32, w, w * 0.72, 4, p.fill(3, 0.45));
    });
  },
  lieferwagen: (p) => {
    p.box(12, 28, 88, 60, 4, p.grey);
    p.path(
      [
        [100, 46],
        [126, 46],
        [146, 68],
        [146, 88],
        [100, 88],
      ],
      p.fill(0, 0.4),
      true,
    );
    p.disc(40, 92, 12, p.fill(4, 0.5));
    p.disc(122, 92, 12, p.fill(4, 0.5));
  },
  ubahnplan: (p) => {
    p.path([
      [10, 30],
      [60, 30],
      [100, 70],
      [152, 70],
    ]);
    p.path([
      [24, 104],
      [60, 104],
      [100, 34],
      [150, 34],
    ]);
    p.path([
      [10, 66],
      [150, 66],
    ]);
    p.disc(34, 30, 6, p.fill(0, 0.8));
    p.disc(60, 30, 6, p.fill(0, 0.8));
    p.disc(82, 66, 7, p.fill(3, 0.8));
    p.disc(126, 34, 6, p.fill(1, 0.8));
    p.disc(40, 104, 6, p.fill(1, 0.8));
    p.disc(130, 70, 6, p.fill(2, 0.8));
  },
  klemmbrett: (p) => {
    p.box(38, 14, 84, 98, 6, p.fill(3, 0.35));
    p.box(48, 24, 64, 80, 3, p.grey);
    p.box(62, 8, 36, 14, 4, p.fill(0, 0.5));
    for (let i = 0; i < 4; i++) {
      p.box(56, 34 + i * 16, 8, 8, 2);
      p.path([
        [70, 38 + i * 16],
        [104, 38 + i * 16],
      ]);
    }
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
  muenzen: (p) => {
    [
      [40, 3],
      [80, 4],
      [120, 2],
    ].forEach(([x, n]) => {
      for (let i = 0; i < n!; i++) p.box(x! - 17, 92 - i * 11, 34, 10, 5, p.fill(3, 0.6));
    });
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
};
