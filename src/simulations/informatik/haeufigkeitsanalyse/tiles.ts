/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „haeufigkeitsanalyse“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Diagramme, Texte und
 * Zahlen der Ansichten sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  lupe: 'lupe.webp',
  brief: 'brief-siegel.webp',
  steine: 'buchstabensteine.webp',
  zettel: 'zettel.webp',
  bund: 'schluesselbund.webp',
  buch: 'woerterbuch.webp',
  notiz: 'notizblock.webp',
  umschlag: 'briefumschlag.webp',
  zeitung: 'zeitung.webp',
  striche: 'strichliste.webp',
  tastatur: 'tastatur.webp',
  detektiv: 'detektiv-notizbuch.webp',
  setzkasten: 'setzkasten-lettern.webp',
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
  lupe: (p) => {
    p.box(16, 14, 104, 92, 3, p.grey);
    ['QXKPO', 'WQJQQ', 'ZQHVQ'].forEach((w, i) => p.label(w, 62, 34 + i * 24, 16));
    p.disc(92, 60, 28, p.fill(0, 0.22));
    p.label('Q', 92, 61, 30);
    p.g.save();
    p.g.lineWidth = 9;
    p.path([
      [113, 82],
      [142, 110],
    ]);
    p.g.restore();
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
  steine: (p) => {
    const tiles: [string, number, number, number][] = [
      ['E', 34, 36, -0.2],
      ['N', 78, 30, 0.12],
      ['I', 122, 40, 0.25],
      ['S', 44, 84, 0.15],
      ['R', 90, 80, -0.14],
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
    p.path([
      [69, 24],
      [91, 96],
    ]);
    p.label('WUHIIHQ', 80, 44, 13);
    p.label('XP DFKW', 88, 76, 13);
  },
  bund: (p) => {
    p.g.save();
    p.g.lineWidth = 5;
    p.disc(80, 34, 22);
    p.g.restore();
    for (let i = 0; i < 7; i++) {
      const a = 0.35 + (i * (Math.PI - 0.7)) / 6;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      p.g.save();
      p.g.lineWidth = 5;
      p.path([
        [80 + 24 * dx, 34 + 24 * dy],
        [80 + 68 * dx, 34 + 68 * dy],
      ]);
      p.g.restore();
      p.disc(80 + 30 * dx, 34 + 30 * dy, 7, p.fill(i % 2 ? 3 : 0, 0.5));
    }
  },
  buch: (p) => {
    p.path(
      [
        [14, 26],
        [80, 36],
        [146, 26],
        [146, 100],
        [80, 110],
        [14, 100],
      ],
      p.fill(3, 0.12),
      true,
    );
    p.path([
      [80, 36],
      [80, 110],
    ]);
    for (let i = 0; i < 6; i++)
      for (const x of [24, 90])
        p.path([
          [x, 42 + i * 9],
          [x + 46, 44 + i * 9],
        ]);
  },
  notiz: (p) => {
    p.box(30, 16, 100, 92, 4, p.fill(3, 0.14));
    for (let i = 0; i < 9; i++) p.disc(40 + i * 10, 16, 3, p.grey);
    for (let i = 0; i < 4; i++)
      p.path([
        [38, 40 + i * 18],
        [122, 40 + i * 18],
      ]);
  },
  umschlag: (p) => {
    p.box(16, 24, 128, 76, 4, p.grey);
    p.box(112, 34, 22, 26, 2, p.fill(0, 0.6));
    for (const y of [44, 52, 74, 82, 90])
      p.path([
        [y < 60 ? 28 : 74, y],
        [y < 60 ? 70 : 128, y],
      ]);
  },
  zeitung: (p) => {
    p.box(20, 14, 120, 92, 3, p.grey);
    p.box(28, 22, 104, 14, 2, p.fill(0, 0.4));
    p.box(28, 44, 46, 32, 2, p.fill(3, 0.35));
    for (let i = 0; i < 8; i++)
      p.path([
        [82, 46 + i * 7],
        [132, 46 + i * 7],
      ]);
    for (let i = 0; i < 3; i++)
      p.path([
        [28, 84 + i * 7],
        [74, 84 + i * 7],
      ]);
  },
  striche: (p) => {
    p.box(18, 14, 124, 92, 4, p.grey);
    // ohne Buchstaben, damit die Liste bei Zählaufgaben nichts vorgibt
    [9, 6, 3].forEach((count, row) => {
      const y = 34 + row * 28;
      for (let i = 0; i < count; i++) {
        const x = 34 + i * 9 + Math.floor(i / 5) * 9;
        if (i % 5 === 4)
          p.path([
            [x - 38, y + 9],
            [x - 3, y - 9],
          ]);
        else
          p.path([
            [x, y - 9],
            [x, y + 9],
          ]);
      }
    });
  },
  tastatur: (p) => {
    p.box(8, 28, 144, 68, 6, p.grey);
    ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM'].forEach((row, r) =>
      [...row].forEach((c, i) => {
        const x = 14 + r * 6 + i * 13.6;
        p.box(x, 36 + r * 19, 11.5, 15, 2, p.fill(c === 'E' ? 1 : 0, c === 'E' ? 0.7 : 0.18));
        p.label(c, x + 5.75, 44 + r * 19, 9);
      }),
    );
  },
  detektiv: (p) => {
    p.box(34, 10, 84, 100, 6, p.fill(3, 0.45));
    p.box(44, 24, 64, 22, 3, p.grey);
    p.label('?', 76, 36, 18);
    p.path([
      [46, 10],
      [46, 110],
    ]);
    p.disc(104, 80, 18, p.fill(0, 0.25));
    p.g.save();
    p.g.lineWidth = 7;
    p.path([
      [117, 93],
      [136, 112],
    ]);
    p.g.restore();
  },
  setzkasten: (p) => {
    p.box(14, 14, 132, 92, 4, p.fill(3, 0.4));
    [...'EEENNNIIISSSRRRAAA'].forEach((c, i) => {
      const x = 20 + (i % 6) * 20;
      const y = 20 + Math.floor(i / 6) * 28;
      p.box(x, y, 18, 24, 2, p.grey);
      p.label(c, x + 9, y + 13, 14);
    });
  },
};
