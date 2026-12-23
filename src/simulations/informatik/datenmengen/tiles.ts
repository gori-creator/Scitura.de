/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  buecherregal: 'buecherregal.webp',
  kamera: 'kamera.webp',
  kopfhoerer: 'kopfhoerer.webp',
  filmklappe: 'filmklappe.webp',
  usbstick: 'usbstick.webp',
  speicherkarte: 'speicherkarte.webp',
  handy: 'handy.webp',
  festplatte: 'festplatte.webp',
  router: 'router.webp',
  stoppuhr: 'stoppuhr.webp',
  cd: 'cd.webp',
  schallplatte: 'schallplatte.webp',
  netzwerkkabel: 'netzwerkkabel.webp',
  laptop: 'laptop.webp',
  speicherriegel: 'speicherriegel.webp',
  messbecher: 'messbecher.webp',
  kartons: 'kartons.webp',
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
  buecherregal: (p) => {
    p.box(18, 10, 124, 100, 2, p.fill(3, 0.25));
    row(2, (k) => {
      row(9, (i) => p.box(24 + i * 12.5, 20 + k * 48 + (i % 3) * 4, 11, 36 - (i % 3) * 4, 1, p.fill((i + k) % 5)));
      p.path([
        [18, 57 + k * 48],
        [142, 57 + k * 48],
      ]);
    });
  },
  kamera: (p) => {
    p.box(56, 18, 46, 20, 4, p.fill(4));
    p.box(22, 32, 116, 72, 8, p.fill(4));
    p.disc(80, 68, 27, p.grey);
    p.disc(80, 68, 16, p.fill(0));
    p.disc(124, 44, 5, p.fill(3));
  },
  kopfhoerer: (p) => {
    p.path([
      [34, 74],
      [36, 46],
      [54, 24],
      [80, 16],
      [106, 24],
      [124, 46],
      [126, 74],
    ]);
    p.box(24, 64, 22, 40, 9, p.fill(0));
    p.box(114, 64, 22, 40, 9, p.fill(0));
  },
  filmklappe: (p) => {
    p.box(26, 46, 108, 60, 3, p.grey);
    p.path(
      [
        [26, 44],
        [130, 14],
        [134, 28],
        [30, 58],
      ],
      p.fill(4),
      true,
    );
    row(4, (i) =>
      p.path([
        [44 + i * 24, 39 - i * 7],
        [54 + i * 24, 51 - i * 7],
      ]),
    );
  },
  usbstick: (p) => {
    p.box(18, 42, 86, 36, 8, p.fill(0));
    p.box(104, 48, 36, 24, 1, p.grey);
    p.box(112, 53, 8, 5, 1);
    p.box(112, 62, 8, 5, 1);
    p.disc(32, 60, 5, p.grey);
  },
  speicherkarte: (p) => {
    p.path(
      [
        [46, 12],
        [98, 12],
        [116, 30],
        [116, 108],
        [46, 108],
      ],
      p.fill(0),
      true,
    );
    row(5, (i) => p.box(53 + i * 10, 18, 6, 18, 1, p.fill(3)));
    p.box(56, 54, 50, 40, 2, p.grey);
  },
  handy: (p) => {
    p.box(52, 8, 56, 104, 9, p.grey);
    p.box(58, 20, 44, 76, 2, p.fill(0));
    row(2, (i) => row(3, (k) => p.box(63 + i * 19, 26 + k * 19, 14, 14, 3, p.fill((i + k) % 5))));
  },
  festplatte: (p) => {
    p.box(36, 8, 88, 104, 5, p.grey);
    p.disc(80, 48, 34, p.fill(0, 0.25));
    p.disc(80, 48, 9, p.fill(4));
    p.path([
      [112, 98],
      [90, 60],
    ]);
    p.disc(112, 98, 7, p.fill(3));
  },
  router: (p) => {
    p.box(24, 68, 112, 32, 5, p.grey);
    row(2, (i) => p.box(38 + i * 78, 20, 6, 48, 2, p.fill(4)));
    row(4, (i) => p.disc(40 + i * 14, 84, 3.5, p.fill(i === 2 ? 3 : 2, 0.9)));
  },
  stoppuhr: (p) => {
    p.box(73, 8, 14, 12, 2, p.fill(4));
    p.disc(80, 66, 44, p.grey);
    p.disc(80, 66, 35, p.fill(3, 0.2));
    p.path([
      [80, 66],
      [80, 40],
    ]);
    p.path([
      [80, 66],
      [98, 74],
    ]);
  },
  cd: (p) => {
    p.disc(80, 60, 48, p.fill(0, 0.25));
    p.disc(80, 60, 17, p.fill(3, 0.3));
    p.disc(80, 60, 7, p.grey);
  },
  schallplatte: (p) => {
    p.disc(80, 60, 50, p.fill(4));
    row(3, (i) => p.disc(80, 60, 43 - i * 8));
    p.disc(80, 60, 16, p.fill(1));
    p.disc(80, 60, 2.5, p.grey);
  },
  netzwerkkabel: (p) => {
    p.path([
      [8, 96],
      [40, 100],
      [62, 82],
      [70, 60],
    ]);
    p.box(66, 26, 56, 38, 4, p.fill(0));
    row(5, (i) => p.box(73 + i * 9, 26, 5, 14, 1, p.fill(3)));
  },
  laptop: (p) => {
    p.box(34, 16, 92, 64, 5, p.grey);
    p.box(41, 23, 78, 50, 2, p.fill(0));
    p.path(
      [
        [34, 82],
        [126, 82],
        [146, 104],
        [14, 104],
      ],
      p.grey,
      true,
    );
  },
  speicherriegel: (p) => {
    p.box(8, 36, 144, 46, 3, p.fill(2));
    row(6, (i) => p.box(16 + i * 22.5, 44, 17, 22, 2, p.grey));
    row(17, (i) => p.box(12 + i * 8, 76, 5, 10, 1, p.fill(3)));
  },
  messbecher: (p) => {
    p.path(
      [
        [40, 16],
        [116, 16],
        [108, 106],
        [48, 106],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [44, 60],
        [112, 60],
        [108, 106],
        [48, 106],
      ],
      p.fill(0),
      true,
    );
    row(5, (i) =>
      p.path([
        [54, 32 + i * 14],
        [i % 2 ? 66 : 74, 32 + i * 14],
      ]),
    );
  },
  kartons: (p) => {
    p.box(12, 34, 70, 72, 2, p.fill(3));
    p.box(88, 62, 42, 44, 2, p.fill(3, 0.35));
    p.box(134, 88, 18, 18, 2, p.fill(3, 0.25));
    row(3, (i) =>
      p.path([
        [[47, 109, 143][i]!, [34, 62, 88][i]!],
        [[47, 109, 143][i]!, [52, 74, 94][i]!],
      ]),
    );
  },
};
