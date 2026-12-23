/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  abakus: 'abakus.webp',
  soroban: 'soroban.webp',
  staebchen: 'staebchen.webp',
  rechenuhr: 'rechenuhr.webp',
  pascaline: 'pascaline.webp',
  staffelwalze: 'staffelwalze.webp',
  arithmometer: 'arithmometer.webp',
  zahnraeder: 'zahnraeder.webp',
  lochkarte: 'lochkarte.webp',
  relais: 'relais.webp',
  roehre: 'roehre.webp',
  transistor: 'transistor.webp',
  prozessor: 'chip.webp',
  kurbelmaschine: 'kurbelmaschine.webp',
  rechenschieber: 'rechenschieber.webp',
  taschenrechner: 'taschenrechner.webp',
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
  abakus: (p) => {
    p.box(14, 14, 132, 92, 6, p.fill(3, 0.2));
    p.path([
      [14, 44],
      [146, 44],
    ] as P[]);
    row(6, (i) => {
      const x = 30 + i * 20;
      p.path([
        [x, 14],
        [x, 106],
      ] as P[]);
      p.oval(x, i % 2 ? 37 : 22, 8, 6, p.fill(3));
      row(3, (k) => p.oval(x, (i % 3 ? 53 : 73) + k * 13, 8, 6, p.fill(3)));
    });
  },
  soroban: (p) => {
    p.box(10, 14, 140, 92, 4, p.fill(3, 0.12));
    p.box(10, 42, 140, 6, 0, p.fill(3));
    row(7, (i) => {
      const x = 24 + i * 18.6;
      p.path([
        [x, 14],
        [x, 106],
      ] as P[]);
      p.oval(x, i % 2 ? 36 : 21, 8, 5, p.fill(3));
      row(4, (k) => p.oval(x, 54 + k * 11 + (k > i % 4 ? 13 : 0), 8, 5, p.fill(3)));
    });
  },
  staebchen: (p) => {
    row(5, (i) => {
      const x = 22 + i * 24;
      p.box(x, 12, 20, 96, 2, p.fill(3, i ? 0.3 : 0.12));
      row(4, (k) => {
        p.path([
          [x, 31 + k * 19],
          [x + 20, 31 + k * 19],
        ] as P[]);
        p.path([
          [x + 20, 31 + k * 19],
          [x, 50 + k * 19],
        ] as P[]);
      });
    });
  },
  rechenuhr: (p) => {
    p.box(34, 8, 92, 104, 4, p.fill(3, 0.25));
    row(5, (i) => {
      p.box(42 + i * 16, 16, 12, 40, 2, p.grey);
      p.disc(48 + i * 16, 72, 7, p.fill(0));
    });
    row(5, (i) => p.box(44 + i * 16, 92, 8, 10, 1, p.grey));
  },
  pascaline: (p) => {
    p.box(8, 34, 144, 52, 5, p.fill(3, 0.3));
    row(6, (i) => {
      const x = 24 + i * 22.5;
      p.box(x - 6, 41, 12, 9, 1, p.grey);
      p.disc(x, 67, 9, p.fill(3));
      p.path([
        [x, 58],
        [x, 76],
      ] as P[]);
      p.path([
        [x - 9, 67],
        [x + 9, 67],
      ] as P[]);
    });
  },
  staffelwalze: (p) => {
    p.box(22, 38, 104, 48, 10, p.fill(3, 0.3));
    row(6, (i) =>
      p.path([
        [34 + i * 14, 44 + i * 7],
        [124, 44 + i * 7],
      ] as P[]),
    );
    p.path([
      [8, 62],
      [22, 62],
    ] as P[]);
    p.path([
      [126, 62],
      [152, 62],
    ] as P[]);
    p.path([
      [60, 24],
      [140, 24],
    ] as P[]);
    gear(p, 88, 24, 11);
  },
  arithmometer: (p) => {
    p.box(8, 34, 144, 58, 4, p.fill(3, 0.35));
    p.box(16, 40, 118, 14, 2, p.grey);
    row(6, (i) => p.disc(26 + i * 18, 47, 4, p.fill(0)));
    row(5, (i) => {
      p.path([
        [28 + i * 18, 62],
        [28 + i * 18, 84],
      ] as P[]);
      p.disc(28 + i * 18, 66 + ((i * 7) % 16), 3, p.grey);
    });
    p.path([
      [142, 74],
      [142, 60],
      [150, 60],
    ] as P[]);
  },
  zahnraeder: (p) => {
    gear(p, 58, 66, 32);
    gear(p, 114, 44, 20);
  },
  lochkarte: (p) => {
    p.path(
      [
        [22, 24],
        [146, 24],
        [146, 96],
        [14, 96],
        [14, 32],
      ] as P[],
      p.fill(3, 0.2),
      true,
    );
    row(12, (i) => p.box(24 + i * 10, 34 + ((i * 3) % 5) * 11, 4, 8, 0, p.fill(0, 0.8)));
    row(6, (i) => p.box(34 + i * 20, 34 + ((i * 3 + 1) % 5) * 11, 4, 8, 0, p.fill(0, 0.8)));
  },
  relais: (p) => {
    p.box(18, 92, 124, 12, 2, p.grey);
    p.box(34, 44, 44, 48, 4, p.fill(3));
    row(7, (i) =>
      p.path([
        [34, 50 + i * 6],
        [78, 50 + i * 6],
      ] as P[]),
    );
    p.path([
      [28, 38],
      [104, 30],
    ] as P[]);
    p.path([
      [104, 92],
      [104, 38],
      [116, 38],
    ] as P[]);
    p.path([
      [126, 92],
      [126, 24],
      [104, 24],
    ] as P[]);
    p.disc(104, 31, 4, p.fill(1));
  },
  roehre: (p) => {
    p.path(
      [
        [56, 88],
        [52, 40],
        [62, 20],
        [80, 10],
        [98, 20],
        [108, 40],
        [104, 88],
      ] as P[],
      p.fill(0, 0.2),
      true,
    );
    p.box(66, 36, 28, 40, 2, p.grey);
    p.path(
      [
        [72, 42],
        [80, 70],
        [88, 42],
      ] as P[],
      p.fill(3, 0.8),
    );
    p.box(54, 88, 52, 14, 3, p.grey);
    row(4, (i) =>
      p.path([
        [62 + i * 12, 102],
        [62 + i * 12, 112],
      ] as P[]),
    );
  },
  transistor: (p) => {
    p.path(
      [
        [54, 62],
        [54, 30],
        [66, 16],
        [94, 16],
        [106, 30],
        [106, 62],
      ] as P[],
      p.grey,
      true,
    );
    row(3, (i) =>
      p.path([
        [66 + i * 14, 62],
        [60 + i * 20, 108],
      ] as P[]),
    );
  },
  prozessor: (p) => {
    p.box(50, 30, 60, 60, 4, p.grey);
    p.box(64, 44, 32, 32, 2, p.fill(0));
    row(6, (i) => {
      p.path([
        [56 + i * 9.6, 30],
        [56 + i * 9.6, 18],
      ] as P[]);
      p.path([
        [56 + i * 9.6, 90],
        [56 + i * 9.6, 102],
      ] as P[]);
    });
  },
  kurbelmaschine: (p) => {
    p.path(
      [
        [20, 100],
        [28, 52],
        [112, 52],
        [122, 100],
      ] as P[],
      p.fill(0, 0.3),
      true,
    );
    p.box(24, 30, 94, 18, 3, p.grey);
    row(6, (i) =>
      p.path([
        [40 + i * 13, 60],
        [40 + i * 13, 84],
      ] as P[]),
    );
    p.path([
      [120, 78],
      [138, 78],
      [138, 50],
    ] as P[]);
    p.disc(138, 46, 6, p.fill(1));
  },
  rechenschieber: (p) => {
    p.box(6, 42, 148, 36, 3, p.fill(3, 0.2));
    p.box(20, 52, 148 - 14, 16, 1, p.grey);
    row(18, (i) =>
      p.path([
        [14 + i * 8, 42],
        [14 + i * 8, i % 5 ? 47 : 50],
      ] as P[]),
    );
    row(16, (i) =>
      p.path([
        [26 + i * 8, 68],
        [26 + i * 8, i % 5 ? 64 : 61],
      ] as P[]),
    );
    p.box(70, 36, 22, 48, 2, p.fill(0, 0.2));
  },
  taschenrechner: (p) => {
    p.box(46, 6, 68, 108, 7, p.grey);
    p.box(54, 14, 52, 20, 2, p.fill(2, 0.3));
    row(16, (i) => p.box(54 + (i % 4) * 13.4, 42 + Math.floor(i / 4) * 16, 10, 11, 2, p.fill(i % 4 === 3 ? 1 : 0, 0.4)));
  },
};
/** Zahnrad mit Zähnen und Achse. */
function gear(p: Pen, x: number, y: number, r: number): void {
  const n = Math.max(8, Math.round(r / 2.4));
  const pts: P[] = [];
  for (let i = 0; i < n * 4; i++) {
    const a = (i * 2 * Math.PI) / (n * 4);
    const q = i % 4 < 2 ? r : r * 0.8;
    pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]);
  }
  p.path(pts, p.fill(0, 0.35), true);
  p.disc(x, y, r * 0.22, p.grey);
}
