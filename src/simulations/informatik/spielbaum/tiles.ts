/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  streichhoelzer: 'streichhoelzer.webp',
  spielsteine: 'spielsteine.webp',
  muenzen: 'muenzen.webp',
  schachbrett: 'schachbrett.webp',
  wuerfel: 'spielwuerfel.webp',
  weggabelung: 'weggabelung.webp',
  notizblock: 'notizblock.webp',
  pokal: 'pokal.webp',
  xobrett: 'tictactoe-brett.webp',
  scheiben: 'scheibenspiel.webp',
  schilder: 'namensschilder.webp',
  laptop: 'laptop.webp',
  lupe: 'lupe.webp',
  sanduhr: 'sanduhr.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  if (r.h < 40 || r.w < 40) return;
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(30, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else draw(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}
function draw(v: View, r: Rect, f: (p: Pen) => void): void {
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
    g,
    box: (x, y, w, h, c) => {
      roundRect(g, x, y, w, h, 4);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = true) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i % th.series.length]!, a),
    grey: withAlpha(th.text, 0.14),
  });
  g.restore();
}
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  streichhoelzer: (p) => {
    [0, 1, 2, 3, 4].forEach((i) => {
      p.box(32 + i * 22, 36, 8, 66, p.fill(3, 0.35));
      p.disc(36 + i * 22, 32, 8, p.fill(1, 0.7));
    });
  },
  spielsteine: (p) => {
    [0, 1, 2].forEach((i) => p.disc(46 + i * 34, 72, 20, p.fill(i, 0.45)));
    p.disc(63, 46, 20, p.fill(3, 0.45));
    p.disc(97, 46, 20, p.fill(1, 0.45));
  },
  muenzen: (p) => {
    [0, 1, 2, 3].forEach((i) => p.box(46, 82 - i * 12, 42, 11, p.fill(3, 0.55)));
    p.disc(112, 76, 20, p.fill(3, 0.45));
  },
  schachbrett: (p) => {
    for (let i = 0; i < 36; i++) if ((i + Math.floor(i / 6)) % 2) p.box(32 + (i % 6) * 16, 12 + Math.floor(i / 6) * 16, 16, 16, p.grey);
    p.box(32, 12, 96, 96);
    p.disc(56, 36, 6, p.fill(0, 0.8));
    p.disc(104, 84, 6, p.fill(1, 0.8));
  },
  wuerfel: (p) => {
    p.box(50, 30, 60, 60, p.grey);
    [
      [65, 45],
      [95, 45],
      [80, 60],
      [65, 75],
      [95, 75],
    ].forEach(([x, y]) => p.disc(x!, y!, 5, p.fill(0, 0.9)));
  },
  weggabelung: (p) => {
    p.path(
      [
        [68, 112],
        [68, 66],
        [24, 22],
        [40, 8],
        [80, 48],
        [120, 8],
        [136, 22],
        [92, 66],
        [92, 112],
      ],
      p.grey,
    );
  },
  notizblock: (p) => {
    p.box(40, 14, 76, 94, p.grey);
    [34, 50, 66, 82].forEach((y) => p.path([[50, y], [106, y]], undefined, false));
    p.path(
      [
        [120, 100],
        [140, 30],
        [148, 33],
        [128, 102],
        [120, 110],
      ],
      p.fill(3, 0.5),
    );
  },
  pokal: (p) => {
    p.path(
      [
        [52, 20],
        [108, 20],
        [102, 58],
        [88, 70],
        [72, 70],
        [58, 58],
      ],
      p.fill(3, 0.55),
    );
    p.path([[54, 28], [34, 28], [40, 48], [58, 52]], undefined, false);
    p.path([[106, 28], [126, 28], [120, 48], [102, 52]], undefined, false);
    p.box(74, 70, 12, 22, p.fill(3, 0.4));
    p.box(56, 92, 48, 16, p.grey);
  },
  xobrett: (p) => {
    p.box(32, 12, 96, 96, p.grey);
    [64, 96].forEach((x) => p.path([[x, 16], [x, 104]], undefined, false));
    [44, 76].forEach((y) => p.path([[36, y], [124, y]], undefined, false));
    p.disc(48, 28, 9);
    p.path([[72, 52], [88, 68]], undefined, false);
    p.path([[88, 52], [72, 68]], undefined, false);
  },
  scheiben: (p) => {
    p.box(30, 18, 100, 84, p.fill(0, 0.3));
    for (let i = 0; i < 20; i++) p.disc(42 + (i % 5) * 19, 30 + Math.floor(i / 5) * 20, 7, i % 3 === 0 ? p.fill(1, 0.8) : i % 4 === 0 ? p.fill(3, 0.8) : p.grey);
  },
  schilder: (p) => {
    [16, 90].forEach((x, i) => {
      p.box(x, 44, 54, 34, p.fill(i * 2, 0.3));
      p.path([[x + 12, 62], [x + 42, 62]], undefined, false);
      p.path([[x + 10, 78], [x + 4, 94], [x + 50, 94], [x + 44, 78]], p.grey);
    });
  },
  laptop: (p) => {
    p.box(36, 24, 88, 58, p.fill(0, 0.2));
    p.path(
      [
        [22, 96],
        [36, 82],
        [124, 82],
        [138, 96],
      ],
      p.grey,
    );
  },
  lupe: (p) => {
    p.disc(70, 52, 32, p.fill(0, 0.15));
    p.path([[94, 76], [132, 108]], undefined, false);
  },
  sanduhr: (p) => {
    p.box(46, 12, 68, 10, p.grey);
    p.box(46, 98, 68, 10, p.grey);
    p.path([[54, 22], [106, 22], [84, 60], [106, 98], [54, 98], [76, 60]], p.fill(3, 0.2));
  },
};
