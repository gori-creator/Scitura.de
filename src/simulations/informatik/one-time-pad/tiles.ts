/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „one-time-pad“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Bits, Pixel, Lampe und
 * Texte sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  schalter: 'lichtschalter.webp',
  wuerfel: 'spielwuerfel.webp',
  muenze: 'muenze-kopf.webp',
  block: 'notizblock.webp',
  umschlag: 'briefumschlag.webp',
  brief: 'brief-siegel.webp',
  bund: 'schluesselbund.webp',
  koffer: 'kurierkoffer.webp',
  folien: 'folien.webp',
  abreissblock: 'abreissblock.webp',
  becher: 'wuerfelbecher.webp',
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
  schalter: (p) => {
    p.box(34, 10, 92, 100, 8, p.grey);
    p.box(58, 28, 44, 64, 5, p.fill(0, 0.25));
    p.path([
      [58, 60],
      [102, 60],
    ]);
    p.disc(46, 22, 3);
    p.disc(46, 98, 3);
  },
  wuerfel: (p) => {
    p.box(22, 36, 62, 62, 10, p.grey);
    [
      [38, 52],
      [68, 52],
      [53, 67],
      [38, 82],
      [68, 82],
    ].forEach(([x, y]) => p.disc(x!, y!, 5, p.fill(0, 0.9)));
    p.box(94, 20, 46, 46, 8, p.fill(3, 0.2));
    [
      [106, 32],
      [117, 43],
      [128, 54],
    ].forEach(([x, y]) => p.disc(x!, y!, 4, p.fill(0, 0.9)));
  },
  muenze: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.45));
    p.disc(80, 60, 36);
    p.label('1', 80, 62, 34);
  },
  block: (p) => {
    p.box(30, 18, 96, 90, 4, p.fill(3, 0.14));
    for (let i = 0; i < 8; i++) p.disc(40 + i * 11, 18, 3, p.grey);
    for (let i = 1; i < 5; i++)
      p.path([
        [38, 22 + i * 16],
        [118, 22 + i * 16],
      ]);
    p.path([
      [138, 28],
      [138, 100],
    ]);
  },
  umschlag: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.box(118, 34, 16, 20, 2, p.fill(0, 0.8));
    p.path([
      [30, 40],
      [62, 40],
    ]);
    p.path([
      [78, 72],
      [124, 72],
    ]);
    p.path([
      [78, 82],
      [124, 82],
    ]);
  },
  brief: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.path([
      [18, 28],
      [80, 74],
      [142, 28],
    ]);
    p.disc(80, 72, 15, p.fill(1, 0.75));
    p.disc(80, 72, 9);
  },
  bund: (p) => {
    p.disc(80, 34, 22);
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.53;
      const [x, y] = [80 + 24 * Math.cos(a), 34 + 24 * Math.sin(a)];
      p.path([
        [x, y],
        [x + 44 * Math.cos(a), y + 44 * Math.sin(a)],
      ]);
      p.disc(x + 6 * Math.cos(a), y + 6 * Math.sin(a), 7, p.fill(3, 0.45));
    }
  },
  koffer: (p) => {
    p.box(62, 16, 36, 22, 8);
    p.box(20, 34, 120, 72, 8, p.fill(0, 0.3));
    p.path([
      [20, 66],
      [140, 66],
    ]);
    p.box(44, 58, 18, 16, 2, p.fill(3, 0.8));
    p.box(98, 58, 18, 16, 2, p.fill(3, 0.8));
  },
  folien: (p) => {
    p.box(22, 14, 86, 72, 3, p.fill(0, 0.18));
    p.box(52, 34, 86, 72, 3, p.fill(3, 0.22));
    [
      [36, 26],
      [66, 50],
      [96, 62],
      [116, 86],
      [50, 58],
      [84, 40],
    ].forEach(([x, y]) => p.box(x!, y!, 10, 10, 1, p.fill(0, 0.75)));
  },
  abreissblock: (p) => {
    p.box(36, 30, 90, 80, 3, p.fill(3, 0.16));
    p.box(30, 22, 90, 80, 3, p.fill(3, 0.3));
    p.path(
      [
        [56, 8],
        [132, 20],
        [124, 70],
        [50, 56],
      ],
      p.fill(3, 0.12),
      true,
    );
    ['10110', '00101', '11001'].forEach((s, i) => p.label(s, 91, 28 + i * 13, 11));
  },
  becher: (p) => {
    p.path(
      [
        [46, 18],
        [106, 34],
        [86, 96],
        [34, 80],
      ],
      p.fill(1, 0.35),
      true,
    );
    p.g.save();
    p.g.beginPath();
    p.g.ellipse(76, 26, 31, 9, 0.26, 0, Math.PI * 2);
    p.g.fillStyle = p.grey;
    p.g.fill();
    p.g.stroke();
    p.g.restore();
    p.box(96, 76, 28, 28, 5, p.grey);
    p.disc(110, 90, 4, p.fill(0, 0.9));
    p.box(126, 58, 24, 24, 5, p.grey);
    p.disc(133, 65, 3, p.fill(0, 0.9));
    p.disc(143, 75, 3, p.fill(0, 0.9));
  },
};
