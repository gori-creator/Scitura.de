/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „sql-abfragen“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Tabellen, Paare
 * und Operatorbäume sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  buecherregal: 'buecherregal.webp',
  karteikasten: 'karteikasten.webp',
  sieb: 'sieb.webp',
  lupe: 'lupe.webp',
  reissverschluss: 'reissverschluss.webp',
  muenzen: 'muenzen.webp',
  waesche: 'waeschekoerbe.webp',
  trichter: 'trichter.webp',
  zoo: 'zoo.webp',
  rechenschieber: 'abakus.webp',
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
  buecherregal: (p) => {
    p.box(18, 10, 124, 100, 3, p.grey);
    for (const y of [16, 64]) {
      let x = 24;
      [12, 16, 10, 14, 12, 18, 11].forEach((w, i) => {
        const h = 34 + ((i * 5 + y) % 9);
        p.box(x, y + 42 - h, w, h, 1, p.fill((i + (y > 40 ? 2 : 0)) % 5, 0.45));
        x += w + 2;
      });
    }
  },
  karteikasten: (p) => {
    for (let i = 0; i < 4; i++) {
      p.box(34 + i * 6, 16 + i * 10, 88, 46, 2, p.fill([0, 2, 3, 4][i]!, 0.3));
      p.box(40 + i * 18, 10 + i * 10, 18, 8, 2, p.fill([0, 2, 3, 4][i]!, 0.6));
    }
    p.box(24, 66, 118, 42, 4, p.fill(3, 0.45));
    p.box(68, 80, 30, 12, 2, p.grey);
  },
  sieb: (p) => {
    p.g.beginPath();
    p.g.arc(74, 44, 48, 0, Math.PI);
    p.g.closePath();
    p.g.fillStyle = p.grey;
    p.g.fill();
    p.g.stroke();
    p.path([
      [122, 44],
      [152, 38],
    ]);
    for (const [x, y] of [
      [44, 58],
      [58, 70],
      [74, 78],
      [90, 70],
      [104, 58],
      [66, 56],
      [82, 56],
    ] as const)
      p.disc(x, y, 2.5);
    for (const [x, y, i] of [
      [54, 34, 1],
      [76, 30, 3],
      [98, 34, 1],
    ] as const)
      p.disc(x, y, 10, p.fill(i, 0.6));
    for (const [x, y] of [
      [58, 104],
      [76, 110],
      [92, 102],
    ] as const)
      p.disc(x, y, 4, p.fill(0, 0.6));
  },
  lupe: (p) => {
    p.box(20, 18, 84, 90, 3, p.grey);
    for (let i = 0; i < 5; i++)
      p.path([
        [30, 34 + i * 14],
        [94, 34 + i * 14],
      ]);
    p.path([
      [116, 78],
      [142, 106],
    ]);
    p.disc(96, 56, 28, p.fill(0, 0.3));
  },
  reissverschluss: (p) => {
    for (let i = 0; i < 9; i++) {
      const y = 12 + i * 11;
      const gap = Math.max(0, 5 - i) * 7;
      p.box(62 - gap, y, 18, 6, 1, p.fill(0, 0.5));
      p.box(80 + gap, y + 5, 18, 6, 1, p.fill(2, 0.5));
    }
    p.path(
      [
        [68, 58],
        [92, 58],
        [88, 76],
        [72, 76],
      ],
      p.fill(3, 0.7),
      true,
    );
    p.box(76, 76, 8, 20, 3, p.fill(3, 0.4));
  },
  muenzen: (p) => {
    [5, 3, 7].forEach((n, k) => {
      for (let i = 0; i < n; i++) p.box(16 + k * 46, 98 - i * 11, 36, 10, 5, p.fill([3, 0, 2][k]!, 0.45));
    });
  },
  waesche: (p) => {
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 49;
      p.disc(x + 13, 54, 11, p.fill([0, 1, 2][k]!, 0.4));
      p.disc(x + 29, 52, 12, p.fill([0, 1, 2][k]!, 0.55));
      p.path(
        [
          [x, 58],
          [x + 42, 58],
          [x + 36, 98],
          [x + 6, 98],
        ],
        p.fill([0, 1, 2][k]!, 0.25),
        true,
      );
    }
  },
  trichter: (p) => {
    for (const [x, y, i] of [
      [56, 18, 0],
      [80, 14, 2],
      [104, 18, 3],
    ] as const)
      p.disc(x, y, 8, p.fill(i, 0.6));
    p.path(
      [
        [32, 32],
        [128, 32],
        [90, 72],
        [90, 94],
        [70, 94],
        [70, 72],
      ],
      p.fill(0, 0.3),
      true,
    );
    p.disc(80, 107, 7, p.fill(2, 0.6));
  },
  zoo: (p) => {
    p.disc(64, 60, 28, p.fill(3, 0.35));
    p.disc(100, 48, 19, p.fill(3, 0.45));
    for (const [x, y] of [
      [88, 32],
      [112, 32],
    ] as const)
      p.disc(x, y, 6, p.fill(3, 0.6));
    p.disc(94, 46, 2, p.ink);
    p.disc(108, 46, 2, p.ink);
    p.box(44, 82, 10, 22, 3, p.fill(3, 0.4));
    p.box(74, 82, 10, 22, 3, p.fill(3, 0.4));
    for (let i = 0; i < 7; i++)
      p.path([
        [14 + i * 22, 10],
        [14 + i * 22, 112],
      ]);
    p.path([
      [8, 14],
      [152, 14],
    ]);
  },
  rechenschieber: (p) => {
    p.box(20, 14, 120, 92, 4);
    [3, 5, 2, 4].forEach((n, k) => {
      const y = 28 + k * 21;
      p.path([
        [20, y],
        [140, y],
      ]);
      for (let i = 0; i < 7; i++) p.disc(i < n ? 31 + i * 14 : 129 - (6 - i) * 14, y, 6.5, p.fill([1, 0, 2, 3][k]!, 0.6));
    });
  },
};
