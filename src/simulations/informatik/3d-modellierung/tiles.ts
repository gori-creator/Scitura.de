/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  drucker: 'drucker.webp',
  druckkopf: 'druckkopf.webp',
  filament: 'filament.webp',
  lochwuerfel: 'lochwuerfel.webp',
  tasse: 'tasse.webp',
  anhaenger: 'anhaenger.webp',
  spielfigur: 'spielfigur.webp',
  bruecke: 'bruecke.webp',
  spielwuerfel: 'spielwuerfel.webp',
  zahnrad: 'zahnrad.webp',
  stuetzen: 'stuetzen.webp',
  schichtbild: 'schichtbild.webp',
  bausteine: 'bausteine.webp',
  dose: 'konservendose.webp',
  fussball: 'fussball.webp',
  laptop: 'laptop.webp',
  speicherkarte: 'speicherkarte.webp',
  messschieber: 'messschieber.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Foto oder Ersatzgrafik, eingepasst in ein Rechteck. */
export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  drucker: (p) => {
    p.box(30, 12, 100, 96, 5, p.grey);
    p.box(42, 26, 76, 66, 3, p.fill(0, 0.12));
    p.box(38, 92, 84, 8, 2, p.fill(0, 0.5));
    p.path([
      [42, 38],
      [118, 38],
    ]);
    p.box(68, 32, 20, 16, 2, p.fill(1));
    p.path(
      [
        [73, 48],
        [83, 48],
        [78, 56],
      ],
      p.fill(1, 0.8),
      true,
    );
    row(4, (i) => p.box(58 + i, 86 - i * 6, 40 - 2 * i, 6, 1, p.fill(3, 0.6)));
  },
  druckkopf: (p) => {
    p.box(56, 10, 48, 40, 4, p.fill(0));
    p.path(
      [
        [64, 50],
        [96, 50],
        [84, 72],
        [76, 72],
      ],
      p.fill(3, 0.7),
      true,
    );
    p.path([
      [80, 72],
      [80, 84],
    ]);
    row(3, (i) => p.box(26, 84 + i * 9, 108 - (i ? 0 : 54), 9, 4, p.fill(1, 0.55)));
  },
  filament: (p) => {
    p.disc(76, 60, 46, p.fill(1, 0.5));
    row(4, (i) => p.disc(76, 60, 40 - i * 6));
    p.disc(76, 60, 14, p.grey);
    p.path([
      [120, 74],
      [138, 96],
      [150, 92],
    ]);
  },
  lochwuerfel: (p) => {
    cube(p, 0);
    p.box(56, 58, 28, 28, 1, p.grey);
  },
  tasse: (p) => {
    p.box(100, 40, 34, 40, 14);
    p.box(40, 26, 70, 76, 8, p.fill(0));
    p.oval(75, 28, 35, 9, p.grey);
  },
  anhaenger: (p) => {
    p.box(50, 44, 88, 40, 6, p.fill(3));
    p.disc(46, 64, 22, p.fill(3));
    p.disc(40, 64, 8, p.grey);
    p.path([
      [70, 64],
      [122, 64],
    ]);
    p.disc(24, 64, 16);
  },
  spielfigur: (p) => {
    p.oval(80, 102, 34, 9, p.fill(1));
    p.path(
      [
        [56, 98],
        [72, 52],
        [88, 52],
        [104, 98],
      ],
      p.fill(1),
      true,
    );
    p.disc(80, 36, 21, p.fill(1));
  },
  bruecke: (p) => {
    p.box(14, 34, 132, 16, 2, p.fill(0));
    p.box(18, 50, 28, 48, 1, p.fill(0));
    p.box(114, 50, 28, 48, 1, p.fill(0));
    p.path([
      [6, 98],
      [154, 98],
    ]);
  },
  spielwuerfel: (p) => {
    p.box(38, 18, 84, 84, 16, p.fill(0, 0.2));
    for (const [x, y] of [
      [58, 38],
      [102, 38],
      [80, 60],
      [58, 82],
      [102, 82],
    ])
      p.disc(x!, y!, 8, p.fill(1, 0.9));
  },
  zahnrad: (p) => {
    p.path(
      Array.from({ length: 48 }, (_, i): [number, number] => {
        const r = i % 4 < 2 ? 48 : 36;
        const w = (2 * Math.PI * i) / 48;
        return [80 + r * Math.cos(w), 60 + r * Math.sin(w)];
      }),
      p.fill(2),
      true,
    );
    p.disc(80, 60, 11, p.grey);
  },
  stuetzen: (p) => {
    p.path(
      [
        [34, 100],
        [34, 24],
        [130, 24],
        [130, 44],
        [58, 44],
        [58, 100],
      ],
      p.fill(0),
      true,
    );
    row(6, (i) =>
      p.path([
        [70 + i * 11, 46],
        [70 + i * 11, 100],
      ]),
    );
  },
  schichtbild: (p) => {
    row(9, (i) => {
      const w = 116 * Math.sqrt(Math.max(0.08, 1 - (i / 9) ** 2));
      p.box(80 - w / 2, 96 - i * 10, w, 10, 5, p.fill(3, i % 2 ? 0.35 : 0.6));
    });
  },
  bausteine: (p) => {
    p.box(24, 66, 52, 36, 2, p.fill(0));
    p.box(84, 66, 52, 36, 2, p.fill(1));
    p.box(54, 30, 52, 36, 2, p.fill(3));
  },
  dose: (p) => {
    p.box(48, 22, 64, 80, 4, p.fill(4));
    p.oval(80, 22, 32, 9, p.grey);
  },
  fussball: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.12));
    p.path(pent(80, 60, 17), p.fill(0, 0.8), true);
    pent(80, 60, 17).forEach(([x, y]) =>
      p.path([
        [x, y],
        [80 + (x - 80) * 2.4, 60 + (y - 60) * 2.4],
      ]),
    );
  },
  laptop: (p) => {
    p.box(36, 22, 88, 58, 4, p.fill(0, 0.3));
    cube(p, 2, 62, 34, 0.42);
    p.path(
      [
        [28, 84],
        [132, 84],
        [146, 100],
        [14, 100],
      ],
      p.grey,
      true,
    );
  },
  speicherkarte: (p) => {
    p.path(
      [
        [52, 14],
        [96, 14],
        [110, 30],
        [110, 106],
        [52, 106],
      ],
      p.fill(0),
      true,
    );
    row(4, (i) => p.box(58 + i * 10, 20, 6, 16, 1, p.fill(3, 0.8)));
  },
  messschieber: (p) => {
    p.box(14, 40, 132, 14, 2, p.grey);
    p.path(
      [
        [14, 40],
        [30, 40],
        [30, 92],
        [22, 92],
        [14, 70],
      ],
      p.fill(0),
      true,
    );
    p.path(
      [
        [62, 40],
        [98, 40],
        [98, 58],
        [78, 58],
        [70, 92],
        [62, 92],
      ],
      p.fill(0),
      true,
    );
    row(14, (i) =>
      p.path([
        [40 + i * 7, 40],
        [40 + i * 7, i % 5 ? 45 : 49],
      ]),
    );
  },
};
const pent = (cx: number, cy: number, r: number): [number, number][] => Array.from({ length: 5 }, (_, i) => [cx + r * Math.sin((2 * Math.PI * i) / 5), cy - r * Math.cos((2 * Math.PI * i) / 5)]);
/** Würfel in Schrägansicht. */
function cube(p: Pen, color: number, x = 36, y = 38, s = 1): void {
  const at = (a: number, b: number): [number, number] => [x + a * s, y + b * s];
  p.path([at(0, 0), at(68, 0), at(68, 66), at(0, 66)], p.fill(color, 0.5), true);
  p.path([at(0, 0), at(20, -20), at(88, -20), at(68, 0)], p.fill(color, 0.25), true);
  p.path([at(68, 0), at(88, -20), at(88, 46), at(68, 66)], p.fill(color, 0.75), true);
}
