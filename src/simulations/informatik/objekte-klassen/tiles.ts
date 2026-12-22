/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  legeformen: 'legeformen.webp',
  ausstechform: 'ausstechform.webp',
  fernbedienung: 'fernbedienung.webp',
  puppenhaus: 'puppenhaus.webp',
  trikots: 'trikots.webp',
  vorhaengeschloss: 'vorhaengeschloss.webp',
  schulhefte: 'schulhefte.webp',
  karteikarten: 'karteikarten.webp',
  welpe: 'welpe.webp',
  elektroauto: 'elektroauto.webp',
  sparschwein: 'sparschwein.webp',
  lampe: 'lampe.webp',
  hund: 'hund.webp',
  katze: 'katze.webp',
  fahrrad: 'fahrrad.webp',
  auto: 'auto.webp',
  buecherregal: 'buecherregal.webp',
  bausteine: 'bausteine.webp',
  lupe: 'lupe.webp',
  puzzle: 'puzzle.webp',
  notizblock: 'notizblock.webp',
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

const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  legeformen: (p) => {
    p.box(22, 58, 46, 46, 3, p.fill(1));
    p.path(
      [
        [18, 58],
        [45, 28],
        [72, 58],
      ],
      p.fill(4),
      true,
    );
    p.disc(112, 50, 24, p.fill(2));
    p.box(107, 74, 10, 30, 2, p.fill(3));
    p.disc(138, 20, 10, p.fill(3));
  },
  ausstechform: (p) => {
    const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i): [number, number] => [cx + (i % 2 ? r * 0.48 : r) * Math.sin((i * Math.PI) / 5), cy - (i % 2 ? r * 0.48 : r) * Math.cos((i * Math.PI) / 5)]);
    p.path(star(44, 56, 34), p.grey, true);
    p.path(star(44, 56, 26), undefined, true);
    p.path(star(108, 32, 21), p.fill(3), true);
    p.path(star(134, 78, 21), p.fill(3), true);
    p.path(star(92, 92, 21), p.fill(3), true);
  },
  fernbedienung: (p) => {
    p.box(58, 6, 44, 108, 9, p.grey);
    p.disc(80, 22, 7, p.fill(1));
    row(9, (i) => p.disc(68 + (i % 3) * 12, 44 + Math.floor(i / 3) * 14, 4, p.fill(0)));
    p.box(68, 90, 24, 12, 5, p.fill(2));
  },
  puppenhaus: (p) => {
    p.path(
      [
        [24, 50],
        [80, 12],
        [136, 50],
      ],
      p.fill(1),
      true,
    );
    p.box(32, 50, 96, 62, 2, p.grey);
    p.path([
      [80, 50],
      [80, 112],
    ]);
    p.path([
      [32, 81],
      [128, 81],
    ]);
    p.box(40, 62, 18, 19, 1, p.fill(0));
    p.box(94, 68, 26, 13, 2, p.fill(3));
    p.box(44, 96, 24, 16, 2, p.fill(4));
    p.box(98, 90, 14, 22, 1, p.fill(2));
  },
  trikots: (p) => {
    row(3, (i) => {
      const x = 10 + i * 48;
      p.path(
        [
          [x + 12, 34],
          [x + 18, 40],
          [x + 26, 40],
          [x + 32, 34],
          [x + 44, 44],
          [x + 37, 56],
          [x + 33, 53],
          [x + 33, 92],
          [x + 11, 92],
          [x + 11, 53],
          [x + 7, 56],
          [x, 44],
        ],
        p.fill(0),
        true,
      );
    });
    p.path([
      [4, 26],
      [156, 26],
    ]);
    row(3, (i) =>
      p.path([
        [32 + i * 48, 26],
        [32 + i * 48, 38],
      ]),
    );
  },
  vorhaengeschloss: (p) => {
    p.path([
      [34, 56],
      [34, 34],
      [42, 20],
      [58, 20],
      [66, 34],
      [66, 56],
    ]);
    p.box(24, 54, 52, 50, 6, p.fill(3));
    p.disc(50, 74, 5);
    p.path([
      [50, 79],
      [50, 90],
    ]);
    row(2, (i) => {
      const y = 38 + i * 44;
      p.disc(104, y, 11, p.fill(0));
      p.path([
        [115, y],
        [150, y],
      ]);
      p.path([
        [138, y],
        [138, y + 8],
      ]);
      p.path([
        [147, y],
        [147, y + 8],
      ]);
    });
  },
  schulhefte: (p) => {
    p.path(
      [
        [20, 40],
        [84, 22],
        [104, 88],
        [40, 106],
      ],
      p.fill(0),
      true,
    );
    p.path(
      [
        [58, 30],
        [124, 30],
        [124, 98],
        [58, 98],
      ],
      p.fill(2),
      true,
    );
    p.box(72, 44, 38, 16, 2, p.grey);
    p.path([
      [66, 30],
      [66, 98],
    ]);
    p.path(
      [
        [132, 26],
        [146, 96],
      ],
      undefined,
    );
  },
  karteikarten: (p) => {
    p.box(26, 18, 100, 62, 3, p.fill(3, 0.25));
    p.box(32, 30, 100, 62, 3, p.fill(0, 0.25));
    p.box(38, 42, 100, 62, 3, p.grey);
    p.path([
      [38, 58],
      [138, 58],
    ]);
    row(3, (i) =>
      p.path([
        [46, 70 + i * 11],
        [122 - i * 14, 70 + i * 11],
      ]),
    );
  },
  welpe: (p) => {
    p.oval(84, 84, 34, 22, p.fill(3));
    p.disc(56, 52, 24, p.fill(3));
    p.oval(34, 52, 8, 18, p.fill(3, 0.7));
    p.oval(78, 52, 8, 18, p.fill(3, 0.7));
    p.disc(48, 48, 2.5);
    p.disc(64, 48, 2.5);
    p.oval(56, 60, 5, 3.5, p.fill(4, 0.8));
    p.box(62, 98, 12, 12, 4, p.fill(3));
    p.box(98, 98, 12, 12, 4, p.fill(3));
    p.path([
      [116, 76],
      [132, 60],
    ]);
  },
  elektroauto: (p) => {
    p.path(
      [
        [14, 86],
        [14, 66],
        [36, 60],
        [52, 40],
        [94, 40],
        [112, 60],
        [124, 66],
        [124, 86],
      ],
      p.fill(2),
      true,
    );
    p.path(
      [
        [44, 60],
        [55, 46],
        [72, 46],
        [72, 60],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [78, 60],
        [78, 46],
        [92, 46],
        [104, 60],
      ],
      p.grey,
      true,
    );
    p.disc(40, 88, 11, p.grey);
    p.disc(100, 88, 11, p.grey);
    p.box(138, 30, 14, 68, 3, p.fill(0));
    p.path([
      [138, 48],
      [130, 52],
      [130, 74],
      [122, 74],
    ]);
  },
  sparschwein: (p) => {
    p.oval(78, 66, 46, 32, p.fill(1));
    p.oval(124, 66, 10, 9, p.fill(1, 0.7));
    p.path(
      [
        [100, 38],
        [112, 26],
        [112, 46],
      ],
      p.fill(1),
      true,
    );
    p.box(68, 38, 20, 4, 2, p.grey);
    p.disc(106, 58, 2.5);
    p.box(50, 92, 14, 14, 3, p.fill(1));
    p.box(92, 92, 14, 14, 3, p.fill(1));
    p.disc(78, 20, 10, p.fill(3));
  },
  lampe: (p) => {
    p.path(
      [
        [54, 20],
        [106, 20],
        [122, 58],
        [38, 58],
      ],
      p.fill(3),
      true,
    );
    p.path([
      [80, 58],
      [80, 100],
    ]);
    p.oval(80, 104, 26, 7, p.grey);
    p.path([
      [30, 72],
      [20, 84],
    ]);
    p.path([
      [130, 72],
      [140, 84],
    ]);
  },
  hund: (p) => {
    p.box(44, 52, 64, 30, 12, p.fill(3));
    p.disc(116, 42, 17, p.fill(3));
    p.oval(106, 40, 6, 14, p.fill(3, 0.8));
    p.disc(120, 38, 2.5);
    p.oval(131, 46, 5, 4, p.fill(4, 0.8));
    row(4, (i) => p.box(48 + i * 14 + (i > 1 ? 8 : 0), 80, 8, 26, 3, p.fill(3)));
    p.path([
      [46, 58],
      [28, 40],
    ]);
  },
  katze: (p) => {
    p.oval(80, 86, 30, 26, p.fill(0));
    p.disc(80, 46, 22, p.fill(0));
    p.path(
      [
        [61, 36],
        [60, 14],
        [76, 25],
      ],
      p.fill(0),
      true,
    );
    p.path(
      [
        [99, 36],
        [100, 14],
        [84, 25],
      ],
      p.fill(0),
      true,
    );
    p.disc(72, 44, 2.5);
    p.disc(88, 44, 2.5);
    p.path([
      [66, 54],
      [46, 50],
    ]);
    p.path([
      [94, 54],
      [114, 50],
    ]);
    p.path([
      [110, 90],
      [130, 84],
      [130, 62],
    ]);
  },
  fahrrad: (p) => {
    p.disc(40, 82, 25);
    p.disc(120, 82, 25);
    p.path([
      [40, 82],
      [62, 44],
      [106, 44],
      [78, 82],
      [40, 82],
    ]);
    p.path([
      [62, 44],
      [78, 82],
    ]);
    p.path([
      [120, 82],
      [103, 32],
      [116, 28],
    ]);
    p.path([
      [62, 44],
      [58, 34],
    ]);
    p.box(48, 29, 20, 5, 2, p.fill(1));
    p.disc(78, 82, 5, p.fill(3));
  },
  auto: (p) => {
    p.path(
      [
        [16, 86],
        [16, 64],
        [42, 58],
        [58, 36],
        [104, 36],
        [122, 58],
        [142, 64],
        [142, 86],
      ],
      p.fill(1),
      true,
    );
    p.path(
      [
        [50, 58],
        [62, 42],
        [78, 42],
        [78, 58],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [84, 58],
        [84, 42],
        [101, 42],
        [112, 58],
      ],
      p.grey,
      true,
    );
    p.disc(44, 88, 12, p.grey);
    p.disc(114, 88, 12, p.grey);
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
  bausteine: (p) => {
    p.box(24, 66, 52, 40, 3, p.fill(0, 0.5));
    p.box(82, 66, 52, 40, 3, p.fill(2, 0.5));
    p.box(52, 26, 52, 40, 3, p.fill(3, 0.5));
    p.path([
      [104, 26],
      [118, 14],
      [66, 14],
      [52, 26],
    ]);
  },
  notizblock: (p) => {
    row(4, (i) => p.box(38 - i * 3, 30 - i * 5, 84, 78, 3, p.fill(3, 0.3)));
    row(3, (i) =>
      p.path([
        [42, 38 + i * 18],
        [98, 38 + i * 18],
      ]),
    );
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  puzzle: (p) => {
    p.box(24, 16, 52, 44, 3, p.fill(0, 0.45));
    p.box(84, 60, 52, 44, 3, p.fill(2, 0.45));
    p.box(24, 60, 52, 44, 3, p.fill(3, 0.45));
    p.disc(50, 60, 9, p.fill(0, 0.6));
    p.disc(76, 82, 9, p.fill(3, 0.6));
    p.box(94, 12, 52, 40, 3, p.fill(1, 0.45));
  },
};
