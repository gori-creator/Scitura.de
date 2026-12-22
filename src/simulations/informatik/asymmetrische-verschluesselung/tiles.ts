/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „asymmetrische-verschluesselung“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Personen, Schlüssel,
 * Kisten und Rechnungen der Ansichten sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  kabel: 'netzwerkkabel.webp',
  treffen: 'treffen-schluessel.webp',
  schloesser: 'offene-schloesser.webp',
  paket: 'kiste-mit-schloss.webp',
  briefkasten: 'briefkasten.webp',
  bund: 'schluesselbund-gross.webp',
  siegel: 'siegelstempel.webp',
  klingel: 'klingelschild.webp',
  ausweis: 'ausweiskarte.webp',
  uhr: 'wanduhr.webp',
  chip: 'chipkarte.webp',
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
  kabel: (p) => {
    p.g.save();
    p.g.lineWidth = 9;
    p.g.strokeStyle = p.fill(0, 0.6);
    p.g.beginPath();
    p.g.moveTo(4, 88);
    p.g.bezierCurveTo(50, 118, 40, 30, 84, 58);
    p.g.stroke();
    p.g.restore();
    p.box(80, 42, 34, 32, 4, p.fill(0, 0.3));
    p.box(114, 46, 30, 24, 2, p.grey);
    for (let i = 0; i < 6; i++) {
      p.path([
        [120, 49.5 + i * 3.6],
        [142, 49.5 + i * 3.6],
      ]);
    }
    p.path([
      [90, 42],
      [104, 34],
      [122, 42],
    ]);
  },
  treffen: (p) => {
    // Tisch von oben mit zwei Tassen, dazwischen ein Schlüssel
    p.box(8, 14, 144, 92, 10, p.fill(3, 0.2));
    for (const x of [40, 120]) {
      p.disc(x, 60, 21, p.grey);
      p.disc(x, 60, 13, p.fill(3, 0.6));
      p.path([
        [x + 13, 68],
        [x + 20, 75],
      ]);
    }
    p.disc(70, 60, 7, p.fill(2, 0.5));
    p.path([
      [77, 60],
      [94, 60],
      [94, 67],
    ]);
    p.path([
      [87, 60],
      [87, 65],
    ]);
  },
  schloesser: (p) => {
    [
      [40, 66, -0.15],
      [82, 54, 0.1],
      [122, 70, 0.2],
    ].forEach(([x, y, a]) => {
      p.g.save();
      p.g.translate(x!, y!);
      p.g.rotate(a!);
      p.g.save();
      p.g.lineWidth = 5;
      p.g.beginPath();
      p.g.moveTo(-11, 0);
      p.g.lineTo(-11, -14);
      p.g.arc(0, -16, 11, Math.PI, -0.2);
      p.g.stroke();
      p.g.restore();
      p.box(-18, 0, 36, 30, 4, p.fill(3, 0.45));
      p.disc(0, 12, 3.5, p.grey);
      p.path([
        [0, 15],
        [0, 22],
      ]);
      p.g.restore();
    });
  },
  paket: (p) => {
    p.box(24, 38, 112, 66, 5, p.fill(3, 0.22));
    p.path([
      [24, 58],
      [136, 58],
    ]);
    p.path([
      [40, 38],
      [40, 104],
    ]);
    p.path([
      [120, 38],
      [120, 104],
    ]);
    p.g.save();
    p.g.lineWidth = 4;
    p.g.beginPath();
    p.g.arc(80, 54, 9, Math.PI, 0);
    p.g.stroke();
    p.g.restore();
    p.box(66, 54, 28, 24, 3, p.fill(3, 0.6));
    p.disc(80, 64, 3, p.grey);
  },
  briefkasten: (p) => {
    p.box(42, 12, 76, 96, 6, p.fill(0, 0.28));
    p.box(54, 26, 52, 9, 2, p.grey);
    p.path([
      [62, 30],
      [66, 6],
      [104, 8],
      [100, 30],
    ]);
    p.disc(80, 72, 7, p.grey);
    p.path([
      [80, 70],
      [80, 76],
    ]);
    p.path([
      [50, 50],
      [110, 50],
    ]);
  },
  bund: (p) => {
    p.g.save();
    p.g.lineWidth = 5;
    p.disc(80, 32, 21);
    p.g.restore();
    for (let i = 0; i < 9; i++) {
      const a = 0.1 + (i * (Math.PI - 0.2)) / 8;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [80 + 23 * dx, 32 + 23 * dy];
      p.g.save();
      p.g.lineWidth = 4;
      p.g.strokeStyle = p.fill(2, 0.7);
      p.path([
        [x, y],
        [x + 42 * dx, y + 42 * dy],
      ]);
      p.path([
        [x + 36 * dx, y + 36 * dy],
        [x + 36 * dx - 7 * dy, y + 36 * dy + 7 * dx],
      ]);
      p.g.restore();
      p.disc(x + 5 * dx, y + 5 * dy, 6, p.fill(2, 0.4));
    }
  },
  siegel: (p) => {
    // Siegelwachs mit Stempel daneben
    p.box(10, 62, 92, 44, 3, p.grey);
    p.disc(56, 78, 18, p.fill(1, 0.7));
    p.disc(56, 78, 11);
    p.path([
      [50, 78],
      [55, 83],
      [63, 73],
    ]);
    p.box(112, 20, 18, 46, 7, p.fill(3, 0.5));
    p.box(104, 66, 34, 14, 3, p.fill(3, 0.3));
    p.disc(121, 16, 10, p.fill(3, 0.5));
  },
  klingel: (p) => {
    p.box(38, 8, 84, 104, 6, p.grey);
    for (let i = 0; i < 4; i++) {
      p.box(46, 16 + i * 23, 50, 16, 2, i === 1 ? p.fill(1, 0.3) : p.fill(0, 0.12));
      p.disc(108, 24 + i * 23, 6, p.fill(3, 0.4));
    }
    p.label('Bob', 71, 25, 11);
    p.label('Bob?', 71, 48, 11);
  },
  ausweis: (p) => {
    p.box(12, 22, 136, 80, 8, p.fill(4, 0.18));
    p.box(22, 38, 38, 48, 3, p.grey);
    p.disc(41, 54, 9, p.fill(3, 0.4));
    p.g.beginPath();
    p.g.arc(41, 84, 15, Math.PI, 0);
    p.g.stroke();
    for (const [y, w] of [
      [44, 66],
      [56, 50],
      [68, 58],
    ] as const) {
      p.path([
        [70, y],
        [70 + w, y],
      ]);
    }
    p.disc(126, 84, 10, p.fill(4, 0.6));
    p.path([
      [121, 84],
      [125, 88],
      [131, 80],
    ]);
  },
  uhr: (p) => {
    p.disc(80, 60, 52, p.fill(0, 0.14));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.path([
        [80 + 45 * Math.cos(a), 60 + 45 * Math.sin(a)],
        [80 + 51 * Math.cos(a), 60 + 51 * Math.sin(a)],
      ]);
    }
    p.g.save();
    p.g.lineWidth = 5;
    p.path([
      [80, 60],
      [106, 60],
    ]);
    p.g.lineWidth = 3;
    p.path([
      [80, 60],
      [80, 22],
    ]);
    p.g.restore();
    p.disc(80, 60, 4, p.fill(1, 0.8));
  },
  chip: (p) => {
    p.box(12, 22, 136, 80, 8, p.fill(0, 0.22));
    p.box(28, 44, 36, 30, 5, p.fill(3, 0.55));
    p.path([
      [28, 54],
      [40, 54],
      [40, 64],
      [28, 64],
    ]);
    p.path([
      [64, 54],
      [52, 54],
      [52, 64],
      [64, 64],
    ]);
    p.path([
      [46, 44],
      [46, 74],
    ]);
    for (const [x, w] of [
      [28, 24],
      [60, 24],
      [92, 24],
    ] as const) {
      p.path([
        [x, 88],
        [x + w, 88],
      ]);
    }
  },
};
