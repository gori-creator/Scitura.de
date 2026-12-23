/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  prozessor: 'prozessor.webp',
  platine: 'hauptplatine.webp',
  grafikkarte: 'grafikkarte.webp',
  netzteil: 'netzteil.webp',
  luefter: 'gehaeuseluefter.webp',
  ssd: 'ssd.webp',
  tastatur: 'tastatur.webp',
  mikrofon: 'mikrofon.webp',
  drucker: 'drucker.webp',
  headset: 'headset.webp',
  fuehler: 'temperaturfuehler.webp',
  rechner: 'taschenrechner.webp',
  controller: 'controller.webp',
  schreibtisch: 'schreibtisch.webp',
  riegel: 'speicherriegel.webp',
  akku: 'smartphone-akku.webp',
  handy: 'handy.webp',
  kamera: 'kamera.webp',
  lautsprecher: 'lautsprecher.webp',
  monitor: 'monitor.webp',
  speicherkarte: 'speicherkarte.webp',
  scanner: 'kassenscanner.webp',
  wasch: 'waschmaschine.webp',
  laptop: 'laptop.webp',
  regal: 'buecherregal.webp',
  server: 'server.webp',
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
  prozessor: (p) => {
    p.box(40, 20, 80, 80, 3, p.fill(2, 0.3));
    p.box(56, 36, 48, 48, 3, p.grey);
    row(6, (i) => {
      p.box(46 + i * 12, 12, 5, 8, 1, p.fill(3));
      p.box(46 + i * 12, 100, 5, 8, 1, p.fill(3));
    });
  },
  platine: (p) => {
    p.box(22, 8, 116, 104, 3, p.fill(2, 0.25));
    p.box(36, 20, 34, 34, 2, p.grey);
    row(3, (i) => p.box(86 + i * 14, 18, 7, 44, 1, p.fill(0, 0.4)));
    p.box(36, 72, 86, 9, 1, p.fill(3, 0.4));
    p.box(36, 90, 60, 9, 1, p.fill(3, 0.4));
  },
  grafikkarte: (p) => {
    p.box(12, 32, 136, 56, 5, p.grey);
    row(2, (i) => fan(p, 46 + i * 66, 60, 21));
    p.box(40, 88, 70, 8, 1, p.fill(3));
  },
  netzteil: (p) => {
    p.box(26, 22, 108, 78, 4, p.grey);
    fan(p, 66, 61, 30);
    p.box(106, 36, 20, 22, 2, p.fill(0, 0.3));
  },
  luefter: (p) => {
    p.box(30, 10, 100, 100, 8, p.grey);
    fan(p, 80, 60, 42);
  },
  ssd: (p) => {
    p.box(12, 42, 136, 36, 3, p.fill(2, 0.3));
    row(3, (i) => p.box(34 + i * 36, 48, 28, 24, 2, p.grey));
    row(4, (i) => p.box(12, 47 + i * 7, 8, 4, 1, p.fill(3)));
  },
  tastatur: (p) => {
    p.box(10, 34, 140, 56, 6, p.grey);
    row(3, (i) => row(10, (k) => p.box(17 + k * 12.8, 41 + i * 12, 10, 9, 2, p.fill(0, 0.2))));
    p.box(50, 77, 60, 9, 2, p.fill(0, 0.2));
  },
  mikrofon: (p) => {
    p.box(62, 8, 36, 58, 18, p.grey);
    row(3, (i) =>
      p.path([
        [66, 26 + i * 12],
        [94, 26 + i * 12],
      ]),
    );
    p.path([
      [50, 48],
      [54, 70],
      [80, 82],
      [106, 70],
      [110, 48],
    ]);
    p.path([
      [80, 82],
      [80, 108],
    ]);
    p.path([
      [54, 110],
      [106, 110],
    ]);
  },
  drucker: (p) => {
    p.box(46, 8, 68, 34, 2, p.fill(3, 0.18));
    p.box(22, 40, 116, 44, 6, p.grey);
    p.box(42, 70, 76, 42, 2, p.fill(0, 0.15));
    row(2, (i) =>
      p.path([
        [52, 86 + i * 12],
        [106, 86 + i * 12],
      ]),
    );
  },
  headset: (p) => {
    p.path([
      [38, 66],
      [42, 32],
      [80, 14],
      [118, 32],
      [122, 66],
    ]);
    p.box(28, 60, 20, 36, 8, p.fill(0));
    p.box(112, 60, 20, 36, 8, p.fill(0));
    p.path([
      [38, 96],
      [50, 110],
      [72, 108],
    ]);
    p.disc(76, 107, 5, p.fill(1));
  },
  fuehler: (p) => {
    p.path([
      [24, 18],
      [50, 30],
      [66, 58],
      [92, 70],
    ]);
    p.box(90, 62, 50, 16, 8, p.fill(1, 0.35));
    p.box(12, 8, 22, 18, 3, p.grey);
  },
  rechner: (p) => {
    p.box(44, 6, 72, 108, 7, p.grey);
    p.box(52, 14, 56, 20, 2, p.fill(2, 0.3));
    row(16, (i) => p.box(52 + (i % 4) * 15, 42 + Math.floor(i / 4) * 17, 11, 12, 2, p.fill(i % 4 === 3 ? 3 : 0, 0.35)));
  },
  controller: (p) => {
    p.box(24, 36, 112, 46, 22, p.grey);
    p.path([
      [30, 68],
      [20, 98],
      [42, 94],
      [56, 82],
    ]);
    p.path([
      [130, 68],
      [140, 98],
      [118, 94],
      [104, 82],
    ]);
    p.path([
      [42, 58],
      [62, 58],
    ]);
    p.path([
      [52, 48],
      [52, 68],
    ]);
    row(4, (i) => p.disc(110 + [0, 10, 0, -10][i]!, 58 + [-10, 0, 10, 0][i]!, 4.5, p.fill(i)));
  },
  schreibtisch: (p) => {
    p.box(10, 56, 140, 9, 2, p.fill(3));
    p.box(20, 65, 8, 48, 1, p.fill(3, 0.3));
    p.box(100, 65, 40, 48, 2, p.fill(3, 0.3));
    p.box(30, 48, 44, 8, 1, p.fill(0, 0.3));
    p.box(36, 40, 34, 8, 1, p.fill(1, 0.3));
    p.path([
      [104, 56],
      [112, 26],
      [94, 16],
    ]);
  },
  riegel: (p) => {
    p.box(8, 38, 144, 44, 3, p.fill(2, 0.3));
    row(6, (i) => p.box(16 + i * 22, 45, 17, 20, 1, p.grey));
    row(16, (i) => p.box(13 + i * 8.5, 74, 5, 8, 0, p.fill(3)));
  },
  akku: (p) => {
    p.box(48, 14, 64, 96, 5, p.grey);
    p.box(66, 6, 28, 8, 1, p.fill(3));
    p.box(56, 56, 48, 46, 2, p.fill(2, 0.4));
  },
  handy: (p) => {
    p.box(50, 4, 60, 112, 9, p.grey);
    p.box(55, 14, 50, 88, 2, p.fill(0, 0.3));
  },
  monitor: (p) => {
    p.box(18, 10, 124, 78, 4, p.grey);
    p.box(24, 16, 112, 66, 1, p.fill(0, 0.3));
    p.box(74, 88, 12, 16, 1, p.grey);
    p.box(52, 104, 56, 7, 2, p.grey);
  },
  scanner: (p) => {
    p.box(34, 18, 74, 32, 8, p.grey);
    p.path(
      [
        [60, 50],
        [50, 104],
        [72, 104],
        [82, 50],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [108, 28],
        [150, 16],
      ],
      p.fill(1),
    );
    p.path(
      [
        [108, 40],
        [150, 52],
      ],
      p.fill(1),
    );
  },
  wasch: (p) => {
    p.box(34, 6, 92, 108, 5, p.grey);
    p.path([
      [34, 26],
      [126, 26],
    ]);
    p.disc(80, 70, 32, p.fill(0, 0.2));
    p.disc(80, 70, 23, p.fill(0, 0.3));
    p.disc(112, 16, 5, p.fill(3));
  },
  server: (p) => {
    p.box(46, 6, 68, 108, 3, p.grey);
    row(6, (i) => {
      p.box(52, 13 + i * 16, 56, 12, 1, p.fill(0, 0.2));
      p.disc(100, 19 + i * 16, 2, p.fill(2, 0.9));
    });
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
  regal: (p) => {
    p.box(24, 8, 112, 104, 3, p.grey);
    row(3, (i) => row(8, (k) => p.box(30 + k * 13, 14 + i * 33, 10, 26, 1, p.fill((i + k) % 5, 0.4))));
  },
  speicherkarte: (p) => {
    p.box(48, 8, 64, 104, 6, p.fill(0, 0.3));
    row(5, (i) => p.box(56 + i * 10, 14, 6, 16, 1, p.fill(3)));
  },
};
/** Lüfterrad mit fünf Flügeln. */
function fan(p: Pen, x: number, y: number, r: number): void {
  p.disc(x, y, r, p.fill(0, 0.15));
  row(5, (i) => {
    const a = (i / 5) * Math.PI * 2;
    p.path(
      [
        [x, y],
        [x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a)],
        [x + r * 0.75 * Math.cos(a + 0.6), y + r * 0.75 * Math.sin(a + 0.6)],
      ],
      p.grey,
      true,
    );
  });
  p.disc(x, y, r * 0.22, p.fill(0, 0.5));
}
