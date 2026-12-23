/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  fernseher: 'fernseher.webp',
  desktop: 'desktop.webp',
  laptop: 'laptop.webp',
  tablet: 'tablet.webp',
  handy: 'handy.webp',
  konsole: 'konsole.webp',
  sprachassistent: 'sprachassistent.webp',
  router: 'router.webp',
  lampe: 'led-lampe.webp',
  armband: 'armband.webp',
  rechenzentrum: 'rechenzentrum.webp',
  glasfaser: 'glasfaser.webp',
  verteilerkasten: 'verteilerkasten.webp',
  funkmast: 'funkmast.webp',
  monitor: 'monitor.webp',
  lautsprecher: 'lautsprecher.webp',
  kohlekraftwerk: 'kohlekraftwerk.webp',
  windrad: 'windrad.webp',
  platine: 'platine.webp',
  elektroschrott: 'elektroschrott.webp',
  reparatur: 'reparatur.webp',
  messgeraet: 'messgeraet.webp',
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  fernseher: (p) => {
    p.box(14, 20, 132, 74, 4, p.fill(0, 0.3));
    p.box(20, 26, 120, 62, 2, p.fill(0, 0.4));
    play(p, 80, 57, 14);
    p.path([
      [50, 94],
      [40, 106],
    ] as P[]);
    p.path([
      [110, 94],
      [120, 106],
    ] as P[]);
  },
  desktop: (p) => {
    p.box(12, 18, 92, 62, 4, p.fill(0, 0.35));
    p.path([
      [58, 80],
      [58, 96],
    ] as P[]);
    p.box(36, 96, 44, 6, 3, p.grey);
    p.box(114, 18, 34, 84, 4, p.grey);
    p.disc(131, 34, 5, p.fill(2, 0.8));
    row(4, (i) =>
      p.path([
        [121, 62 + i * 8],
        [141, 62 + i * 8],
      ] as P[]),
    );
  },
  laptop: (p) => {
    p.box(36, 22, 88, 58, 4, p.fill(0, 0.35));
    play(p, 80, 51, 12);
    p.path(
      [
        [28, 84],
        [132, 84],
        [146, 100],
        [14, 100],
      ] as P[],
      p.grey,
      true,
    );
  },
  tablet: (p) => {
    p.box(26, 20, 108, 80, 8, p.grey);
    p.box(36, 28, 88, 64, 2, p.fill(0, 0.35));
    play(p, 80, 60, 12);
  },
  handy: (p) => {
    p.box(54, 8, 52, 104, 9, p.grey);
    p.box(59, 18, 42, 80, 2, p.fill(0, 0.35));
    play(p, 80, 58, 10);
    p.disc(80, 105, 3);
  },
  konsole: (p) => {
    p.box(18, 34, 78, 26, 4, p.grey);
    p.path([
      [30, 47],
      [70, 47],
    ] as P[]);
    p.disc(86, 47, 4, p.fill(2, 0.8));
    p.path(
      [
        [66, 74],
        [126, 74],
        [146, 106],
        [126, 106],
        [114, 94],
        [78, 94],
        [66, 106],
        [46, 106],
      ] as P[],
      p.fill(4),
      true,
    );
    p.disc(78, 84, 6, p.grey);
    p.disc(116, 84, 6, p.grey);
  },
  sprachassistent: (p) => {
    p.box(48, 26, 64, 76, 26, p.fill(4, 0.35));
    p.oval(80, 32, 28, 9, p.fill(0, 0.6));
    row(4, (i) =>
      p.path([
        [58, 58 + i * 10],
        [102, 58 + i * 10],
      ] as P[]),
    );
  },
  router: (p) => {
    p.box(26, 66, 108, 32, 6, p.grey);
    row(4, (i) => p.disc(42 + i * 14, 82, 3.5, p.fill(2, 0.9)));
    p.path([
      [44, 66],
      [36, 24],
    ] as P[]);
    p.path([
      [116, 66],
      [124, 24],
    ] as P[]);
    waves(p, 80, 56);
  },
  lampe: (p) => {
    p.disc(80, 46, 32, p.fill(3, 0.5));
    p.box(66, 76, 28, 24, 4, p.grey);
    p.path([
      [66, 84],
      [94, 84],
    ] as P[]);
    p.path([
      [66, 92],
      [94, 92],
    ] as P[]);
  },
  armband: (p) => {
    p.box(64, 6, 32, 108, 8, p.fill(4, 0.4));
    p.box(58, 34, 44, 52, 8, p.grey);
    p.path([
      [64, 60],
      [72, 60],
      [77, 48],
      [84, 72],
      [88, 60],
      [96, 60],
    ] as P[]);
  },
  rechenzentrum: (p) => {
    row(4, (i) => {
      const x = 14 + i * 34;
      p.box(x, 14, 30, 92, 3, p.fill(0, 0.25));
      row(6, (k) => {
        p.path([
          [x + 5, 26 + k * 14],
          [x + 19, 26 + k * 14],
        ] as P[]);
        p.disc(x + 25, 26 + k * 14, 2, p.fill(2, 0.9));
      });
    });
  },
  glasfaser: (p) => {
    p.box(6, 48, 66, 24, 6, p.fill(4, 0.5));
    row(5, (i) => {
      const y = 24 + i * 18;
      p.path([
        [72, 54 + i * 3],
        [104, y],
        [142, y],
      ] as P[]);
      p.disc(146, y, 4, p.fill(3, 0.9));
    });
  },
  verteilerkasten: (p) => {
    p.box(28, 24, 104, 78, 3, p.grey);
    p.path([
      [80, 24],
      [80, 102],
    ] as P[]);
    p.path([
      [6, 102],
      [154, 102],
    ] as P[]);
    row(4, (i) => {
      p.path([
        [40, 36 + i * 7],
        [68, 36 + i * 7],
      ] as P[]);
      p.path([
        [92, 36 + i * 7],
        [120, 36 + i * 7],
      ] as P[]);
    });
  },
  funkmast: (p) => {
    p.path([
      [60, 112],
      [76, 26],
      [84, 26],
      [100, 112],
    ] as P[]);
    row(4, (i) =>
      p.path([
        [63 + i * 4, 96 - i * 20],
        [97 - i * 4, 96 - i * 20],
      ] as P[]),
    );
    p.box(62, 14, 8, 24, 2, p.fill(1));
    p.box(90, 14, 8, 24, 2, p.fill(1));
    for (const s of [-1, 1])
      row(3, (i) =>
        p.path([
          [80 + s * (30 + i * 11), 16 - i * 3],
          [80 + s * (35 + i * 13), 26],
          [80 + s * (30 + i * 11), 36 + i * 3],
        ] as P[]),
      );
  },
  monitor: (p) => {
    p.box(22, 16, 116, 72, 4, p.fill(0, 0.3));
    row(4, (i) => p.box(28 + (i % 2) * 54, 22 + Math.floor(i / 2) * 31, 50, 27, 2, p.fill(i, 0.35)));
    p.path([
      [80, 88],
      [80, 102],
    ] as P[]);
    p.path([
      [56, 104],
      [104, 104],
    ] as P[]);
  },
  lautsprecher: (p) => {
    p.box(48, 12, 64, 96, 6, p.grey);
    p.disc(80, 38, 13, p.fill(0));
    p.disc(80, 78, 22, p.fill(0));
    p.disc(80, 78, 7, p.grey);
  },
  kohlekraftwerk: (p) => {
    p.path(
      [
        [18, 104],
        [28, 50],
        [54, 50],
        [64, 104],
      ] as P[],
      p.grey,
      true,
    );
    p.box(74, 66, 60, 38, 2, p.fill(1, 0.4));
    p.box(108, 28, 12, 38, 1, p.grey);
    p.disc(40, 38, 11, p.grey);
    p.disc(56, 28, 13, p.grey);
    p.disc(124, 18, 10, p.grey);
  },
  windrad: (p) => {
    p.path(
      [
        [77, 112],
        [79, 46],
        [83, 46],
        [85, 112],
      ] as P[],
      p.grey,
      true,
    );
    row(3, (i) => {
      const w = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      p.path(
        [
          [81, 44],
          [81 + 22 * Math.cos(w + 0.2), 44 + 22 * Math.sin(w + 0.2)],
          [81 + 42 * Math.cos(w), 44 + 42 * Math.sin(w)],
        ] as P[],
        p.fill(0, 0.4),
        true,
      );
    });
    p.disc(81, 44, 4, p.fill(0));
  },
  platine: (p) => {
    p.box(18, 18, 124, 84, 4, p.fill(2, 0.45));
    p.box(58, 42, 42, 36, 2, p.grey);
    row(5, (i) => {
      p.path([
        [62 + i * 8, 42],
        [62 + i * 8, 26],
      ] as P[]);
      p.path([
        [62 + i * 8, 78],
        [62 + i * 8, 94],
      ] as P[]);
    });
    row(3, (i) => p.box(28, 34 + i * 18, 14, 9, 1, p.fill(3)));
    p.disc(122, 60, 9, p.fill(0));
  },
  elektroschrott: (p) => {
    p.path(
      [
        [18, 104],
        [36, 66],
        [70, 50],
        [110, 56],
        [144, 104],
      ] as P[],
      p.grey,
      true,
    );
    p.box(44, 62, 34, 24, 2, p.fill(0));
    p.box(86, 68, 18, 32, 4, p.fill(1));
    p.box(62, 88, 26, 14, 2, p.fill(2));
    p.path([
      [104, 66],
      [122, 40],
      [134, 48],
      [128, 66],
    ] as P[]);
  },
  reparatur: (p) => {
    p.box(26, 14, 52, 94, 8, p.grey);
    p.box(34, 44, 36, 48, 3, p.fill(3, 0.6));
    p.box(38, 22, 18, 14, 2, p.fill(2));
    p.path([
      [92, 92],
      [124, 34],
    ] as P[]);
    p.path(
      [
        [118, 30],
        [132, 38],
        [146, 12],
        [134, 6],
      ] as P[],
      p.fill(1),
      true,
    );
  },
  messgeraet: (p) => {
    p.box(46, 8, 68, 104, 10, p.grey);
    p.box(56, 18, 48, 24, 2, p.fill(2, 0.3));
    p.path([
      [62, 34],
      [72, 26],
      [82, 32],
      [96, 24],
    ] as P[]);
    p.disc(80, 78, 22, p.fill(0, 0.15));
    p.disc(71, 78, 3.5, p.fill(1));
    p.disc(89, 78, 3.5, p.fill(1));
  },
};
/** Abspielzeichen. */
function play(p: Pen, x: number, y: number, s: number): void {
  p.path(
    [
      [x - s * 0.7, y - s],
      [x + s, y],
      [x - s * 0.7, y + s],
    ] as P[],
    p.fill(1, 0.8),
    true,
  );
}
function waves(p: Pen, x: number, y: number): void {
  for (const r of [12, 24, 36]) p.path(Array.from({ length: 9 }, (_, i): P => [x + r * Math.cos(Math.PI * (1.25 + i / 16)), y + r * Math.sin(Math.PI * (1.25 + i / 16))]));
}
