/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  rucksack: 'rucksack.webp',
  kanister: 'kanister.webp',
  schlafsack: 'schlafsack.webp',
  gaskocher: 'gaskocher.webp',
  reisekoffer: 'reisekoffer.webp',
  nadelkarte: 'nadelkarte.webp',
  leiterplatte: 'leiterplatte.webp',
  globus: 'globus.webp',
  umzugskartons: 'umzugskartons.webp',
  muellauto: 'muellauto.webp',
  zelt: 'zelt.webp',
  kamera: 'kamera.webp',
  buch: 'woerterbuch.webp',
  stoppuhr: 'stoppuhr.webp',
  sanduhr: 'sanduhr.webp',
  muenzen: 'muenzen.webp',
  laptop: 'laptop.webp',
  lieferwagen: 'lieferwagen.webp',
  landkarte: 'landkarte.webp',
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
  rucksack: (p) => {
    p.path([
      [62, 18],
      [66, 8],
      [94, 8],
      [98, 18],
    ]);
    p.box(42, 18, 76, 94, 22, p.fill(0, 0.45));
    p.box(50, 62, 60, 40, 8, p.fill(0, 0.4));
    p.box(30, 60, 14, 40, 6, p.fill(2, 0.4));
    p.box(116, 60, 14, 40, 6, p.fill(2, 0.4));
    p.path([
      [50, 74],
      [110, 74],
    ]);
    p.box(74, 34, 12, 14, 3, p.fill(3, 0.6));
  },
  kanister: (p) => {
    p.path(
      [
        [46, 112],
        [46, 40],
        [62, 22],
        [114, 22],
        [114, 112],
      ],
      p.fill(0, 0.35),
      true,
    );
    p.box(74, 32, 32, 12, 6, p.grey);
    p.box(50, 14, 16, 16, 3, p.fill(1, 0.6));
    p.path([
      [58, 60],
      [102, 98],
    ]);
    p.path([
      [102, 60],
      [58, 98],
    ]);
  },
  schlafsack: (p) => {
    p.box(34, 34, 92, 56, 24, p.fill(2, 0.45));
    p.oval(120, 62, 15, 28, p.fill(2, 0.6));
    p.oval(120, 62, 7, 14, p.grey);
    for (const x of [58, 88]) p.box(x, 32, 8, 60, 2, p.fill(4, 0.6));
  },
  gaskocher: (p) => {
    p.box(50, 62, 60, 48, 10, p.fill(0, 0.4));
    p.box(72, 46, 16, 16, 2, p.grey);
    p.path([
      [46, 34],
      [66, 46],
      [94, 46],
      [114, 34],
    ]);
    p.path(
      [
        [62, 34],
        [70, 12],
        [80, 28],
        [90, 12],
        [98, 34],
      ],
      p.fill(3, 0.5),
      true,
    );
  },
  reisekoffer: (p) => {
    p.path([
      [62, 32],
      [62, 14],
      [98, 14],
      [98, 32],
    ]);
    p.box(24, 32, 112, 74, 9, p.fill(3, 0.5));
    for (const x of [44, 108]) p.box(x, 32, 9, 74, 1, p.grey);
    p.box(74, 58, 12, 10, 2, p.fill(4, 0.6));
  },
  nadelkarte: (p) => {
    p.box(10, 20, 140, 88, 4, p.fill(2, 0.22));
    const at: [number, number][] = [
      [34, 82],
      [62, 46],
      [104, 40],
      [128, 76],
      [84, 92],
    ];
    p.path(at, undefined, true);
    at.forEach(([x, y], i) => {
      p.path([
        [x, y],
        [x, y - 14],
      ]);
      p.disc(x, y - 18, 6, p.fill(i % 4, 0.8));
    });
  },
  leiterplatte: (p) => {
    p.box(14, 16, 132, 88, 4, p.fill(2, 0.4));
    p.box(58, 42, 44, 34, 2, p.fill(4, 0.5));
    p.path([
      [58, 50],
      [34, 50],
      [34, 30],
    ]);
    p.path([
      [58, 68],
      [30, 68],
      [30, 90],
    ]);
    p.path([
      [102, 50],
      [128, 50],
      [128, 30],
    ]);
    p.path([
      [102, 68],
      [122, 68],
      [122, 90],
    ]);
    for (const [x, y] of [
      [34, 30],
      [30, 90],
      [128, 30],
      [122, 90],
      [80, 28],
      [80, 92],
    ] as const)
      p.disc(x, y, 5, p.fill(3, 0.7));
  },
  globus: (p) => {
    p.disc(80, 52, 40, p.fill(0, 0.35));
    p.path(
      [
        [54, 36],
        [74, 28],
        [84, 42],
        [70, 60],
        [56, 54],
      ],
      p.fill(2, 0.6),
      true,
    );
    p.path(
      [
        [90, 56],
        [106, 50],
        [108, 68],
        [94, 76],
      ],
      p.fill(2, 0.6),
      true,
    );
    p.path([
      [80, 92],
      [80, 104],
    ]);
    p.box(52, 104, 56, 8, 3, p.fill(3, 0.5));
  },
  umzugskartons: (p) => {
    p.box(14, 60, 62, 50, 2, p.fill(3, 0.45));
    p.box(84, 60, 62, 50, 2, p.fill(3, 0.55));
    p.box(50, 10, 60, 48, 2, p.fill(3, 0.35));
    for (const [x, y] of [
      [41, 60],
      [111, 60],
      [76, 10],
    ] as const)
      p.box(x, y, 9, 18, 1, p.grey);
  },
  muellauto: (p) => {
    p.path(
      [
        [10, 88],
        [16, 26],
        [92, 22],
        [98, 88],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.path(
      [
        [102, 88],
        [102, 38],
        [132, 38],
        [148, 62],
        [148, 88],
      ],
      p.fill(3, 0.35),
      true,
    );
    p.box(110, 44, 20, 18, 2, p.fill(0, 0.4));
    for (const x of [36, 62, 124]) p.disc(x, 92, 11, p.fill(4, 0.5));
  },
  zelt: (p) => {
    p.path(
      [
        [10, 104],
        [62, 20],
        [118, 20],
        [150, 104],
      ],
      p.fill(2, 0.4),
      true,
    );
    p.path(
      [
        [10, 104],
        [62, 20],
        [104, 104],
      ],
      p.fill(2, 0.5),
      true,
    );
    p.path(
      [
        [62, 40],
        [44, 104],
        [78, 104],
      ],
      p.fill(4, 0.6),
      true,
    );
  },
  kamera: (p) => {
    p.box(18, 34, 124, 72, 8, p.grey);
    p.box(56, 20, 42, 16, 4, p.fill(4, 0.4));
    p.disc(80, 70, 28, p.fill(0, 0.35));
    p.disc(80, 70, 15, p.fill(4, 0.6));
    p.box(114, 42, 18, 10, 2, p.fill(3, 0.6));
  },
  buch: (p) => {
    p.box(30, 14, 100, 92, 5, p.fill(1, 0.45));
    p.box(30, 14, 16, 92, 4, p.fill(1, 0.6));
    p.box(60, 32, 56, 18, 2, p.grey);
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
    p.box(48, 8, 64, 8, 2, p.fill(3, 0.6));
    p.box(48, 104, 64, 8, 2, p.fill(3, 0.6));
    p.path(
      [
        [56, 16],
        [104, 16],
        [83, 60],
        [104, 104],
        [56, 104],
        [77, 60],
      ],
      p.fill(0, 0.15),
      true,
    );
    p.path(
      [
        [62, 104],
        [98, 104],
        [80, 82],
      ],
      p.fill(3, 0.6),
      true,
    );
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
};
