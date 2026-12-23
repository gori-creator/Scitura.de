/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  schrank: 'aktenschrank.webp',
  mappe: 'sammelmappe.webp',
  wegweiser: 'wegweiser.webp',
  karte: 'wanderkarte.webp',
  umzug: 'umzugskartons.webp',
  filmklappe: 'filmklappe.webp',
  koffer: 'koffer.webp',
  festplatte: 'festplatte.webp',
  zettel: 'zettel.webp',
  kamera: 'kamera.webp',
  lautsprecher: 'lautsprecher.webp',
  laptop: 'laptop.webp',
  schubladen: 'schubladen.webp',
  matroschka: 'matroschka.webp',
  regal: 'buecherregal.webp',
  speicherkarte: 'speicherkarte.webp',
  hund: 'hund.webp',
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  schrank: (p) => {
    p.box(44, 6, 72, 108, 4, p.grey);
    row(3, (i) => {
      p.box(50, 13 + i * 33, 60, 28, 3, p.fill(3, 0.25));
      p.box(70, 24 + i * 33, 20, 6, 2);
    });
  },
  mappe: (p) => {
    p.box(34, 20, 92, 84, 5, p.fill(3, 0.4));
    p.box(44, 12, 72, 80, 2, p.grey);
    row(4, (i) =>
      p.path([
        [54, 28 + i * 14],
        [106, 28 + i * 14],
      ]),
    );
  },
  wegweiser: (p) => {
    p.box(76, 10, 8, 104, 2, p.grey);
    p.path(arrow(28, 1), p.fill(3), true);
    p.path(arrow(62, -1), p.fill(0), true);
  },
  karte: (p) => {
    p.path(
      [
        [20, 24],
        [60, 12],
        [100, 24],
        [140, 12],
        [140, 96],
        [100, 108],
        [60, 96],
        [20, 108],
      ],
      p.fill(2, 0.25),
      true,
    );
    p.path([
      [32, 90],
      [58, 66],
      [84, 74],
      [120, 34],
    ]);
    p.disc(120, 34, 5, p.fill(1));
  },
  umzug: (p) => {
    p.box(20, 56, 66, 54, 3, p.fill(3, 0.35));
    p.box(76, 66, 62, 44, 3, p.fill(3, 0.5));
    p.box(40, 14, 58, 42, 3, p.fill(3, 0.25));
    p.path([
      [69, 14],
      [69, 56],
    ]);
  },
  filmklappe: (p) => {
    p.box(26, 44, 108, 68, 4, p.grey);
    p.box(26, 26, 108, 16, 2, p.fill(0, 0.3));
    row(4, (i) =>
      p.path([
        [40 + i * 26, 42],
        [52 + i * 26, 26],
      ]),
    );
  },
  koffer: (p) => {
    p.box(62, 14, 36, 20, 6);
    p.box(24, 32, 112, 76, 8, p.fill(3, 0.4));
    row(2, (i) => p.box(46 + i * 56, 32, 12, 76, 1, p.grey));
  },
  festplatte: (p) => {
    p.box(36, 8, 88, 104, 6, p.grey);
    p.disc(80, 50, 34, p.fill(0, 0.2));
    p.disc(80, 50, 9, p.grey);
    p.path([
      [112, 98],
      [88, 60],
    ]);
  },
  zettel: (p) => {
    p.box(44, 8, 72, 104, 3, p.fill(3, 0.18));
    row(6, (i) =>
      p.path([
        [54, 26 + i * 14],
        [i % 3 === 2 ? 88 : 106, 26 + i * 14],
      ]),
    );
  },
  kamera: (p) => {
    p.box(22, 36, 116, 70, 8, p.grey);
    p.box(58, 22, 44, 16, 3, p.grey);
    p.disc(80, 71, 27, p.fill(0, 0.3));
    p.disc(80, 71, 13, p.fill(0, 0.5));
  },
  lautsprecher: (p) => {
    p.box(46, 8, 68, 104, 6, p.grey);
    p.disc(80, 76, 26, p.fill(0));
    p.disc(80, 76, 9, p.fill(4));
    p.disc(80, 30, 12, p.fill(0));
  },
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
  schubladen: (p) => {
    p.box(24, 14, 112, 94, 4, p.grey);
    row(6, (i) => {
      p.box(30 + (i % 2) * 52, 20 + Math.floor(i / 2) * 29, 48, 25, 2, p.fill(3, 0.3));
      p.disc(54 + (i % 2) * 52, 33 + Math.floor(i / 2) * 29, 3);
    });
  },
  matroschka: (p) =>
    row(3, (i) => {
      const s = 1 - i * 0.26;
      const x = 38 + i * 44 - i * i * 3;
      p.oval(x, 110 - 34 * s, 24 * s, 34 * s, p.fill(1, 0.4));
      p.disc(x, 110 - 78 * s, 16 * s, p.fill(3, 0.4));
    }),
  regal: (p) => {
    p.box(24, 8, 112, 104, 3, p.grey);
    row(3, (i) => row(8, (k) => p.box(30 + k * 13, 14 + i * 33, 10, 26, 1, p.fill((i + k) % 5, 0.4))));
  },
  speicherkarte: (p) => {
    p.box(48, 8, 64, 104, 6, p.fill(0, 0.3));
    row(5, (i) => p.box(56 + i * 10, 14, 6, 16, 1, p.fill(3)));
  },
  hund: (p) => {
    p.oval(80, 66, 34, 38, p.fill(3, 0.4));
    p.oval(44, 52, 11, 26, p.fill(3, 0.6));
    p.oval(116, 52, 11, 26, p.fill(3, 0.6));
    p.disc(67, 56, 4, p.fill(0));
    p.disc(93, 56, 4, p.fill(0));
    p.oval(80, 78, 9, 6, p.fill(0));
  },
};
/** Pfeilschild am Wegweiser; `d` = 1 zeigt nach rechts, −1 nach links. */
function arrow(y: number, d: 1 | -1): [number, number][] {
  return [
    [80 - d * 46, y],
    [80 + d * 40, y],
    [80 + d * 58, y + 11],
    [80 + d * 40, y + 22],
    [80 - d * 46, y + 22],
  ];
}
