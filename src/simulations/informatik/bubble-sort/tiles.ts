/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  blasen: 'seifenblasen.webp',
  glas: 'sprudelglas.webp',
  matroschkas: 'matroschkas-unsortiert.webp',
  hase: 'hase.webp',
  schildkroete: 'schildkroete.webp',
  treppe: 'holztreppe.webp',
  uhr: 'stoppuhr.webp',
  stopp: 'stoppschild.webp',
  glaeser: 'drei-glaeser.webp',
  kaefer: 'marienkaefer.webp',
  faecher: 'spielkarten-faecher.webp',
  kloetze: 'holzkloetze.webp',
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
  blasen: (p) => {
    for (const [x, y, r, c] of [
      [48, 84, 12, 0],
      [92, 90, 8, 2],
      [70, 52, 18, 4],
      [118, 60, 14, 0],
      [96, 26, 22, 2],
    ] as const) {
      p.disc(x, y, r, p.fill(c, 0.25));
      p.disc(x - r * 0.35, y - r * 0.35, r * 0.18, p.fill(c, 0.5));
    }
  },
  glas: (p) => {
    p.path(
      [
        [48, 12],
        [112, 12],
        [104, 108],
        [56, 108],
      ],
      p.fill(0, 0.15),
      true,
    );
    for (const [x, y, r] of [
      [66, 94, 3],
      [84, 86, 4],
      [96, 70, 5],
      [70, 64, 6],
      [88, 46, 7],
      [68, 34, 8],
    ] as const)
      p.disc(x, y, r, p.fill(0, 0.3));
  },
  matroschkas: (p) => {
    for (const [x, h, c] of [
      [24, 62, 1],
      [56, 34, 3],
      [92, 84, 2],
      [130, 50, 0],
    ] as const) {
      p.oval(x, 106 - h * 0.32, h * 0.24, h * 0.32, p.fill(c, 0.5));
      p.disc(x, 106 - h * 0.76, h * 0.18, p.fill(c, 0.3));
    }
  },
  hase: (p) => {
    p.oval(74, 80, 40, 22, p.fill(3, 0.4));
    p.disc(118, 60, 15, p.fill(3, 0.4));
    p.oval(108, 32, 5, 18, p.fill(3, 0.4));
    p.oval(120, 32, 5, 18, p.fill(3, 0.4));
    p.disc(123, 57, 2, p.grey);
    p.disc(34, 72, 7, p.grey);
    p.oval(52, 100, 18, 6, p.fill(3, 0.4));
  },
  schildkroete: (p) => {
    p.oval(28, 74, 14, 9, p.fill(2, 0.35));
    for (const x of [54, 100]) p.box(x, 86, 14, 20, 6, p.fill(2, 0.35));
    p.oval(80, 72, 44, 28, p.fill(3, 0.5));
    p.path([
      [44, 72],
      [116, 72],
    ]);
    for (const x of [62, 80, 98])
      p.path([
        [x, 48],
        [x, 96],
      ]);
    p.disc(22, 71, 2, p.grey);
  },
  treppe: (p) => {
    for (let i = 0; i < 5; i++) p.box(20 + i * 24, 92 - i * 18, 24, 20 + i * 18, 1, p.fill(3, 0.25 + i * 0.08));
  },
  uhr: (p) => {
    p.box(72, 8, 16, 14, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.path([
      [80, 66],
      [80, 34],
    ]);
    p.path([
      [80, 66],
      [102, 78],
    ]);
  },
  stopp: (p) => {
    p.box(76, 82, 8, 36, 1, p.grey);
    p.path(
      Array.from({ length: 8 }, (_, i) => [80 + 42 * Math.cos((i + 0.5) * (Math.PI / 4)), 46 + 42 * Math.sin((i + 0.5) * (Math.PI / 4))] as const),
      p.fill(1, 0.7),
      true,
    );
    p.box(56, 40, 48, 12, 2, p.fill(1, 0.15));
  },
  glaeser: (p) => {
    for (const [x, c] of [
      [12, 0],
      [62, -1],
      [112, 1],
    ] as const) {
      p.box(x, 30, 36, 72, 5, 'transparent');
      if (c >= 0) p.box(x + 3, 58, 30, 41, 3, p.fill(c, 0.55));
    }
  },
  kaefer: (p) => {
    p.disc(80, 34, 16, p.grey);
    p.disc(80, 70, 36, p.fill(1, 0.6));
    p.path([
      [80, 34],
      [80, 106],
    ]);
    for (const [x, y] of [
      [62, 58],
      [98, 58],
      [60, 82],
      [100, 82],
    ] as const)
      p.disc(x, y, 6, p.grey);
  },
  faecher: (p) => {
    for (let i = 0; i < 5; i++) p.box(26 + i * 22, 30 + Math.abs(i - 2) * 6, 28, 62, 4, p.fill(i, 0.3));
  },
  kloetze: (p) => {
    [50, 80, 30, 65].forEach((h, i) => p.box(22 + i * 30, 106 - h, 26, h, 2, p.fill(i, 0.45)));
  },
};
