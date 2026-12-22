/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  otter: 'otter.webp',
  klassenzimmer: 'klassenzimmer.webp',
  fussball: 'fussball.webp',
  wohnhaus: 'wohnhaus.webp',
  aktenordner: 'aktenordner.webp',
  formen: 'formen.webp',
  faden: 'faden.webp',
  buecherregal: 'buecherregal.webp',
  karteikasten: 'karteikasten.webp',
  ausweis: 'ausweis.webp',
  schluesselbund: 'schluesselbund.webp',
  puzzle: 'puzzle.webp',
  lupe: 'lupe.webp',
  klemmbrett: 'klemmbrett.webp',
  schubladen: 'schubladen.webp',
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

/** Kachel zu jedem Modell. */
export const MODEL_TILE: Record<string, ImageKey> = { schule: 'klassenzimmer', bibliothek: 'buecherregal', verein: 'fussball', zoo: 'otter' };
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  otter: (p) => {
    p.oval(80, 92, 70, 18, p.fill(0));
    p.oval(78, 72, 40, 17, p.fill(3));
    p.disc(112, 52, 17, p.fill(3));
    p.disc(103, 38, 4, p.fill(3));
    p.disc(121, 38, 4, p.fill(3));
    p.disc(107, 50, 2);
    p.disc(117, 50, 2);
    p.oval(112, 58, 5, 3, p.grey);
    p.path([
      [40, 74],
      [22, 84],
      [12, 80],
    ]);
  },
  klassenzimmer: (p) => {
    p.box(24, 14, 112, 46, 3, p.fill(2));
    p.path([
      [36, 28],
      [74, 28],
    ]);
    p.path([
      [36, 40],
      [60, 40],
    ]);
    row(2, (i) => {
      const x = 26 + i * 62;
      p.box(x, 74, 46, 8, 2, p.fill(3));
      p.path([
        [x + 5, 82],
        [x + 5, 108],
      ]);
      p.path([
        [x + 41, 82],
        [x + 41, 108],
      ]);
    });
  },
  fussball: (p) => {
    p.disc(66, 66, 40, p.grey);
    p.path(
      [
        [66, 48],
        [83, 60],
        [77, 80],
        [55, 80],
        [49, 60],
      ],
      p.fill(4),
      true,
    );
    p.path([
      [66, 48],
      [66, 26],
    ]);
    p.path([
      [83, 60],
      [104, 54],
    ]);
    p.path([
      [77, 80],
      [90, 98],
    ]);
    p.path([
      [55, 80],
      [42, 98],
    ]);
    p.path([
      [49, 60],
      [28, 54],
    ]);
    p.disc(130, 92, 12, p.fill(1));
    p.box(128, 74, 24, 10, 3, p.fill(1));
  },
  wohnhaus: (p) => {
    p.box(36, 30, 88, 80, 2, p.fill(3));
    p.path(
      [
        [30, 30],
        [80, 8],
        [130, 30],
      ],
      p.fill(1),
      true,
    );
    row(3, (i) => row(2, (k) => p.box(46 + i * 26, 40 + k * 24, 16, 15, 1, p.fill(0))));
    p.box(72, 88, 16, 22, 1, p.fill(4));
  },
  aktenordner: (p) => {
    row(4, (i) => {
      const x = 22 + i * 30;
      p.box(x, 18, 26, 88, 2, p.fill(i));
      p.box(x + 5, 30, 16, 26, 1, p.grey);
      p.disc(x + 13, 84, 6);
    });
  },
  formen: (p) => {
    p.box(12, 22, 44, 26, 1, p.fill(0));
    p.box(104, 22, 44, 26, 1, p.fill(0));
    p.path(
      [
        [62, 35],
        [80, 20],
        [98, 35],
        [80, 50],
      ],
      p.fill(4),
      true,
    );
    p.path([
      [56, 35],
      [62, 35],
    ]);
    p.path([
      [98, 35],
      [104, 35],
    ]);
    row(3, (i) => p.oval(28 + i * 52, 90, 21, 12, p.fill(2)));
    p.path([
      [34, 48],
      [30, 78],
    ]);
    p.path([
      [120, 48],
      [84, 78],
    ]);
    p.path([
      [128, 48],
      [131, 78],
    ]);
  },
  faden: (p) => {
    p.box(12, 12, 136, 96, 4, p.fill(3, 0.2));
    p.path([
      [36, 34],
      [120, 28],
    ]);
    p.path([
      [36, 34],
      [122, 62],
    ]);
    p.path([
      [40, 86],
      [122, 62],
    ]);
    row(5, (i) => p.disc([36, 120, 122, 40, 116][i]!, [34, 28, 62, 86, 92][i]!, 6, p.fill(i % 5)));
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
  ausweis: (p) => {
    p.box(22, 28, 116, 68, 7, p.fill(0));
    p.box(32, 42, 32, 40, 3, p.grey);
    p.disc(48, 56, 7);
    p.path([
      [37, 80],
      [42, 68],
      [54, 68],
      [59, 80],
    ]);
    row(3, (i) =>
      p.path([
        [76, 48 + i * 14],
        [126 - i * 10, 48 + i * 14],
      ]),
    );
  },
  schluesselbund: (p) => {
    p.disc(80, 32, 20);
    row(3, (i) => {
      const x = 52 + i * 28;
      p.disc(x, 62, 9, p.fill(i));
      p.path([
        [x, 71],
        [x, 106],
      ]);
      p.path([
        [x, 98],
        [x + 8, 98],
      ]);
      p.path([
        [x, 90],
        [x + 6, 90],
      ]);
    });
  },
  klemmbrett: (p) => {
    p.box(42, 16, 76, 94, 5, p.fill(3));
    p.box(50, 28, 60, 74, 2, p.grey);
    p.box(66, 10, 28, 14, 3, p.fill(0));
    row(4, (i) =>
      p.path([
        [58, 44 + i * 14],
        [102, 44 + i * 14],
      ]),
    );
  },
  schubladen: (p) => {
    p.box(34, 12, 92, 98, 3, p.fill(3));
    row(3, (i) => {
      p.box(42, 20 + i * 29, 76, 24, 2, p.grey);
      p.disc(80, 32 + i * 29, 3);
    });
  },
  buecherregal: (p) => {
    p.box(18, 10, 124, 100, 3, p.grey);
    row(2, (k) => {
      p.path([
        [18, 58 + k * 50],
        [142, 58 + k * 50],
      ]);
      row(8, (i) => {
        const h = 30 + ((i * 7 + k * 5) % 4) * 3;
        p.box(24 + i * 14, 58 + k * 50 - h, 11, h, 1, p.fill((i + k * 2) % 5));
      });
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
};
