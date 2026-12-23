/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  sparschwein: 'sparschwein.webp',
  kontoauszug: 'kontoauszug.webp',
  tuer: 'haustuer.webp',
  badtuer: 'badezimmertuer.webp',
  schluessel: 'schluessel.webp',
  bund: 'schluesselbund.webp',
  kiste: 'kiste-mit-schloss.webp',
  drehkreuz: 'drehkreuz.webp',
  parkhaus: 'parkhaus.webp',
  schranke: 'parkschranke.webp',
  foerderband: 'foerderband.webp',
  paket: 'holzkiste.webp',
  eier: 'eierkarton.webp',
  teller: 'teller.webp',
  stapel: 'tellerstapel.webp',
  gabeln: 'gabel.webp',
  bruecke: 'bruecke.webp',
  enge: 'engebruecke.webp',
  ampel: 'ampel.webp',
  uhr: 'wanduhr.webp',
  schaltuhr: 'schaltuhr.webp',
  zaehler: 'handzaehler.webp',
  server: 'server.webp',
  laptop: 'laptop.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift. */
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 4) / img.naturalWidth, (pic.h - 4) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes).
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 190): number {
  const h = Math.min(maxH, bottom - y);
  if (h < 78 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(300, (w - (n - 1) * 8) / n);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  list.slice(0, n).forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, p.caption && h > 110 ? v.tr(p.caption) : ''));
  return h;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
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
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    g,
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

/** Schlüssel mit rundem Griff und Bart. */
const key = (p: Pen, x: number, y: number, c: number): void => {
  p.disc(x, y, 14, p.fill(c, 0.6));
  p.disc(x, y, 5);
  p.path([
    [x + 14, y],
    [x + 58, y],
    [x + 58, y + 12],
  ]);
  p.path([
    [x + 46, y],
    [x + 46, y + 9],
  ]);
};
const lockShape = (p: Pen, x: number, y: number, c: number): void => {
  p.path([
    [x + 7, y],
    [x + 7, y - 12],
    [x + 14, y - 18],
    [x + 23, y - 18],
    [x + 29, y - 12],
    [x + 29, y],
  ]);
  p.box(x, y, 36, 28, 5, p.fill(c, 0.75));
  p.disc(x + 18, y + 13, 4, p.grey);
};
const plate = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.disc(x, y, r * 0.65);
};
const fork = (p: Pen, x: number, y: number): void => {
  for (const d of [-9, -3, 3, 9])
    p.path([
      [x + d, y],
      [x + d, y + 24],
    ]);
  p.path(
    [
      [x - 10, y + 24],
      [x + 10, y + 24],
      [x + 3, y + 36],
      [x + 3, y + 78],
      [x - 3, y + 78],
      [x - 3, y + 36],
    ],
    p.grey,
    true,
  );
};
const dial = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    p.path([
      [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8],
      [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92],
    ]);
  }
  p.path([
    [x, y - r * 0.6],
    [x, y],
    [x + r * 0.4, y + r * 0.2],
  ]);
};
const crate = (p: Pen, x: number, y: number, s: number): void => {
  p.box(x, y, s, s, 3, p.fill(3, 0.45));
  p.path([
    [x + 5, y + s - 5],
    [x + s - 5, y + 5],
  ]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sparschwein: (p) => {
    p.box(36, 36, 82, 56, 28, p.fill(1, 0.45));
    p.disc(122, 62, 16, p.fill(1, 0.45));
    p.disc(108, 52, 2, p.grey);
    p.box(66, 34, 24, 5, 2, p.grey);
    for (const x of [52, 68, 92, 104]) p.box(x, 90, 9, 16, 2, p.fill(1, 0.45));
  },
  kontoauszug: (p) => {
    p.box(38, 10, 84, 102, 4, p.grey);
    p.box(48, 20, 44, 9, 2, p.fill(0, 0.6));
    for (let i = 0; i < 5; i++) {
      p.path([
        [48, 44 + i * 13],
        [88, 44 + i * 13],
      ]);
      p.box(96, 40 + i * 13, 18, 8, 2, p.fill(i % 2 ? 1 : 2, 0.55));
    }
  },
  tuer: (p) => {
    p.box(52, 8, 56, 104, 2, p.fill(3, 0.5));
    p.box(62, 18, 36, 34, 2);
    p.box(62, 64, 36, 38, 2);
    p.disc(98, 60, 4, p.grey);
  },
  badtuer: (p) => {
    p.box(36, 8, 88, 104, 3, p.fill(0, 0.25));
    p.box(66, 40, 46, 48, 8, p.grey);
    p.disc(89, 56, 10, p.fill(1, 0.75));
    p.path([
      [72, 76],
      [106, 76],
    ]);
  },
  schluessel: (p) => key(p, 46, 60, 3),
  bund: (p) => {
    p.disc(56, 30, 20);
    key(p, 46, 60, 3);
    key(p, 62, 84, 0);
  },
  kiste: (p) => {
    p.box(26, 46, 108, 62, 6, p.fill(3, 0.45));
    p.path([
      [26, 68],
      [134, 68],
    ]);
    lockShape(p, 62, 62, 2);
  },
  drehkreuz: (p) => {
    p.box(96, 36, 30, 72, 5, p.grey);
    for (const [x, y] of [
      [36, 44],
      [60, 92],
      [46, 68],
    ] as const)
      p.path([
        [96, 52],
        [x, y],
      ]);
    p.disc(96, 52, 8, p.fill(0, 0.6));
  },
  parkhaus: (p) => {
    p.box(18, 20, 124, 14, 3, p.fill(0, 0.4));
    for (const x of [22, 80, 138])
      p.path([
        [x, 34],
        [x, 100],
      ]);
    for (const x of [34, 92]) p.box(x, 72, 34, 22, 7, p.fill(x > 50 ? 1 : 2, 0.55));
    p.disc(80, 44, 5, p.fill(2, 0.9));
  },
  schranke: (p) => {
    p.box(24, 56, 22, 52, 4, p.fill(3, 0.6));
    p.box(40, 58, 106, 12, 3, p.grey);
    for (let i = 0; i < 4; i++) p.box(52 + i * 24, 58, 12, 12, 1, p.fill(1, 0.75));
    p.disc(35, 64, 7, p.grey);
  },
  foerderband: (p) => {
    p.box(14, 74, 132, 18, 9, p.grey);
    for (const x of [26, 56, 86, 116, 134]) p.disc(x, 83, 5);
    for (const x of [34, 82]) crate(p, x, 46, 28);
    p.path([
      [30, 92],
      [30, 108],
    ]);
    p.path([
      [130, 92],
      [130, 108],
    ]);
  },
  paket: (p) => crate(p, 40, 20, 80),
  eier: (p) => {
    p.box(14, 52, 132, 50, 10, p.fill(3, 0.35));
    for (let i = 0; i < 5; i++) for (const y of [66, 88]) p.disc(30 + i * 25, y, 9, (i + y) % 3 ? p.grey : undefined);
  },
  teller: (p) => plate(p, 80, 60, 46),
  stapel: (p) => {
    for (let i = 0; i < 5; i++) p.box(30, 92 - i * 13, 100, 11, 5, p.grey);
  },
  gabeln: (p) => {
    fork(p, 58, 22);
    fork(p, 102, 22);
  },
  bruecke: (p) => {
    p.box(10, 72, 140, 10, 2, p.grey);
    for (let i = 0; i < 5; i++)
      p.path([
        [20 + i * 24, 72],
        [32 + i * 24, 40],
        [44 + i * 24, 72],
      ]);
    p.path([
      [32, 40],
      [128, 40],
    ]);
    for (const x of [18, 128]) p.box(x, 82, 14, 26, 2, p.fill(3, 0.4));
  },
  enge: (p) => {
    p.box(44, 40, 72, 40, 2, p.grey);
    p.path([
      [44, 40],
      [116, 40],
    ]);
    p.box(4, 48, 34, 22, 7, p.fill(0, 0.6));
    p.box(122, 48, 34, 22, 7, p.fill(1, 0.6));
    for (const y of [32, 88])
      p.path([
        [40, y],
        [120, y],
      ]);
  },
  ampel: (p) => {
    p.box(58, 8, 44, 84, 12, p.grey);
    p.disc(80, 24, 11, p.fill(1, 0.85));
    p.disc(80, 50, 11, p.fill(3, 0.35));
    p.disc(80, 76, 11, p.fill(2, 0.35));
    p.path([
      [80, 92],
      [80, 112],
    ]);
  },
  uhr: (p) => dial(p, 80, 60, 46),
  schaltuhr: (p) => {
    p.box(36, 8, 88, 104, 10, p.grey);
    dial(p, 80, 46, 28);
    for (const x of [58, 92]) p.box(x, 84, 10, 16, 2, p.fill(0, 0.5));
  },
  zaehler: (p) => {
    p.disc(80, 68, 38, p.grey);
    p.box(56, 58, 48, 20, 3, p.fill(0, 0.35));
    for (let i = 1; i < 4; i++)
      p.path([
        [56 + i * 12, 58],
        [56 + i * 12, 78],
      ]);
    p.box(72, 14, 16, 16, 3, p.fill(3, 0.6));
  },
  server: (p) => {
    p.box(46, 8, 68, 104, 4, p.grey);
    for (let i = 0; i < 6; i++) {
      p.box(52, 16 + i * 15, 56, 11, 2);
      p.disc(100, 21 + i * 15, 2.5, p.fill(2, 0.9));
    }
  },
  laptop: (p) => {
    p.box(34, 18, 92, 62, 5, p.fill(0, 0.3));
    p.path(
      [
        [20, 86],
        [140, 86],
        [150, 102],
        [10, 102],
      ],
      p.grey,
      true,
    );
  },
};
