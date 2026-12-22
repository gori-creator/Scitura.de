/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  tomateReif: 'tomate-reif.webp',
  tomateGruen: 'tomate-gruen.webp',
  keks: 'keks.webp',
  keksVerbrannt: 'keks-verbrannt.webp',
  sockenGleich: 'socken-gleich.webp',
  sockenVerschieden: 'socken-verschieden.webp',
  wiese: 'wiese.webp',
  wasser: 'wasser.webp',
  mischpult: 'mischpult.webp',
  tal: 'tal-mit-kugel.webp',
  heft: 'vokabelheft.webp',
  stoppuhr: 'stoppuhr.webp',
  zahnraeder: 'zahnraeder.webp',
  wanderer: 'wanderstiefel.webp',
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
  dark: boolean;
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
    dark: th.dark,
    grey: withAlpha(th.text, 0.12),
    ink: withAlpha(th.text, 0.65),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

/** Ellipse auf der Kachel. */
function oval(p: Pen, x: number, y: number, rx: number, ry: number, f: string, turn = 0): void {
  p.g.beginPath();
  p.g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  p.g.fillStyle = f;
  p.g.fill();
  p.g.stroke();
}
const tomato =
  (color: number) =>
  (p: Pen): void => {
    oval(p, 80, 68, 42, 36, p.fill(color, 0.5));
    p.path(
      [
        [80, 36],
        [62, 32],
        [72, 42],
        [66, 50],
        [80, 44],
        [94, 50],
        [88, 42],
        [98, 32],
      ],
      p.fill(2, 0.6),
      true,
    );
    p.path([
      [80, 36],
      [84, 20],
    ]);
  };
const cookie =
  (color: number, a: number) =>
  (p: Pen): void => {
    oval(p, 80, 62, 46, 44, p.fill(color, a));
    for (const [x, y] of [
      [62, 48],
      [92, 42],
      [78, 66],
      [104, 68],
      [58, 78],
      [86, 88],
    ] as const)
      p.disc(x, y, 5, p.ink);
  };
const sock = (p: Pen, x: number, f: string): void => {
  p.path(
    [
      [x, 16],
      [x + 26, 16],
      [x + 26, 66],
      [x + 50, 84],
      [x + 46, 102],
      [x + 26, 102],
      [x, 80],
    ],
    f,
    true,
  );
  p.path([
    [x, 28],
    [x + 26, 28],
  ]);
};
const cog = (p: Pen, x: number, y: number, r: number, f: string): void => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const q = i % 4 < 2 ? r : r * 0.8;
    pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]);
  }
  p.path(pts, f, true);
  p.disc(x, y, r * 0.3, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  tomateReif: tomato(1),
  tomateGruen: tomato(2),
  keks: cookie(3, 0.4),
  keksVerbrannt: (p) => {
    cookie(3, p.dark ? 0.16 : 0.9)(p);
    p.path([
      [40, 50],
      [58, 58],
      [70, 50],
      [84, 74],
      [100, 66],
      [122, 78],
    ]);
    for (const x of [62, 80, 98])
      p.path([
        [x, 14],
        [x + 5, 8],
        [x, 2],
      ]);
  },
  sockenGleich: (p) => {
    sock(p, 24, p.fill(0, 0.5));
    sock(p, 86, p.fill(0, 0.5));
  },
  sockenVerschieden: (p) => {
    sock(p, 24, p.fill(0, 0.65));
    sock(p, 86, p.fill(3, 0.18));
  },
  wiese: (p) => {
    p.box(14, 70, 132, 36, 6, p.fill(2, 0.4));
    for (let i = 0; i < 12; i++) {
      const x = 22 + i * 10.5;
      p.path([
        [x - 4, 72],
        [x, 48 + (i % 3) * 7],
        [x + 3, 72],
      ]);
    }
  },
  wasser: (p) => {
    p.box(14, 26, 132, 78, 8, p.fill(0, 0.35));
    for (const y of [44, 64, 84]) {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 24; i++) pts.push([22 + i * 4.8, y + 5 * Math.sin(i * 0.8 + y)]);
      p.path(pts);
    }
  },
  mischpult: (p) => {
    p.box(16, 16, 128, 90, 6, p.grey);
    for (let i = 0; i < 5; i++) {
      const x = 32 + i * 24;
      p.path([
        [x, 48],
        [x, 98],
      ]);
      p.box(x - 7, 58 + ((i * 13) % 28), 14, 9, 2, p.fill(i % 2 ? 3 : 0, 0.6));
      p.disc(x, 32, 7, p.fill(i % 2 ? 0 : 3, 0.4));
    }
  },
  tal: (p) => {
    const pts: [number, number][] = [[8, 108]];
    for (let i = 0; i <= 40; i++) {
      const x = i / 40;
      pts.push([8 + 144 * x, 66 + 28 * Math.sin(x * 11 - 0.6) * (1 - 0.35 * x) - 18 * Math.cos(x * 6.3)]);
    }
    pts.push([152, 108]);
    p.path(pts, p.fill(2, 0.35), true);
    p.disc(24, 42, 9, p.fill(3, 0.7));
  },
  heft: (p) => {
    p.box(40, 14, 80, 94, 4, p.fill(2, 0.35));
    p.path([
      [80, 14],
      [80, 108],
    ]);
    for (let y = 28; y < 104; y += 12) {
      p.path([
        [48, y],
        [73, y],
      ]);
      p.path([
        [87, y],
        [112, y],
      ]);
    }
  },
  stoppuhr: (p) => {
    p.box(74, 6, 12, 14, 2, p.grey);
    p.disc(80, 66, 42, p.fill(0, 0.2));
    p.disc(80, 66, 34, p.grey);
    p.path([
      [80, 66],
      [80, 38],
    ]);
    p.path([
      [80, 66],
      [98, 74],
    ]);
  },
  zahnraeder: (p) => {
    cog(p, 58, 66, 34, p.fill(0, 0.4));
    cog(p, 112, 44, 24, p.fill(3, 0.5));
  },
  wanderer: (p) => {
    p.path(
      [
        [52, 14],
        [88, 14],
        [90, 60],
        [130, 74],
        [136, 92],
        [50, 92],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.box(48, 92, 90, 11, 3, p.grey);
    for (const y of [28, 42, 56])
      p.path([
        [72, y],
        [89, y + 3],
      ]);
  },
};
