/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „routing“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Netz, Pakete und Tabellen
 * sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  paket: 'paket.webp',
  puzzle: 'puzzle.webp',
  wegweiser: 'wegweiser.webp',
  sperre: 'strassensperre.webp',
  seekabel: 'kabelschnitt.webp',
  sortierfach: 'sortierfaecher.webp',
  dosentelefon: 'dosentelefon.webp',
  kreisel: 'kreisverkehr.webp',
  navi: 'navi.webp',
  hausnummern: 'hausnummern.webp',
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
  ink: string;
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
    ink: withAlpha(th.text, 0.65),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  paket: (p) => {
    p.box(28, 34, 104, 68, 3, p.fill(3, 0.35));
    p.path(
      [
        [28, 34],
        [44, 18],
        [116, 18],
        [132, 34],
      ],
      p.fill(3, 0.2),
    );
    p.box(70, 34, 20, 68, 0, p.fill(3, 0.45));
    p.box(98, 74, 26, 18, 2, p.grey);
  },
  puzzle: (p) => {
    for (const [x, y, i] of [
      [30, 18, 0],
      [82, 18, 2],
      [30, 64, 3],
      [94, 72, 4],
    ] as const) {
      p.box(x, y, 46, 40, 4, p.fill(i, 0.35));
      p.disc(x + (i === 0 || i === 3 ? 48 : 23), y + (i === 0 || i === 3 ? 20 : 42), 6, p.fill(i, 0.6));
    }
  },
  wegweiser: (p) => {
    p.box(76, 14, 8, 100, 2, p.grey);
    p.path(
      [
        [84, 20],
        [132, 20],
        [146, 32],
        [132, 44],
        [84, 44],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.path(
      [
        [76, 50],
        [28, 50],
        [14, 62],
        [28, 74],
        [76, 74],
      ],
      p.fill(0, 0.4),
      true,
    );
  },
  sperre: (p) => {
    p.box(16, 34, 128, 24, 3, p.grey);
    for (let i = 0; i < 4; i++)
      p.path(
        [
          [24 + i * 32, 58],
          [38 + i * 32, 34],
          [52 + i * 32, 34],
          [38 + i * 32, 58],
        ],
        p.fill(1, 0.6),
        true,
      );
    p.path([
      [36, 58],
      [26, 106],
    ]);
    p.path([
      [36, 58],
      [48, 106],
    ]);
    p.path([
      [124, 58],
      [112, 106],
    ]);
    p.path([
      [124, 58],
      [134, 106],
    ]);
    p.disc(36, 24, 8, p.fill(3, 0.7));
    p.disc(124, 24, 8, p.fill(3, 0.7));
  },
  seekabel: (p) => {
    p.box(6, 42, 78, 36, 4, p.grey);
    p.box(84, 47, 24, 26, 2, p.fill(3, 0.5));
    p.box(108, 52, 16, 16, 2, p.fill(0, 0.3));
    for (const y of [54, 60, 66])
      p.path([
        [124, y],
        [152, y + (y - 60) * 1.6],
      ]);
  },
  sortierfach: (p) => {
    p.box(20, 14, 120, 92, 3, p.grey);
    for (let i = 0; i < 9; i++) {
      const x = 26 + (i % 3) * 38;
      const y = 20 + Math.floor(i / 3) * 28;
      p.box(x, y, 32, 24, 1);
      if (i % 4 !== 3) p.box(x + 4, y + 12, 24, 10, 1, p.fill([0, 2, 3][i % 3]!, 0.45));
    }
  },
  dosentelefon: (p) => {
    p.box(12, 34, 34, 44, 4, p.fill(0, 0.35));
    p.box(114, 44, 34, 44, 4, p.fill(2, 0.35));
    p.path([
      [46, 56],
      [80, 62],
      [114, 66],
    ]);
    for (const y of [44, 68])
      p.path([
        [12, y],
        [46, y],
      ]);
    for (const y of [54, 78])
      p.path([
        [114, y],
        [148, y],
      ]);
  },
  kreisel: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.6));
    p.g.save();
    p.g.strokeStyle = p.ink;
    p.g.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      p.g.beginPath();
      p.g.arc(80, 60, 26, a, a + 1.4);
      p.g.stroke();
      const e = a + 1.4;
      const x = 80 + 26 * Math.cos(e);
      const y = 60 + 26 * Math.sin(e);
      p.path([
        [x - 9 * Math.cos(e + 0.95), y - 9 * Math.sin(e + 0.95)],
        [x + 5 * Math.cos(e + 1.57), y + 5 * Math.sin(e + 1.57)],
        [x + 9 * Math.cos(e - 0.6), y + 9 * Math.sin(e - 0.6)],
      ]);
    }
    p.g.restore();
  },
  navi: (p) => {
    p.box(22, 16, 116, 80, 8, p.grey);
    p.box(30, 24, 100, 64, 3, p.fill(2, 0.2));
    p.path([
      [40, 82],
      [62, 58],
      [96, 62],
      [116, 34],
    ]);
    p.disc(116, 36, 6, p.fill(1, 0.8));
    p.path(
      [
        [34, 86],
        [40, 70],
        [48, 84],
      ],
      p.fill(0, 0.8),
      true,
    );
    p.path([
      [64, 96],
      [54, 110],
      [106, 110],
      [96, 96],
    ]);
  },
  hausnummern: (p) => {
    for (let i = 0; i < 3; i++) {
      const x = 12 + i * 48;
      p.path(
        [
          [x - 4, 46],
          [x + 20, 22],
          [x + 44, 46],
        ],
        p.fill(1, 0.35),
        true,
      );
      p.box(x, 46, 40, 56, 1, p.fill([3, 0, 2][i]!, 0.25));
      p.box(x + 22, 74, 12, 28, 1, p.grey);
      p.box(x + 5, 56, 12, 12, 1, p.grey);
      p.label(String(4 + i * 2), x + 28, 62, 13);
    }
  },
};
