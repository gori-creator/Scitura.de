/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  brezel: 'brezel.webp',
  saft: 'orangensaft.webp',
  apfel: 'apfel.webp',
  muenzen: 'muenzen.webp',
  sandgrube: 'sandgrube.webp',
  massband: 'massband.webp',
  thermometer: 'thermometer.webp',
  wetterstation: 'wetterstation.webp',
  bon: 'kassenbon.webp',
  preisschild: 'preisschild.webp',
  zaehlrahmen: 'zaehlrahmen.webp',
  papier: 'karopapier.webp',
  rotstift: 'rotstift.webp',
  regenschirm: 'regenschirm.webp',
  paket: 'paket.webp',
  messbecher: 'messbecher.webp',
  einkaufswagen: 'einkaufswagen.webp',
  laptop: 'laptop.webp',
  sparschwein: 'sparschwein.webp',
  regal: 'buecherregal.webp',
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
  laptop: (p) => {
    p.box(34, 18, 92, 62, 4, p.grey);
    p.box(40, 24, 80, 50, 1, p.fill(0, 0.3));
    p.path(
      [
        [34, 82],
        [126, 82],
        [146, 102],
        [14, 102],
      ],
      p.grey,
      true,
    );
  },
  regal: (p) => {
    p.box(24, 8, 112, 104, 3, p.grey);
    row(3, (i) => row(8, (k) => p.box(30 + k * 13, 14 + i * 33, 10, 26, 1, p.fill((i + k) % 5, 0.4))));
  },
  brezel: (p) => {
    row(3, (i) => p.disc([54, 106, 80][i]!, [48, 48, 78][i]!, 26, p.fill(3, 0.35)));
    row(3, (i) => p.disc([54, 106, 80][i]!, [48, 48, 78][i]!, 13, p.grey));
  },
  saft: (p) => {
    p.path(
      [
        [50, 16],
        [110, 16],
        [102, 110],
        [58, 110],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [53, 40],
        [107, 40],
        [102, 110],
        [58, 110],
      ],
      p.fill(3),
      true,
    );
    p.path([
      [84, 60],
      [98, 4],
    ]);
  },
  apfel: (p) => {
    p.disc(66, 68, 32, p.fill(1));
    p.disc(94, 68, 32, p.fill(1));
    p.path([
      [80, 42],
      [86, 16],
    ]);
    p.path(
      [
        [86, 24],
        [108, 14],
        [100, 32],
      ],
      p.fill(2),
      true,
    );
  },
  muenzen: (p) => {
    row(4, (i) => p.box(34, 92 - i * 12, 44, 12, 5, p.fill(3)));
    row(2, (i) => p.box(86, 92 - i * 12, 44, 12, 5, p.fill(0, 0.3)));
    p.disc(106, 52, 20, p.fill(3, 0.6));
  },
  sandgrube: (p) => {
    p.path(
      [
        [10, 100],
        [40, 40],
        [150, 40],
        [150, 100],
      ],
      p.fill(3, 0.3),
      true,
    );
    p.box(6, 100, 146, 12, 2, p.grey);
    row(3, (i) => p.disc(76 + i * 24, 62 + (i % 2) * 18, 5, p.grey));
  },
  massband: (p) => {
    p.disc(58, 56, 42, p.fill(3));
    p.disc(58, 56, 14, p.grey);
    p.box(58, 86, 94, 13, 1, p.fill(3, 0.25));
    row(8, (i) =>
      p.path([
        [70 + i * 10, 86],
        [70 + i * 10, i % 2 ? 91 : 94],
      ]),
    );
  },
  thermometer: (p) => {
    p.box(70, 8, 20, 80, 10, p.grey);
    p.disc(80, 94, 18, p.fill(1, 0.7));
    p.box(76, 44, 8, 40, 2, p.fill(1, 0.7));
    row(5, (i) =>
      p.path([
        [94, 20 + i * 14],
        [104, 20 + i * 14],
      ]),
    );
  },
  wetterstation: (p) => {
    p.path([
      [80, 30],
      [80, 114],
    ]);
    p.path([
      [52, 30],
      [108, 30],
    ]);
    row(2, (i) => p.disc(48 + i * 64, 30, 9, p.fill(0)));
    p.box(60, 50, 40, 34, 3, p.grey);
    row(4, (i) =>
      p.path([
        [60, 57 + i * 7],
        [100, 57 + i * 7],
      ]),
    );
  },
  bon: (p) => {
    p.path(
      [
        [48, 6],
        [112, 6],
        [112, 110],
        [104, 104],
        [96, 110],
        [88, 104],
        [80, 110],
        [72, 104],
        [64, 110],
        [56, 104],
        [48, 110],
      ],
      p.grey,
      true,
    );
    row(5, (i) =>
      p.path([
        [56, 22 + i * 14],
        [84, 22 + i * 14],
      ]),
    );
    row(5, (i) =>
      p.path([
        [94, 22 + i * 14],
        [104, 22 + i * 14],
      ]),
    );
  },
  preisschild: (p) => {
    p.path(
      [
        [20, 60],
        [50, 26],
        [144, 26],
        [144, 94],
        [50, 94],
      ],
      p.fill(3, 0.3),
      true,
    );
    p.disc(46, 60, 7, p.grey);
    p.path([
      [46, 60],
      [18, 24],
      [6, 30],
    ]);
  },
  zaehlrahmen: (p) => {
    p.box(16, 10, 128, 100, 4, p.grey);
    row(5, (i) => {
      p.path([
        [16, 24 + i * 18],
        [144, 24 + i * 18],
      ]);
      row(6, (k) => p.disc(k < i + 1 ? 28 + k * 13 : 68 + k * 13, 24 + i * 18, 6, p.fill(i, 0.6)));
    });
  },
  papier: (p) => {
    p.box(30, 6, 88, 108, 2, p.grey);
    row(6, (i) =>
      p.path([
        [30, 22 + i * 16],
        [118, 22 + i * 16],
      ]),
    );
    row(4, (i) =>
      p.path([
        [48 + i * 18, 6],
        [48 + i * 18, 114],
      ]),
    );
    p.path(
      [
        [96, 92],
        [140, 36],
        [148, 42],
        [104, 98],
        [92, 102],
      ],
      p.fill(3),
      true,
    );
  },
  rotstift: (p) => {
    p.box(14, 16, 96, 92, 2, p.grey);
    row(5, (i) =>
      p.path([
        [24, 32 + i * 15],
        [98, 32 + i * 15],
      ]),
    );
    p.path(
      [
        [86, 92],
        [138, 24],
        [150, 32],
        [98, 100],
        [80, 106],
      ],
      p.fill(1, 0.6),
      true,
    );
  },
  regenschirm: (p) => {
    p.path(
      [
        [14, 62],
        [30, 30],
        [80, 10],
        [130, 30],
        [146, 62],
        [113, 54],
        [80, 62],
        [47, 54],
      ],
      p.fill(0),
      true,
    );
    p.path([
      [80, 62],
      [80, 104],
      [88, 112],
      [98, 104],
    ]);
    p.path([
      [80, 10],
      [80, 62],
    ]);
  },
  paket: (p) => {
    p.path(
      [
        [20, 40],
        [80, 20],
        [140, 40],
        [80, 60],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.path(
      [
        [20, 40],
        [80, 60],
        [80, 112],
        [20, 90],
      ],
      p.fill(3, 0.35),
      true,
    );
    p.path(
      [
        [140, 40],
        [80, 60],
        [80, 112],
        [140, 90],
      ],
      p.fill(3, 0.2),
      true,
    );
  },
  messbecher: (p) => {
    p.path(
      [
        [38, 12],
        [112, 12],
        [104, 110],
        [46, 110],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [42, 58],
        [108, 58],
        [104, 110],
        [46, 110],
      ],
      p.fill(0),
      true,
    );
    p.path([
      [112, 28],
      [140, 34],
      [134, 78],
      [107, 82],
    ]);
    row(5, (i) =>
      p.path([
        [60, 28 + i * 16],
        [76, 28 + i * 16],
      ]),
    );
  },
  einkaufswagen: (p) => {
    p.path([
      [8, 14],
      [32, 18],
      [48, 84],
      [132, 84],
    ]);
    p.path(
      [
        [36, 30],
        [146, 34],
        [130, 72],
        [46, 72],
      ],
      p.grey,
      true,
    );
    row(4, (i) =>
      p.path([
        [58 + i * 20, 31],
        [62 + i * 17, 72],
      ]),
    );
    row(2, (i) => p.disc(58 + i * 64, 98, 9, p.fill(4)));
  },
  sparschwein: (p) => {
    p.box(30, 34, 92, 56, 28, p.fill(1, 0.3));
    p.box(116, 52, 20, 20, 5, p.fill(1, 0.5));
    row(2, (i) => p.box(48 + i * 42, 86, 14, 22, 3, p.fill(1, 0.4)));
    p.path([
      [62, 36],
      [86, 36],
    ]);
    p.disc(106, 52, 3, p.grey);
    p.disc(74, 16, 12, p.fill(3));
  },
};
