/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  kasse: 'supermarktkasse.webp',
  einkaufswagen: 'einkaufswagen.webp',
  scanner: 'kassenscanner.webp',
  bon: 'kassenbon.webp',
  herd: 'herd-toepfe.webp',
  kochtopf: 'kochtopf.webp',
  nummer: 'wartenummer.webp',
  schaukel: 'schaukel.webp',
  drucker: 'drucker.webp',
  sanduhr: 'sanduhr.webp',
  eieruhr: 'eieruhr.webp',
  stoppuhr: 'stoppuhr.webp',
  wanduhr: 'wanduhr.webp',
  wartezimmer: 'wartezimmer.webp',
  krankenwagen: 'krankenwagen.webp',
  klemmbrett: 'klemmbrett.webp',
  laptop: 'laptop.webp',
  prozessor: 'prozessor.webp',
  toaster: 'toaster.webp',
  tabletts: 'tablettstapel.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift. */
  caption?: string;
}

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

/** Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die Reihe. */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 190): number {
  const h = Math.min(maxH, bottom - y);
  if (h < 74 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(300, (w - (n - 1) * 8) / n);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  list.slice(0, n).forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, p.caption && h > 110 ? v.tr(p.caption) : ''));
  return h;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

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
  g.strokeStyle = withAlpha(th.text, 0.6);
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

const clockFace = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.path([
    [x, y - r * 0.7],
    [x, y],
    [x + r * 0.5, y + r * 0.2],
  ]);
};
const pot = (p: Pen, x: number, y: number, w: number, c: number): void => {
  p.box(x, y, w, w * 0.6, 4, p.fill(c, 0.45));
  p.path([
    [x - 6, y + 4],
    [x, y + 4],
  ]);
  p.path([
    [x + w, y + 4],
    [x + w + 6, y + 4],
  ]);
  p.path([
    [x, y - 4],
    [x + w, y - 4],
  ]);
};
const cart = (p: Pen, x: number, y: number, full: boolean): void => {
  p.path(
    [
      [x, y],
      [x + 16, y],
      [x + 30, y + 42],
      [x + 86, y + 42],
      [x + 96, y + 10],
      [x + 20, y + 10],
    ],
    p.grey,
  );
  p.disc(x + 38, y + 54, 7);
  p.disc(x + 78, y + 54, 7);
  if (full) {
    p.box(x + 30, y - 6, 18, 20, 2, p.fill(0, 0.5));
    p.box(x + 52, y - 12, 14, 26, 2, p.fill(2, 0.5));
    p.disc(x + 80, y + 2, 10, p.fill(3, 0.5));
  }
};
const hourglass = (p: Pen): void => {
  p.box(46, 6, 68, 10, 3, p.fill(3, 0.5));
  p.box(46, 104, 68, 10, 3, p.fill(3, 0.5));
  p.path(
    [
      [56, 16],
      [104, 16],
      [84, 60],
      [104, 104],
      [56, 104],
      [76, 60],
    ],
    p.grey,
    true,
  );
  p.path(
    [
      [66, 98],
      [80, 76],
      [94, 98],
    ],
    p.fill(3, 0.6),
    true,
  );
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  kasse: (p) => {
    p.box(10, 72, 140, 34, 4, p.grey);
    p.box(20, 64, 90, 8, 3, p.fill(0, 0.3));
    p.box(34, 48, 18, 16, 2, p.fill(2, 0.5));
    p.box(60, 40, 14, 24, 2, p.fill(3, 0.5));
    p.box(112, 36, 32, 22, 3, p.fill(0, 0.5));
    p.path([
      [128, 58],
      [128, 72],
    ]);
  },
  einkaufswagen: (p) => cart(p, 26, 34, true),
  scanner: (p) => {
    p.box(16, 46, 66, 52, 3, p.fill(3, 0.3));
    for (let i = 0; i < 8; i++)
      p.path([
        [30 + i * 5, 62],
        [30 + i * 5, 82],
      ]);
    p.box(100, 34, 44, 26, 8, p.grey);
    p.path(
      [
        [116, 60],
        [128, 100],
        [142, 98],
        [132, 60],
      ],
      p.grey,
      true,
    );
    p.path([
      [100, 48],
      [76, 70],
    ]);
  },
  bon: (p) => {
    p.path(
      [
        [52, 8],
        [108, 8],
        [108, 108],
        [99, 102],
        [90, 108],
        [80, 102],
        [70, 108],
        [61, 102],
        [52, 108],
      ],
      p.grey,
      true,
    );
    for (let i = 0; i < 6; i++)
      p.path([
        [62, 24 + i * 12],
        [i % 2 ? 90 : 98, 24 + i * 12],
      ]);
  },
  herd: (p) => {
    p.box(12, 66, 136, 44, 6, p.grey);
    pot(p, 24, 40, 30, 0);
    pot(p, 68, 34, 34, 1);
    pot(p, 114, 46, 24, 2);
    for (const x of [34, 60, 86, 112]) p.disc(x, 94, 6);
  },
  kochtopf: (p) => {
    pot(p, 40, 44, 80, 0);
    for (const x of [62, 80, 98])
      p.path([
        [x, 34],
        [x - 5, 24],
        [x + 3, 14],
      ]);
  },
  nummer: (p) => {
    p.box(44, 14, 72, 56, 14, p.fill(1, 0.5));
    p.path(
      [
        [62, 70],
        [62, 108],
        [98, 108],
        [98, 70],
      ],
      p.grey,
      true,
    );
    p.disc(80, 42, 14, p.grey);
  },
  schaukel: (p) => {
    p.path([
      [20, 110],
      [40, 16],
      [120, 16],
      [140, 110],
    ]);
    for (const x of [58, 96]) {
      p.path([
        [x, 16],
        [x, 80],
      ]);
      p.path([
        [x + 12, 16],
        [x + 12, 80],
      ]);
      p.box(x - 4, 80, 20, 6, 2, p.fill(x > 70 ? 1 : 0, 0.5));
    }
  },
  drucker: (p) => {
    p.box(46, 10, 68, 30, 2, p.grey);
    p.box(22, 40, 116, 44, 8, p.fill(0, 0.35));
    p.box(44, 68, 72, 40, 2, p.grey);
    for (let i = 0; i < 3; i++)
      p.path([
        [56, 80 + i * 9],
        [104, 80 + i * 9],
      ]);
    p.disc(122, 52, 4, p.fill(2, 0.8));
  },
  sanduhr: hourglass,
  eieruhr: (p) => {
    p.disc(80, 66, 44, p.fill(3, 0.45));
    p.box(68, 12, 24, 12, 4, p.grey);
    clockFace(p, 80, 66, 28);
  },
  stoppuhr: (p) => {
    p.box(72, 6, 16, 12, 3, p.grey);
    clockFace(p, 80, 64, 46);
  },
  wanduhr: (p) => clockFace(p, 80, 60, 52),
  wartezimmer: (p) => {
    for (const x of [20, 66, 112]) {
      p.box(x, 34, 30, 36, 5, p.fill(0, 0.35));
      p.box(x - 2, 72, 34, 10, 3, p.fill(0, 0.55));
      p.path([
        [x + 3, 82],
        [x, 108],
      ]);
      p.path([
        [x + 27, 82],
        [x + 30, 108],
      ]);
    }
  },
  krankenwagen: (p) => {
    p.box(14, 40, 96, 52, 6, p.grey);
    p.path(
      [
        [110, 54],
        [134, 54],
        [148, 74],
        [148, 92],
        [110, 92],
      ],
      p.grey,
      true,
    );
    p.box(52, 28, 22, 12, 3, p.fill(0, 0.7));
    p.box(56, 52, 10, 30, 1, p.fill(1, 0.7));
    p.box(46, 62, 30, 10, 1, p.fill(1, 0.7));
    p.disc(40, 94, 12, p.grey);
    p.disc(124, 94, 12, p.grey);
  },
  klemmbrett: (p) => {
    p.box(40, 14, 80, 100, 6, p.fill(3, 0.3));
    p.box(62, 8, 36, 14, 3, p.grey);
    for (let i = 0; i < 4; i++) {
      p.box(52, 36 + i * 18, 10, 10, 2);
      p.path([
        [70, 42 + i * 18],
        [108, 42 + i * 18],
      ]);
    }
  },
  laptop: (p) => {
    p.box(34, 18, 92, 62, 5, p.fill(0, 0.35));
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
  prozessor: (p) => {
    p.box(40, 20, 80, 80, 6, p.fill(2, 0.4));
    p.box(58, 38, 44, 44, 4, p.grey);
    for (let i = 0; i < 5; i++) {
      const a = 30 + i * 15;
      p.path([
        [a + 20, 8],
        [a + 20, 20],
      ]);
      p.path([
        [a + 20, 100],
        [a + 20, 112],
      ]);
      p.path([
        [28, a],
        [40, a],
      ]);
      p.path([
        [120, a],
        [132, a],
      ]);
    }
  },
  toaster: (p) => {
    p.box(30, 40, 100, 66, 16, p.grey);
    p.box(48, 22, 26, 20, 4, p.fill(3, 0.6));
    p.box(86, 22, 26, 20, 4, p.fill(3, 0.6));
    p.disc(110, 78, 8);
  },
  tabletts: (p) => {
    for (let i = 0; i < 5; i++) p.box(26, 92 - i * 14, 108, 10, 4, p.fill(i % 3, 0.45));
  },
};
