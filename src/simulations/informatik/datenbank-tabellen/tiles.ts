/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  bibliotheksbuch: 'bibliotheksbuecher.webp',
  karteikasten: 'karteikasten.webp',
  buecherregal: 'buecherregal.webp',
  lupe: 'lupe.webp',
  sieb: 'sieb-kies.webp',
  buntstifte: 'buntstifte.webp',
  schubladen: 'schubladen.webp',
  schluesselbund: 'schluesselbund.webp',
  ausweis: 'ausweis.webp',
  namensschild: 'namensschild.webp',
  klemmbrett: 'klemmbrett.webp',
  notizblock: 'notizblock.webp',
  hund: 'hund.webp',
  katze: 'katze.webp',
  kaninchen: 'kaninchen.webp',
  hamster: 'hamster.webp',
  tierkorb: 'tierkorb.webp',
  fahrrad: 'fahrrad.webp',
  fahrradstaender: 'fahrradstaender.webp',
  briefkasten: 'briefkasten.webp',
  umzugswagen: 'umzugswagen.webp',
  stempel: 'stempel.webp',
  kleiderhaken: 'kleiderhaken.webp',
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
  bibliotheksbuch: (p) => {
    row(4, (i) => {
      p.box(30 + (i % 2) * 8, 84 - i * 22, 92, 20, 3, p.fill([0, 1, 2, 3][i]!));
      p.box(42 + (i % 2) * 8, 88 - i * 22, 16, 12, 1, p.grey);
    });
  },
  fahrradstaender: (p) => {
    row(4, (i) => {
      p.disc(32 + i * 32, 74, 22, p.grey);
      p.disc(32 + i * 32, 74, 4, p.fill(i));
    });
    p.path([
      [10, 100],
      [150, 100],
    ]);
    row(5, (i) =>
      p.path([
        [16 + i * 32, 100],
        [16 + i * 32, 62],
      ]),
    );
  },
  buntstifte: (p) => {
    row(6, (i) => {
      const h = 40 + i * 9;
      p.box(20 + i * 21, 108 - h, 15, h, 1, p.fill(i % 5));
      p.path(
        [
          [20 + i * 21, 108 - h],
          [27.5 + i * 21, 94 - h],
          [35 + i * 21, 108 - h],
        ],
        p.fill(3, 0.3),
        true,
      );
    });
  },
  namensschild: (p) => {
    p.path([
      [56, 6],
      [80, 34],
      [104, 6],
    ]);
    p.box(72, 30, 16, 12, 2, p.fill(1));
    p.box(28, 42, 104, 66, 6, p.fill(0, 0.25));
    p.box(28, 42, 104, 18, 4, p.fill(0));
    p.path([
      [44, 84],
      [116, 84],
    ]);
  },
  umzugswagen: (p) => {
    p.box(12, 26, 92, 66, 3, p.fill(3));
    p.path(
      [
        [104, 46],
        [130, 46],
        [148, 70],
        [148, 92],
        [104, 92],
      ],
      p.fill(0),
      true,
    );
    p.box(112, 54, 18, 16, 2, p.grey);
    p.box(24, 52, 28, 28, 1, p.fill(1, 0.3));
    p.box(56, 60, 24, 20, 1, p.fill(1, 0.3));
    p.disc(38, 96, 12, p.grey);
    p.disc(124, 96, 12, p.grey);
  },
  kaninchen: (p) => {
    p.oval(66, 32, 8, 26, p.fill(3, 0.4));
    p.oval(94, 32, 8, 26, p.fill(3, 0.4));
    p.oval(80, 76, 32, 30, p.fill(3, 0.4));
    p.disc(68, 70, 4, p.fill(0));
    p.disc(92, 70, 4, p.fill(0));
    p.oval(80, 82, 5, 4, p.fill(1));
  },
  hamster: (p) => {
    p.disc(52, 38, 10, p.fill(3));
    p.disc(108, 38, 10, p.fill(3));
    p.oval(80, 68, 44, 36, p.fill(3, 0.4));
    p.disc(64, 60, 4, p.fill(0));
    p.disc(96, 60, 4, p.fill(0));
    p.oval(80, 72, 5, 4, p.fill(1));
    p.oval(56, 80, 14, 10, p.fill(3, 0.3));
    p.oval(104, 80, 14, 10, p.fill(3, 0.3));
  },
  tierkorb: (p) => {
    p.oval(80, 66, 62, 26, p.fill(3));
    p.oval(80, 60, 48, 17, p.fill(1, 0.3));
    p.path([
      [18, 66],
      [26, 98],
      [134, 98],
      [142, 66],
    ]);
  },
  stempel: (p) => {
    p.disc(80, 24, 16, p.fill(3));
    p.box(72, 38, 16, 30, 2, p.fill(3));
    p.box(46, 68, 68, 16, 3, p.fill(0));
    p.box(36, 92, 88, 16, 3, p.fill(4));
  },
  kleiderhaken: (p) => {
    p.box(12, 22, 136, 14, 3, p.fill(3));
    row(4, (i) => {
      p.path([
        [32 + i * 32, 36],
        [32 + i * 32, 50],
        [40 + i * 32, 50],
      ]);
      p.box(20 + i * 32, 54, 24, 44, 5, p.fill(i));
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
  sieb: (p) => {
    p.oval(80, 40, 58, 18, p.fill(3, 0.35));
    for (let i = -4; i <= 4; i++)
      p.path([
        [80 + i * 12, 40 - 17 * Math.sqrt(Math.max(0, 1 - (i * 12 * i * 12) / 3364))],
        [80 + i * 12, 40 + 17 * Math.sqrt(Math.max(0, 1 - (i * 12 * i * 12) / 3364))],
      ]);
    for (const [x, y] of [
      [62, 34],
      [88, 38],
      [104, 32],
    ] as const)
      p.disc(x, y, 8, p.fill(1, 0.6));
    for (let i = 0; i < 9; i++) p.disc(46 + i * 9, 76 + ((i * 7) % 30), 3, p.fill(0, 0.6));
  },
};
