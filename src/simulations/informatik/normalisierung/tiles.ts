/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  roboter: 'roboter.webp',
  kassenbon: 'kassenbon.webp',
  filzstifte: 'filzstifte.webp',
  puzzle: 'puzzle.webp',
  lupe: 'lupe.webp',
  schubladen: 'schubladen.webp',
  karteikasten: 'karteikasten.webp',
  radiergummi: 'radiergummi.webp',
  schere: 'schere.webp',
  notizblock: 'notizblock.webp',
  staffelstaebe: 'staffelstaebe.webp',
  schachbrett: 'schachbrett.webp',
  umzugskartons: 'umzugskartons.webp',
  aktenvernichter: 'aktenvernichter.webp',
  kopien: 'kopien.webp',
  papierstuecke: 'papierstuecke.webp',
  schulhefte: 'schulhefte.webp',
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
      g.arc(x, y, Math.max(0, rad), 0, Math.PI * 2);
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

/** Kachel zu jedem Beispiel. */
export const EXAMPLE_TILE: Record<string, ImageKey> = { kurse: 'roboter', laden: 'schulhefte', sport: 'staffelstaebe' };
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  roboter: (p) => {
    p.box(48, 44, 64, 48, 8, p.fill(0));
    p.box(58, 16, 44, 26, 6, p.fill(2));
    p.disc(70, 29, 4);
    p.disc(90, 29, 4);
    p.disc(58, 98, 11, p.grey);
    p.disc(102, 98, 11, p.grey);
  },
  kassenbon: (p) => {
    p.box(50, 8, 60, 104, 2, p.grey);
    row(6, (i) => {
      const y = 24 + i * 14;
      p.path([
        [58, y],
        [80, y],
      ]);
      p.path([
        [92, y],
        [102, y],
      ]);
    });
  },
  filzstifte: (p) => {
    row(5, (i) => {
      const x = 24 + i * 24;
      p.box(x, 42, 16, 64, 3, p.fill(i));
      p.box(x, 16, 16, 26, 4, p.fill(i, 0.7));
    });
  },
  puzzle: (p) => {
    p.box(24, 16, 52, 44, 3, p.fill(0, 0.45));
    p.box(84, 60, 52, 44, 3, p.fill(2, 0.45));
    p.box(24, 60, 52, 44, 3, p.fill(3, 0.45));
    p.disc(50, 60, 9, p.fill(0, 0.6));
    p.disc(76, 82, 9, p.fill(3, 0.6));
    p.box(94, 12, 52, 40, 3, p.fill(1, 0.45));
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  schubladen: (p) => {
    p.box(34, 12, 92, 98, 3, p.fill(3));
    row(3, (i) => {
      p.box(42, 20 + i * 29, 76, 24, 2, p.grey);
      p.disc(80, 32 + i * 29, 3);
    });
  },
  karteikasten: (p) => {
    p.path(
      [
        [30, 52],
        [130, 52],
        [130, 106],
        [30, 106],
      ],
      p.fill(3),
      true,
    );
    row(4, (i) => p.box(36 + i * 5, 22 + i * 7, 74, 34, 2, p.grey));
    p.box(66, 72, 28, 14, 2, p.grey);
  },
  radiergummi: (p) => {
    p.path(
      [
        [30, 70],
        [96, 34],
        [130, 58],
        [64, 98],
      ],
      p.fill(1),
      true,
    );
    p.path([
      [74, 46],
      [108, 72],
    ]);
  },
  schere: (p) => {
    p.path([
      [58, 74],
      [112, 12],
    ]);
    p.path([
      [102, 74],
      [48, 12],
    ]);
    p.oval(50, 90, 14, 18, p.fill(1, 0.3));
    p.oval(110, 90, 14, 18, p.fill(1, 0.3));
  },
  notizblock: (p) => {
    p.box(42, 18, 76, 92, 3, p.grey);
    row(7, (i) => p.disc(50 + i * 10, 18, 3));
    row(4, (i) =>
      p.path([
        [52, 42 + i * 15],
        [108, 42 + i * 15],
      ]),
    );
  },
  staffelstaebe: (p) => {
    row(4, (i) => {
      const x = 26 + i * 28;
      p.path(
        [
          [x, 100],
          [x + 22, 18],
          [x + 34, 21],
          [x + 12, 103],
        ],
        p.fill(i),
        true,
      );
    });
  },
  schachbrett: (p) => {
    p.box(36, 16, 88, 88, 2, p.fill(3, 0.2));
    row(4, (i) => row(4, (k) => (i + k) % 2 && p.box(36 + i * 22, 16 + k * 22, 22, 22, 0, p.fill(3, 0.6))));
    p.disc(69, 49, 8, p.fill(0, 0.8));
    p.disc(113, 71, 8, p.grey);
  },
  umzugskartons: (p) => {
    p.box(18, 60, 58, 48, 2, p.fill(3));
    p.box(84, 60, 58, 48, 2, p.fill(3));
    p.box(50, 12, 58, 46, 2, p.fill(3, 0.6));
    row(3, (i) => p.box([42, 108, 74][i]!, [60, 60, 12][i]!, 10, 16, 0, p.grey));
  },
  aktenvernichter: (p) => {
    p.box(34, 44, 92, 24, 4, p.fill(0));
    p.box(56, 10, 48, 34, 1, p.grey);
    row(9, (i) =>
      p.path([
        [44 + i * 9, 70],
        [42 + i * 9 + (i % 3) * 2, 108],
      ]),
    );
  },
  kopien: (p) => {
    row(4, (i) => p.box(24 + i * 16, 10 + i * 8, 62, 74, 2, p.fill(0, 0.18)));
    row(3, (i) =>
      p.path([
        [82, 52 + i * 14],
        [122, 52 + i * 14],
      ]),
    );
  },
  papierstuecke: (p) => {
    const bits = [
      [20, 14],
      [92, 22],
      [28, 68],
      [96, 72],
    ] as const;
    bits.forEach(([x, y], i) =>
      p.path(
        [
          [x, y + 4],
          [x + 22, y],
          [x + 46, y + 6],
          [x + 40, y + 20],
          [x + 48, y + 36],
          [x + 18, y + 32],
          [x + 2, y + 38],
        ],
        p.fill(i),
        true,
      ),
    );
  },
  schulhefte: (p) => {
    row(4, (i) => p.box(28 + (i % 2) * 6, 84 - i * 20, 98, 18, 2, p.fill(i)));
    row(4, (i) =>
      p.path([
        [36 + (i % 2) * 6, 98 - i * 20],
        [118 + (i % 2) * 6, 98 - i * 20],
      ]),
    );
  },
};
