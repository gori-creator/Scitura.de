/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  verdeckt: 'karten-verdeckt.webp',
  apfelkorb: 'apfelkorb.webp',
  gabelstapler: 'gabelstapler.webp',
  klavier: 'klavier.webp',
  enten: 'zwei-enten.webp',
  stifte: 'buntstifte.webp',
  strichliste: 'strichliste.webp',
  kisten: 'umzugskisten.webp',
  lupe: 'lupe.webp',
  waage: 'balkenwaage.webp',
  faecher: 'spielkarten-faecher.webp',
  kloetze: 'holzkloetze.webp',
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
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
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
  g.strokeStyle = withAlpha(th.text, 0.65);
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
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  verdeckt: (p) => {
    for (let i = 0; i < 4; i++) {
      p.box(8 + i * 37, 34, 31, 52, 4, p.fill(i === 1 ? 3 : 0, i === 1 ? 0.12 : 0.45));
      if (i !== 1) p.box(13 + i * 37, 40, 21, 40, 2, p.fill(0, 0.2));
    }
  },
  apfelkorb: (p) => {
    for (const [x, y, r] of [
      [46, 50, 18],
      [82, 42, 22],
      [116, 54, 13],
      [64, 34, 11],
    ] as const) {
      p.disc(x, y, r, p.fill(1, 0.55));
      p.path([
        [x, y - r],
        [x + 3, y - r - 7],
      ]);
    }
    p.path(
      [
        [22, 60],
        [138, 60],
        [122, 110],
        [38, 110],
      ],
      p.fill(3, 0.8),
      true,
    );
    for (const y of [76, 93])
      p.path([
        [28, y],
        [132, y],
      ]);
  },
  gabelstapler: (p) => {
    p.box(26, 56, 52, 34, 5, p.fill(3, 0.7));
    p.box(38, 24, 34, 32, 3, p.fill(0, 0.2));
    p.box(82, 18, 6, 76, 1, p.grey);
    p.box(88, 88, 46, 5, 1, p.grey);
    p.box(94, 52, 36, 36, 2, p.fill(1, 0.35));
    p.disc(38, 96, 11, p.grey);
    p.disc(70, 96, 11, p.grey);
  },
  klavier: (p) => {
    p.box(18, 18, 124, 52, 3, p.fill(4, 0.45));
    p.box(12, 66, 136, 16, 2, p.fill(3, 0.1));
    for (let i = 1; i < 14; i++)
      p.path([
        [12 + i * 9.7, 66],
        [12 + i * 9.7, 82],
      ]);
    p.box(20, 82, 10, 26, 1, p.fill(4, 0.45));
    p.box(130, 82, 10, 26, 1, p.fill(4, 0.45));
  },
  enten: (p) => {
    for (const x of [46, 118]) {
      p.oval(x, 78, 28, 20, p.fill(3, 0.6));
      p.disc(x + 12, 48, 14, p.fill(3, 0.6));
      p.path(
        [
          [x + 25, 45],
          [x + 36, 50],
          [x + 25, 54],
        ],
        p.fill(1, 0.6),
        true,
      );
      p.disc(x + 16, 44, 1.6, p.grey);
    }
    // Eine Ente trägt eine Schleife: gleich groß, aber unterscheidbar
    p.path(
      [
        [40, 62],
        [70, 70],
        [70, 62],
        [40, 70],
      ],
      p.fill(0, 0.8),
      true,
    );
  },
  stifte: (p) => {
    [70, 44, 88, 30, 58].forEach((h, i) => {
      p.box(18 + i * 27, 108 - h, 15, h, 1, p.fill(i, 0.6));
      p.path(
        [
          [18 + i * 27, 108 - h],
          [25.5 + i * 27, 94 - h],
          [33 + i * 27, 108 - h],
        ],
        p.fill(3, 0.25),
        true,
      );
    });
  },
  strichliste: (p) => {
    p.box(30, 8, 100, 104, 3, p.fill(3, 0.12));
    for (const y of [26, 56, 86]) {
      for (let i = 0; i < 4; i++)
        p.path([
          [50 + i * 14, y - 8],
          [50 + i * 14, y + 12],
        ]);
      p.path([
        [42, y + 8],
        [102, y - 4],
      ]);
    }
  },
  kisten: (p) => {
    p.box(14, 58, 60, 50, 2, p.fill(3, 0.6));
    p.box(84, 70, 60, 38, 2, p.fill(3, 0.45));
    p.box(26, 16, 48, 40, 2, p.fill(3, 0.5));
    for (const [x, y, h] of [
      [40, 58, 50],
      [110, 70, 38],
      [46, 16, 40],
    ] as const)
      p.box(x, y, 8, h, 0, p.fill(3, 0.3));
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  waage: (p) => {
    p.box(76, 24, 8, 80, 2, p.grey);
    p.box(54, 102, 52, 8, 2, p.grey);
    p.path([
      [28, 38],
      [132, 24],
    ]);
    p.oval(28, 66, 22, 6, p.fill(3, 0.5));
    p.oval(132, 52, 22, 6, p.fill(3, 0.5));
  },
  faecher: (p) => {
    for (let i = 0; i < 5; i++) p.box(26 + i * 22, 30 + Math.abs(i - 2) * 6, 28, 62, 4, p.fill(i, 0.3));
  },
  kloetze: (p) => {
    [50, 80, 30, 65].forEach((h, i) => p.box(22 + i * 30, 106 - h, 26, h, 2, p.fill(i, 0.45)));
  },
};
