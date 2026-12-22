/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  luecke: 'karten-luecke.webp',
  waggons: 'waggons.webp',
  puzzle: 'puzzle-fast-fertig.webp',
  pfeifen: 'orgelpfeifen.webp',
  hamsterrad: 'hamsterrad.webp',
  kugel: 'kugel-tischkante.webp',
  kino: 'kinositze.webp',
  faecher: 'spielkarten-faecher.webp',
  karteikasten: 'karteikasten.webp',
  buecher: 'buecherregal.webp',
  sanduhr: 'sanduhr.webp',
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
  luecke: (p) => {
    for (const x of [8, 42, 90, 124]) p.box(x, 46, 28, 48, 4, p.fill(2, 0.35));
    p.box(66, 8, 28, 48, 4, p.fill(3, 0.6));
    p.path([
      [80, 62],
      [80, 92],
    ]);
  },
  waggons: (p) => {
    for (const x of [6, 58, 110]) {
      p.box(x, 48, 44, 30, 3, p.fill(x === 110 ? 3 : 0, 0.5));
      p.disc(x + 11, 84, 6, p.grey);
      p.disc(x + 33, 84, 6, p.grey);
    }
    for (const x of [50, 102])
      p.path([
        [x, 72],
        [x + 8, 72],
      ]);
    p.path([
      [2, 92],
      [158, 92],
    ]);
  },
  puzzle: (p) => {
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if (!(x === 2 && y === 1)) p.box(20 + x * 28, 18 + y * 28, 28, 28, 1, p.fill((x + y) % 3, 0.35));
    p.box(122, 84, 28, 28, 1, p.fill(3, 0.7));
  },
  pfeifen: (p) => {
    [88, 78, 68, 42, 58, 48, 34].forEach((h, i) => {
      p.box(16 + i * 19, 108 - h, 13, h, 2, p.fill(i === 3 ? 1 : 4, 0.4));
      p.box(19 + i * 19, 96, 7, 4, 1, p.grey);
    });
  },
  hamsterrad: (p) => {
    p.disc(80, 54, 46, p.fill(0, 0.15));
    p.disc(80, 54, 38, p.grey);
    p.oval(80, 80, 18, 11, p.fill(3, 0.7));
    p.disc(97, 74, 8, p.fill(3, 0.7));
    p.path([
      [80, 54],
      [44, 112],
      [116, 112],
      [80, 54],
    ]);
  },
  kugel: (p) => {
    p.box(44, 62, 112, 10, 1, p.fill(3, 0.6));
    p.box(136, 72, 10, 40, 1, p.fill(3, 0.4));
    p.disc(46, 46, 15, p.fill(0, 0.6));
    p.path([
      [26, 62],
      [18, 84],
      [16, 104],
    ]);
  },
  kino: (p) => {
    for (let i = 0; i < 4; i++) {
      p.box(10 + i * 36, 30, 30, 40, 6, p.fill(1, i === 1 ? 0.12 : 0.55));
      p.box(10 + i * 36, 66, 30, 16, 4, p.fill(1, i === 1 ? 0.2 : 0.7));
      p.box(20 + i * 36, 82, 10, 20, 1, p.grey);
    }
  },
  faecher: (p) => {
    for (let i = 0; i < 5; i++) p.box(26 + i * 22, 30 + Math.abs(i - 2) * 6, 28, 62, 4, p.fill(i, 0.3));
  },
  karteikasten: (p) => {
    p.box(20, 14, 120, 96, 3, p.fill(3, 0.45));
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) {
        p.box(26 + x * 38, 20 + y * 29, 32, 24, 2, p.fill(3, 0.25));
        p.disc(42 + x * 38, 34 + y * 29, 2.5, p.grey);
      }
  },
  buecher: (p) => {
    [40, 48, 56, 64, 74, 84].forEach((h, i) => p.box(20 + i * 20, 104 - h, 18, h, 1, p.fill(i % 5, 0.5)));
    p.box(12, 104, 136, 6, 1, p.fill(3, 0.6));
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
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
};
