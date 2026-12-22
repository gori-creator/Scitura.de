/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  zollstock: 'zollstock.webp',
  fahrkarten: 'fahrkarten.webp',
  heizung: 'heizung.webp',
  rakete: 'rakete.webp',
  bauplan: 'bauplan.webp',
  kochbuch: 'kochbuch.webp',
  waschmaschine: 'waschmaschine.webp',
  weiche: 'weiche.webp',
  eierkarton: 'eierkarton.webp',
  fliesen: 'fliesen.webp',
  bausteine: 'bausteine.webp',
  spielwuerfel: 'spielwuerfel.webp',
  notizblock: 'notizblock.webp',
  lupe: 'lupe.webp',
  sanduhr: 'sanduhr.webp',
  puzzle: 'puzzle.webp',
  abakus: 'abakus.webp',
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

const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  zollstock: (p) => {
    const turn: [number, number][] = [
      [14, 92],
      [52, 30],
      [84, 96],
      [118, 32],
      [146, 84],
    ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [turn[i]!, turn[i + 1]!];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [(-(b[1] - a[1]) / d) * 6, ((b[0] - a[0]) / d) * 6];
      p.path(
        [
          [a[0] + nx, a[1] + ny],
          [b[0] + nx, b[1] + ny],
          [b[0] - nx, b[1] - ny],
          [a[0] - nx, a[1] - ny],
        ],
        p.fill(3, 0.4),
        true,
      );
      for (let k = 1; k < 7; k++) {
        const [x, y] = [a[0] + ((b[0] - a[0]) * k) / 7, a[1] + ((b[1] - a[1]) * k) / 7];
        p.path([
          [x + nx, y + ny],
          [x + nx * 0.2, y + ny * 0.2],
        ]);
      }
    }
    turn.slice(1, 4).forEach(([x, y]) => p.disc(x, y, 3, p.grey));
  },
  fahrkarten: (p) => {
    p.path(
      [
        [34, 26],
        [128, 14],
        [134, 58],
        [40, 70],
      ],
      p.fill(0, 0.35),
      true,
    );
    p.path(
      [
        [24, 58],
        [126, 58],
        [126, 104],
        [24, 104],
      ],
      p.fill(3, 0.45),
      true,
    );
    p.path([
      [96, 58],
      [96, 104],
    ]);
    p.path([
      [34, 74],
      [84, 74],
    ]);
    p.path([
      [34, 86],
      [70, 86],
    ]);
    p.disc(111, 81, 7, p.grey);
  },
  heizung: (p) => {
    for (let k = 0; k < 6; k++) p.box(20 + k * 16, 22, 13, 84, 5, p.grey);
    p.path([
      [20, 34],
      [113, 34],
    ]);
    p.path([
      [20, 94],
      [113, 94],
    ]);
    p.box(114, 58, 12, 20, 2, p.fill(0, 0.35));
    p.box(126, 52, 24, 32, 6, p.fill(1, 0.4));
    [60, 68, 76].forEach((y) =>
      p.path([
        [131, y],
        [146, y],
      ]),
    );
  },
  rakete: (p) => {
    p.path(
      [
        [64, 82],
        [44, 104],
        [64, 100],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.path(
      [
        [96, 82],
        [116, 104],
        [96, 100],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.path(
      [
        [64, 100],
        [64, 40],
        [80, 8],
        [96, 40],
        [96, 100],
      ],
      p.fill(0, 0.4),
      true,
    );
    p.disc(80, 50, 9, p.grey);
    p.path(
      [
        [70, 100],
        [80, 118],
        [90, 100],
      ],
      p.fill(3, 0.6),
      true,
    );
  },
  bauplan: (p) => {
    p.box(20, 14, 120, 92, 3, p.fill(0, 0.4));
    p.box(34, 28, 92, 64, 0);
    p.path([
      [78, 28],
      [78, 62],
    ]);
    p.path([
      [34, 62],
      [98, 62],
    ]);
    p.path([
      [112, 62],
      [126, 62],
    ]);
    p.path([
      [78, 78],
      [78, 92],
    ]);
  },
  kochbuch: (p) => {
    p.path(
      [
        [80, 30],
        [22, 22],
        [22, 98],
        [80, 106],
        [138, 98],
        [138, 22],
      ],
      p.grey,
      true,
    );
    p.path([
      [80, 30],
      [80, 106],
    ]);
    [42, 54, 66, 78].forEach((y) =>
      p.path([
        [32, y - 2],
        [70, y + 3],
      ]),
    );
    p.disc(110, 54, 16, p.fill(3, 0.45));
    p.disc(110, 54, 9, p.fill(1, 0.3));
    p.path([
      [92, 86],
      [128, 81],
    ]);
  },
  waschmaschine: (p) => {
    p.box(36, 8, 88, 106, 5, p.grey);
    p.path([
      [36, 30],
      [124, 30],
    ]);
    p.disc(110, 19, 6, p.fill(0, 0.4));
    p.box(44, 14, 30, 10, 2);
    p.disc(80, 72, 31, p.fill(0, 0.2));
    p.disc(80, 72, 23, p.fill(0, 0.45));
    p.path([
      [60, 76],
      [70, 70],
      [80, 78],
      [90, 70],
      [100, 76],
    ]);
  },
  weiche: (p) => {
    for (let k = 0; k < 7; k++)
      p.path([
        [20 + k * 19, 84],
        [20 + k * 19, 106],
      ]);
    p.path([
      [10, 88],
      [150, 88],
    ]);
    p.path([
      [10, 102],
      [150, 102],
    ]);
    p.path(
      [
        [44, 88],
        [84, 68],
        [146, 20],
      ],
      p.grey,
    );
    p.path(
      [
        [58, 102],
        [98, 76],
        [154, 34],
      ],
      p.grey,
    );
    for (let k = 0; k < 4; k++)
      p.path([
        [88 + k * 16, 60 - k * 13],
        [102 + k * 16, 78 - k * 13],
      ]);
  },
  eierkarton: (p) => {
    p.path(
      [
        [22, 58],
        [138, 58],
        [128, 106],
        [32, 106],
      ],
      p.grey,
      true,
    );
    for (let k = 0; k < 5; k++) p.oval(40 + k * 20, 52, 9, 13, p.fill(3, 0.35));
    p.path([
      [22, 66],
      [138, 66],
    ]);
  },
  fliesen: (p) => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.box(24 + i * 28, 18 + k * 28, 28, 28, 0, (i + k) % 2 ? p.fill(0, 0.4) : p.grey);
  },
  bausteine: (p) => {
    p.box(24, 66, 52, 40, 3, p.fill(0, 0.5));
    p.box(82, 66, 52, 40, 3, p.fill(2, 0.5));
    p.box(52, 26, 52, 40, 3, p.fill(3, 0.5));
    p.path([
      [104, 26],
      [118, 14],
      [66, 14],
      [52, 26],
    ]);
  },
  abakus: (p) => {
    p.box(22, 12, 116, 96, 4);
    [32, 52, 72, 92].forEach((y, row) => {
      p.path([
        [22, y],
        [138, y],
      ]);
      for (let k = 0; k < 6; k++) p.oval((k < row + 1 ? 32 : 76) + k * 10, y, 5, 8, p.fill(row, 0.5));
    });
  },
  spielwuerfel: (p) => {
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
  notizblock: (p) => {
    row(4, (i) => p.box(38 - i * 3, 30 - i * 5, 84, 78, 3, p.fill(3, 0.3)));
    row(3, (i) =>
      p.path([
        [42, 38 + i * 18],
        [98, 38 + i * 18],
      ]),
    );
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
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
  puzzle: (p) => {
    p.box(24, 16, 52, 44, 3, p.fill(0, 0.45));
    p.box(84, 60, 52, 44, 3, p.fill(2, 0.45));
    p.box(24, 60, 52, 44, 3, p.fill(3, 0.45));
    p.disc(50, 60, 9, p.fill(0, 0.6));
    p.disc(76, 82, 9, p.fill(3, 0.6));
    p.box(94, 12, 52, 40, 3, p.fill(1, 0.45));
  },
};
