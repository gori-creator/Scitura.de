/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „von-neumann-rechner“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Bauplan, Register,
 * Speicher und Zeitleiste sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  taktstock: 'taktstock.webp',
  taschenrechner: 'taschenrechner.webp',
  schliessfach: 'schliessfaecher.webp',
  tastatur: 'tastatur-bildschirm.webp',
  foerderband: 'foerderband.webp',
  notizzettel: 'notizzettel.webp',
  lesezeichen: 'lesezeichen.webp',
  rezept: 'rezeptkarte.webp',
  flasche: 'flaschenhals.webp',
  zweispurig: 'zwei-foerderbaender.webp',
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
  taktstock: (p) => {
    p.path(
      [
        [30, 62],
        [130, 50],
        [138, 84],
        [38, 98],
      ],
      p.fill(3, 0.4),
      true,
    );
    for (let i = 0; i < 4; i++)
      p.path([
        [42, 70 + i * 7],
        [126, 60 + i * 7],
      ]);
    p.box(78, 92, 12, 24, 2, p.grey);
    p.path([
      [54, 44],
      [138, 12],
    ]);
    p.disc(50, 46, 7, p.fill(1, 0.6));
  },
  taschenrechner: (p) => {
    p.box(46, 8, 68, 106, 8, p.fill(0, 0.3));
    p.box(54, 16, 52, 20, 3, p.fill(2, 0.4));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.box(54 + c * 13.6, 44 + r * 16, 10, 11, 2, c === 3 ? p.fill(3, 0.6) : p.grey);
  },
  schliessfach: (p) => {
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        p.box(18 + c * 31, 12 + r * 32, 29, 30, 2, r === 1 && c === 2 ? p.fill(3, 0.55) : p.fill(0, 0.22));
        p.disc(41 + c * 31, 28 + r * 32, 2.5, p.ink);
      }
  },
  tastatur: (p) => {
    p.box(46, 8, 74, 50, 4, p.fill(0, 0.3));
    p.box(76, 58, 14, 10, 1, p.grey);
    p.box(20, 72, 122, 38, 5, p.grey);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) p.box(26 + c * 12.4, 77 + r * 10, 9, 7, 1, p.fill(r === 1 && c === 4 ? 3 : 0, 0.4));
  },
  foerderband: (p) => {
    p.box(10, 66, 140, 22, 11, p.grey);
    for (let i = 0; i < 6; i++) p.disc(22 + i * 23, 77, 6, p.fill(0, 0.3));
    p.box(30, 40, 26, 26, 2, p.fill(3, 0.5));
    p.box(78, 46, 20, 20, 2, p.fill(2, 0.5));
    p.path([
      [112, 50],
      [138, 50],
    ]);
    p.path([
      [130, 42],
      [139, 50],
      [130, 58],
    ]);
  },
  notizzettel: (p) => {
    p.path(
      [
        [40, 20],
        [122, 14],
        [126, 88],
        [104, 104],
        [46, 106],
      ],
      p.fill(3, 0.35),
      true,
    );
    p.path([
      [126, 88],
      [106, 88],
      [104, 104],
    ]);
    p.path([
      [56, 42],
      [104, 38],
    ]);
    p.path([
      [56, 60],
      [94, 57],
    ]);
  },
  lesezeichen: (p) => {
    p.path(
      [
        [80, 26],
        [18, 18],
        [18, 96],
        [80, 106],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [80, 26],
        [142, 18],
        [142, 96],
        [80, 106],
      ],
      p.grey,
      true,
    );
    for (let i = 0; i < 4; i++) {
      p.path([
        [28, 36 + i * 14],
        [70, 42 + i * 14],
      ]);
    }
    p.path(
      [
        [98, 16],
        [114, 14],
        [114, 72],
        [106, 62],
        [98, 74],
      ],
      p.fill(1, 0.6),
      true,
    );
  },
  rezept: (p) => {
    p.box(30, 10, 100, 100, 5, p.fill(3, 0.2));
    for (let i = 0; i < 4; i++) {
      p.disc(46, 32 + i * 20, 5, p.fill(2, 0.6));
      p.path([
        [60, 32 + i * 20],
        [116 - (i % 2) * 18, 32 + i * 20],
      ]);
    }
  },
  flasche: (p) => {
    p.path(
      [
        [14, 34],
        [82, 34],
        [104, 52],
        [146, 52],
        [146, 68],
        [104, 68],
        [82, 86],
        [14, 86],
      ],
      p.fill(2, 0.25),
      true,
    );
    for (const [x, y] of [
      [28, 48],
      [30, 70],
      [48, 58],
      [66, 46],
      [66, 74],
      [84, 60],
      [106, 60],
      [128, 60],
    ] as const)
      p.disc(x, y, 6, p.fill(0, 0.6));
  },
  zweispurig: (p) => {
    for (const y of [28, 80]) {
      p.box(10, y + 8, 140, 16, 8, p.grey);
      for (let i = 0; i < 7; i++) p.disc(20 + i * 20, y + 16, 4, p.fill(0, 0.3));
      for (let i = 0; i < 3; i++) p.box(26 + i * 42, y - 12, 20, 20, 2, p.fill(y === 28 ? 3 : 2, 0.5));
    }
  },
};
