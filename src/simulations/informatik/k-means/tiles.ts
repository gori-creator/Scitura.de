/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  obstschale: 'obstschale.webp',
  apfel: 'apfel.webp',
  knopf: 'knopf.webp',
  murmel: 'glasmurmel.webp',
  regal: 'buecherregal.webp',
  pizza: 'pizza.webp',
  faecher: 'farbfaecher.webp',
  stifte: 'filzstifte.webp',
  nadel: 'stecknadel.webp',
  socken: 'sportsocken.webp',
  bus: 'wasserstoff-bus.webp',
  obstkorb: 'obstkorb-gemischt.webp',
  knopfdose: 'knopfdose.webp',
  murmeln: 'murmeln-bunt.webp',
  stapel: 'buecherstapel.webp',
  stadtplan: 'stadtplan-haeuser.webp',
  haltestelle: 'bushaltestelle.webp',
  farbkasten: 'farbkasten.webp',
  pinnwand: 'pinnwand-nadeln.webp',
  waesche: 'waeschestapel.webp',
  stuecke: 'pizzastuecke.webp',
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

const fruit = (p: Pen, x: number, y: number, r: number, c: number): void => {
  p.disc(x, y, r, p.fill(c, 0.6));
  p.path([
    [x, y - r],
    [x + 3, y - r - 8],
  ]);
};
const button = (p: Pen, x: number, y: number, r: number, c: number): void => {
  p.disc(x, y, r, p.fill(c, 0.55));
  p.disc(x, y, r * 0.7);
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) p.disc(x + dx * r * 0.2, y + dy * r * 0.2, r * 0.09, p.grey);
};
const marble = (p: Pen, x: number, y: number, r: number, c: number): void => {
  p.disc(x, y, r, p.fill(c, 0.45));
  p.path([
    [x - r * 0.6, y + r * 0.2],
    [x - r * 0.1, y - r * 0.2],
    [x + r * 0.2, y + r * 0.25],
    [x + r * 0.65, y - r * 0.15],
  ]);
};
const pin = (p: Pen, x: number, y: number, c: number): void => {
  p.path([
    [x, y],
    [x, y + 26],
  ]);
  p.disc(x, y, 7, p.fill(c, 0.8));
};
const stack = (p: Pen, x: number, n: number, c: number): void => {
  for (let i = 0; i < n; i++) p.box(x + (i % 2) * 3, 96 - i * 12, 36, 11, 2, p.fill((c + i) % 4, 0.5));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  obstschale: (p) => {
    fruit(p, 58, 62, 17, 1);
    fruit(p, 92, 58, 19, 3);
    fruit(p, 76, 44, 13, 2);
    p.path(
      [
        [26, 68],
        [134, 68],
        [112, 100],
        [48, 100],
      ],
      p.fill(0, 0.35),
      true,
    );
  },
  apfel: (p) => fruit(p, 80, 66, 36, 1),
  knopf: (p) => button(p, 80, 60, 42, 0),
  murmel: (p) => marble(p, 80, 60, 38, 2),
  regal: (p) => {
    [44, 62, 80, 56, 70, 40, 66].forEach((h, i) => p.box(22 + i * 17, 100 - h, 14, h, 2, p.fill(i % 4, 0.5)));
    p.path([
      [16, 101],
      [146, 101],
    ]);
  },
  pizza: (p) => {
    p.disc(80, 60, 48, p.fill(3, 0.45));
    for (const [x, y] of [
      [62, 44],
      [96, 40],
      [78, 66],
      [58, 76],
      [104, 70],
      [86, 88],
    ] as const)
      p.disc(x, y, 7, p.fill(1, 0.7));
  },
  faecher: (p) => {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + 0.25 + i * 0.52;
      p.path(
        [
          [80, 96],
          [80 + 62 * Math.cos(a - 0.2), 96 + 62 * Math.sin(a - 0.2)],
          [80 + 62 * Math.cos(a + 0.2), 96 + 62 * Math.sin(a + 0.2)],
        ],
        p.fill(i, 0.6),
        true,
      );
    }
  },
  stifte: (p) => {
    for (let i = 0; i < 4; i++) {
      const y = 26 + i * 22;
      p.box(34, y, 100, 13, 4, p.grey);
      p.box(16, y, 30, 13, 4, p.fill(i, 0.7));
    }
  },
  nadel: (p) => {
    p.path([
      [80, 40],
      [80, 108],
    ]);
    p.disc(80, 30, 16, p.fill(1, 0.7));
  },
  socken: (p) => {
    for (const x of [36, 90])
      p.path(
        [
          [x, 18],
          [x + 22, 18],
          [x + 22, 66],
          [x + 44, 82],
          [x + 40, 102],
          [x + 22, 102],
          [x, 80],
        ],
        p.fill(0, 0.3),
        true,
      );
  },
  bus: (p) => {
    p.box(14, 38, 132, 50, 9, p.fill(0, 0.4));
    for (let i = 0; i < 5; i++) p.box(22 + i * 24, 46, 19, 18, 2, p.grey);
    p.disc(44, 90, 10, p.grey);
    p.disc(114, 90, 10, p.grey);
  },
  obstkorb: (p) => {
    fruit(p, 52, 58, 16, 1);
    fruit(p, 80, 50, 18, 3);
    fruit(p, 110, 60, 14, 2);
    fruit(p, 74, 68, 13, 0);
    p.path(
      [
        [22, 66],
        [138, 66],
        [122, 104],
        [38, 104],
      ],
      p.fill(3, 0.3),
      true,
    );
    for (const y of [78, 90])
      p.path([
        [30, y],
        [130, y],
      ]);
  },
  knopfdose: (p) => {
    p.box(22, 30, 116, 74, 12, p.grey);
    for (const [x, y, r, c] of [
      [48, 54, 15, 0],
      [82, 48, 11, 1],
      [112, 60, 18, 2],
      [66, 82, 12, 3],
      [94, 84, 9, 0],
      [44, 86, 8, 1],
    ] as const)
      button(p, x, y, r, c);
  },
  murmeln: (p) => {
    for (const [x, y, r, c] of [
      [46, 74, 22, 0],
      [86, 80, 18, 1],
      [118, 68, 20, 2],
      [70, 42, 16, 3],
      [104, 36, 12, 0],
    ] as const)
      marble(p, x, y, r, c);
  },
  stapel: (p) => {
    stack(p, 16, 4, 0);
    stack(p, 62, 6, 1);
    stack(p, 108, 3, 2);
  },
  stadtplan: (p) => {
    p.box(14, 12, 132, 96, 4, p.fill(2, 0.2));
    p.path([
      [14, 60],
      [146, 56],
    ]);
    p.path([
      [74, 12],
      [86, 108],
    ]);
    for (const [x, y] of [
      [28, 24],
      [46, 34],
      [108, 26],
      [122, 40],
      [34, 82],
      [50, 90],
      [112, 84],
      [124, 76],
    ] as const)
      p.box(x, y, 10, 9, 1, p.fill(1, 0.6));
  },
  haltestelle: (p) => {
    p.box(36, 30, 88, 8, 2, p.fill(0, 0.5));
    for (const x of [44, 116])
      p.path([
        [x, 38],
        [x, 102],
      ]);
    p.box(56, 74, 48, 7, 2, p.grey);
    p.disc(142, 34, 12, p.fill(3, 0.7));
    p.path([
      [142, 46],
      [142, 102],
    ]);
  },
  farbkasten: (p) => {
    p.box(14, 30, 132, 66, 8, p.grey);
    for (let i = 0; i < 10; i++) p.disc(32 + (i % 5) * 24, 50 + Math.floor(i / 5) * 26, 9, p.fill(i % 6, 0.75));
  },
  pinnwand: (p) => {
    p.box(16, 14, 128, 94, 4, p.fill(3, 0.25));
    for (const [x, y, c] of [
      [40, 34, 0],
      [52, 46, 0],
      [34, 54, 0],
      [104, 36, 1],
      [118, 48, 1],
      [72, 72, 2],
      [86, 78, 2],
    ] as const)
      pin(p, x, y, c);
  },
  waesche: (p) => {
    for (let i = 0; i < 4; i++) p.box(30 + (i % 2) * 6, 80 - i * 18, 100 - i * 6, 18, 8, p.fill(i, 0.4));
  },
  stuecke: (p) => {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.12;
      const [cx, cy] = [80 + 8 * Math.cos(a + 0.7), 60 + 8 * Math.sin(a + 0.7)];
      p.path(
        [
          [cx, cy],
          [cx + 42 * Math.cos(a), cy + 42 * Math.sin(a)],
          [cx + 46 * Math.cos(a + 0.66), cy + 46 * Math.sin(a + 0.66)],
          [cx + 42 * Math.cos(a + 1.32), cy + 42 * Math.sin(a + 1.32)],
        ],
        p.fill(3, 0.45),
        true,
      );
      p.disc(cx + 26 * Math.cos(a + 0.66), cy + 26 * Math.sin(a + 0.66), 6, p.fill(1, 0.7));
    }
  },
};
