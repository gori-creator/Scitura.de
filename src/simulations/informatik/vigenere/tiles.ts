/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „vigenere“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Scheibe, Quadrat,
 * Texte und Diagramme sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  scheibe: 'chiffrierscheibe.webp',
  schloss: 'zahlenschloss.webp',
  lupe: 'lupe.webp',
  notiz: 'notizblock.webp',
  lineal: 'lineal.webp',
  massband: 'massband.webp',
  tapete: 'tapete.webp',
  steine: 'buchstabensteine.webp',
  zettel: 'zettel.webp',
  brief: 'brief-siegel.webp',
  bund: 'schluesselbund.webp',
  buch: 'woerterbuch.webp',
  puzzle: 'puzzle.webp',
  perlen: 'perlenkette.webp',
  uhr: 'stoppuhr.webp',
  stift: 'bleistift.webp',
  schreibmaschine: 'schreibmaschine.webp',
  karte: 'faltkarte.webp',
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
  g.fillStyle = withAlpha(th.text, th.dark ? 0.08 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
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

/** Bis zu vier Kacheln nebeneinander in den freien Platz unten (nur wenn genug Höhe da ist). */
export function drawTiles(v: View, r: Rect, items: readonly [ImageKey, string][], min = 70, max = 190): void {
  if (r.h < min) return;
  const n = Math.min(items.length, r.w < 420 ? 2 : items.length);
  const gap = 12;
  const tw = (r.w - gap * (n - 1)) / n;
  const h = Math.min(r.h, max);
  items.slice(0, n).forEach(([key, cap], i) => drawTile(v, { x: r.x + i * (tw + gap), y: r.y, w: tw, h }, key, h >= 100 ? cap : ''));
}

/* ------------------------------------------------------------------ */
/* Zeichenwerkzeug auf 160 × 120                                       */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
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
    label: (t, x, y, size = 14) => {
      g.fillStyle = th.text;
      g.font = `700 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  scheibe: (p) => {
    p.disc(80, 60, 54, p.fill(0, 0.2));
    p.disc(80, 60, 38, p.fill(3, 0.3));
    p.disc(80, 60, 22, p.grey);
    [...'ABCDEFGHIJKL'].forEach((c, i) => {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      p.label(c, 80 + 46 * Math.cos(a), 60 + 46 * Math.sin(a), 11);
      p.label('DEFGHIJKLABC'[i]!, 80 + 30 * Math.cos(a), 60 + 30 * Math.sin(a), 10);
    });
    p.disc(80, 60, 4, p.fill(1, 0.7));
  },
  schloss: (p) => {
    p.g.save();
    p.g.lineWidth = 8;
    p.g.beginPath();
    p.g.arc(80, 46, 26, Math.PI, 0);
    p.g.stroke();
    p.g.restore();
    p.box(36, 46, 88, 62, 8, p.fill(0, 0.3));
    [...'MOND'].forEach((c, i) => {
      p.box(44 + i * 19, 62, 16, 30, 3, p.grey);
      p.label(c, 52 + i * 19, 78, 13);
    });
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.2));
    p.label('QXM', 68, 53, 18);
    p.g.save();
    p.g.lineWidth = 10;
    p.path([
      [95, 79],
      [130, 108],
    ]);
    p.g.restore();
  },
  notiz: (p) => {
    p.box(36, 12, 90, 98, 6, p.fill(3, 0.18));
    for (let k = 0; k < 6; k++) {
      p.disc(36, 24 + k * 15, 4, p.grey);
      p.path([
        [52, 30 + k * 14],
        [112, 30 + k * 14],
      ]);
    }
  },
  lineal: (p) => {
    p.box(8, 44, 144, 34, 3, p.fill(3, 0.3));
    for (let i = 0; i <= 27; i++)
      p.path([
        [14 + i * 5, 44],
        [14 + i * 5, i % 5 ? 52 : 62],
      ]);
  },
  massband: (p) => {
    p.disc(52, 60, 34, p.fill(1, 0.3));
    p.disc(52, 60, 10, p.grey);
    p.box(52, 82, 100, 14, 2, p.fill(3, 0.4));
    for (let i = 0; i < 14; i++)
      p.path([
        [66 + i * 6, 82],
        [66 + i * 6, i % 2 ? 87 : 91],
      ]);
  },
  tapete: (p) => {
    p.box(14, 12, 132, 96, 3, p.fill(0, 0.14));
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 4; x++) {
        const [cx, cy] = [32 + x * 32, 28 + y * 32];
        for (let i = 0; i < 4; i++) p.disc(cx + 7 * Math.cos((i * Math.PI) / 2), cy + 7 * Math.sin((i * Math.PI) / 2), 5, p.fill(3, 0.4));
        p.disc(cx, cy, 3, p.fill(1, 0.7));
      }
  },
  steine: (p) => {
    const tiles: [string, number, number, number][] = [
      ['V', 34, 36, -0.2],
      ['I', 78, 30, 0.12],
      ['G', 122, 40, 0.25],
      ['E', 44, 84, 0.15],
      ['N', 90, 80, -0.14],
      ['A', 130, 90, 0.05],
    ];
    tiles.forEach(([c, x, y, a], i) => {
      p.g.save();
      p.g.translate(x, y);
      p.g.rotate(a);
      p.box(-18, -18, 36, 36, 5, p.fill(i % 2 ? 0 : 3, 0.3));
      p.label(c, 0, 1, 22);
      p.g.restore();
    });
  },
  zettel: (p) => {
    p.path(
      [
        [26, 30],
        [112, 18],
        [134, 88],
        [48, 104],
      ],
      p.fill(3, 0.14),
      true,
    );
    p.label('MOND', 80, 50, 15);
    p.label('XCZ QHR', 86, 76, 13);
  },
  brief: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.path([
      [18, 28],
      [80, 74],
      [142, 28],
    ]);
    p.disc(80, 72, 15, p.fill(1, 0.75));
  },
  bund: (p) => {
    p.disc(80, 30, 20);
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + (i * (Math.PI - 1)) / 4;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      p.g.save();
      p.g.lineWidth = 5;
      p.path([
        [80 + 22 * dx, 30 + 22 * dy],
        [80 + 66 * dx, 30 + 66 * dy],
      ]);
      p.g.restore();
      p.disc(80 + 28 * dx, 30 + 28 * dy, 7, p.fill(i % 2 ? 3 : 0, 0.5));
    }
  },
  buch: (p) => {
    p.box(30, 20, 100, 84, 4, p.fill(0, 0.3));
    p.box(38, 20, 92, 76, 2, p.grey);
    p.label('A–Z', 86, 58, 24);
  },
  puzzle: (p) => {
    p.box(22, 24, 56, 36, 6, p.fill(0, 0.35));
    p.box(82, 24, 56, 36, 6, p.fill(3, 0.35));
    p.box(22, 64, 56, 36, 6, p.fill(3, 0.35));
    p.box(82, 64, 56, 36, 6, p.fill(0, 0.35));
    p.disc(80, 42, 8, p.fill(0, 0.6));
    p.disc(50, 62, 8, p.fill(3, 0.6));
  },
  perlen: (p) => {
    p.path([
      [10, 60],
      [150, 60],
    ]);
    for (let i = 0; i < 9; i++) p.disc(20 + i * 15, 60, 7, p.fill(i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 3, 0.8));
  },
  uhr: (p) => {
    p.disc(80, 64, 44, p.fill(0, 0.2));
    p.box(72, 8, 16, 12, 3, p.grey);
    p.path([
      [80, 64],
      [80, 30],
    ]);
    p.path([
      [80, 64],
      [106, 74],
    ]);
  },
  stift: (p) => {
    p.path(
      [
        [20, 92],
        [112, 26],
        [126, 44],
        [34, 110],
      ],
      p.fill(3, 0.6),
      true,
    );
    p.path(
      [
        [112, 26],
        [144, 18],
        [126, 44],
      ],
      p.grey,
      true,
    );
  },
  schreibmaschine: (p) => {
    p.box(20, 56, 120, 50, 8, p.fill(0, 0.3));
    p.box(42, 18, 76, 40, 2, p.grey);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) p.disc(36 + i * 13 + row * 3, 68 + row * 13, 4, p.fill(3, 0.6));
  },
  karte: (p) => {
    p.box(18, 16, 40, 92, 2, p.fill(3, 0.18));
    p.box(60, 24, 40, 92, 2, p.fill(3, 0.28));
    p.box(102, 16, 40, 92, 2, p.fill(3, 0.18));
    p.path([
      [26, 92],
      [50, 70],
      [74, 80],
      [96, 48],
      [134, 38],
    ]);
    p.disc(134, 38, 5, p.fill(1, 0.8));
  },
};
