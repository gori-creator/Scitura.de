/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  stapel: 'kartenstapel.webp',
  reissverschluss: 'reissverschluss.webp',
  pizza: 'pizza-viertel.webp',
  baum: 'baum-aeste.webp',
  weiche: 'gleisweiche.webp',
  kiste: 'leere-kiste.webp',
  telefonbuch: 'telefonbuch.webp',
  spiegel: 'spiegel-endlos.webp',
  matroschka: 'matroschka.webp',
  waage: 'balkenwaage.webp',
  lupe: 'lupe.webp',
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
  stapel: (p) => {
    for (const x of [20, 90]) {
      for (let i = 2; i >= 0; i--) p.box(x + i * 6, 32 - i * 5, 42, 62, 5, p.fill(x < 50 ? 0 : 4, 0.25));
      p.disc(x + 21, 63, 8, p.fill(x < 50 ? 0 : 4));
    }
  },
  reissverschluss: (p) => {
    p.box(28, 6, 34, 108, 4, p.fill(0, 0.3));
    p.box(98, 6, 34, 108, 4, p.fill(0, 0.3));
    for (let i = 0; i < 9; i++) {
      const open = i < 4 ? (4 - i) * 5 : 0;
      p.box(62 - open, 10 + i * 12, 18, 6, 2, p.grey);
      p.box(80 + open, 16 + i * 12, 18, 6, 2, p.grey);
    }
    p.box(70, 52, 20, 18, 4, p.fill(3, 0.7));
  },
  pizza: (p) => {
    p.disc(76, 60, 46, p.fill(3, 0.4));
    p.disc(76, 60, 40, p.fill(1, 0.25));
    p.path([
      [76, 14],
      [76, 106],
    ]);
    p.path([
      [30, 60],
      [122, 60],
    ]);
    for (const [x, y] of [
      [58, 42],
      [96, 40],
      [60, 80],
      [94, 82],
    ] as const)
      p.disc(x, y, 6, p.fill(1, 0.7));
  },
  baum: (p) => {
    const branch = (x: number, y: number, dx: number, dy: number, deep: number): void => {
      for (const d of [-1, 1]) {
        p.path([
          [x, y],
          [x + d * dx, y - dy],
        ]);
        if (deep) branch(x + d * dx, y - dy, dx / 2, dy * 0.85, deep - 1);
        else p.disc(x + d * dx, y - dy, 5, p.fill(2, 0.6));
      }
    };
    p.box(75, 86, 10, 28, 2, p.fill(3, 0.6));
    branch(80, 86, 34, 30, 2);
  },
  weiche: (p) => {
    for (const d of [-1, 1]) {
      p.path([
        [80 + d * 56, 6],
        [80 + d * 8, 66],
        [80 + d * 8, 114],
      ]);
      p.path([
        [80 + d * 36, 6],
        [80, 48],
      ]);
    }
    for (const y of [76, 90, 104])
      p.path([
        [64, y],
        [96, y],
      ]);
  },
  kiste: (p) => {
    p.path(
      [
        [24, 40],
        [136, 40],
        [126, 104],
        [34, 104],
      ],
      p.fill(3, 0.4),
      true,
    );
    p.oval(80, 40, 56, 12, p.grey);
    for (const y of [62, 82])
      p.path([
        [30, y],
        [130, y],
      ]);
  },
  telefonbuch: (p) => {
    p.box(30, 18, 100, 84, 4, p.fill(3, 0.5));
    for (let i = 0; i < 6; i++)
      p.path([
        [34, 82 + i * 3],
        [126, 82 + i * 3],
      ]);
    p.box(46, 32, 68, 22, 3, p.fill(0, 0.4));
  },
  spiegel: (p) => {
    for (let i = 0; i < 5; i++) p.box(20 + i * 13, 8 + i * 10, 120 - i * 26, 104 - i * 20, 2, p.fill(i % 2 ? 4 : 0, 0.2));
  },
  matroschka: (p) => {
    for (const [x, h] of [
      [38, 88],
      [88, 62],
      [124, 40],
    ] as const) {
      p.oval(x, 108 - h * 0.35, h * 0.3, h * 0.35, p.fill(1, 0.5));
      p.disc(x, 108 - h * 0.8, h * 0.2, p.fill(3, 0.5));
    }
  },
  waage: (p) => {
    p.path([
      [80, 104],
      [80, 24],
    ]);
    p.path([
      [28, 32],
      [132, 32],
    ]);
    p.box(56, 104, 48, 8, 3, p.grey);
    for (const x of [28, 132])
      p.path(
        [
          [x - 18, 66],
          [x, 32],
          [x + 18, 66],
        ],
        p.fill(x < 80 ? 0 : 4, 0.3),
        true,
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
};
