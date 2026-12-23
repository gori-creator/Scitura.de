/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  wiese: 'wiese.webp',
  hund: 'hund.webp',
  katze: 'katze.webp',
  igel: 'igel.webp',
  futternapf: 'futternapf.webp',
  garten: 'garten.webp',
  arztkoffer: 'arztkoffer.webp',
  kamera: 'kamera.webp',
  fahrrad: 'fahrrad.webp',
  landkarte: 'landkarte.webp',
  werkzeug: 'werkzeug.webp',
  radhelm: 'radhelm.webp',
  schluesselbund: 'schluesselbund.webp',
  kompass: 'kompass.webp',
  wolke: 'wolke.webp',
  preisschild: 'preisschild.webp',
  lupe: 'lupe.webp',
  telefonbuch: 'telefonbuch.webp',
  buecherregal: 'buecherregal.webp',
  karteikasten: 'karteikasten.webp',
  woerterbuch: 'woerterbuch.webp',
  griffregister: 'griffregister.webp',
  server: 'server.webp',
  strassensperre: 'strassensperre.webp',
  waage: 'waage.webp',
  siegertreppchen: 'siegertreppchen.webp',
  megafon: 'megafon.webp',
  spinnennetz: 'spinnennetz.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Foto oder Ersatzgrafik, eingepasst in ein Rechteck. */
export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else withPen(v, r, DRAWINGS[key]);
}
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
  drawPicture(v, pic, key);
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

const ring = (n: number, cx: number, cy: number, r: number): [number, number][] => Array.from({ length: n }, (_, i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)]);
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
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
  igel: (p) => {
    row(9, (i) => {
      const a = Math.PI + 0.25 + i * 0.32;
      p.path([
        [88 + 38 * Math.cos(a), 84 + 38 * Math.sin(a)],
        [88 + 56 * Math.cos(a), 84 + 56 * Math.sin(a)],
      ]);
    });
    p.oval(88, 78, 42, 28, p.fill(3));
    p.path(
      [
        [52, 66],
        [20, 90],
        [56, 98],
      ],
      p.grey,
      true,
    );
    p.disc(44, 82, 2.5);
    p.disc(21, 90, 3);
  },
  futternapf: (p) => {
    row(6, (i) => p.disc(52 + i * 11, 54 - (i % 2) * 7, 8, p.fill(3)));
    p.path(
      [
        [36, 60],
        [124, 60],
        [136, 98],
        [24, 98],
      ],
      p.fill(0),
      true,
    );
  },
  garten: (p) => {
    row(5, (i) => p.box(24 + i * 24, 30, 14, 60, 3, p.grey));
    p.box(18, 44, 124, 7, 2, p.grey);
    p.box(16, 88, 128, 18, 3, p.fill(3, 0.3));
    row(4, (i) => {
      p.path([
        [32 + i * 32, 90],
        [32 + i * 32, 72],
      ]);
      p.disc(32 + i * 32, 66, 8, p.fill(i));
    });
  },
  arztkoffer: (p) => {
    p.box(62, 22, 36, 20, 6);
    p.box(26, 38, 108, 64, 8, p.fill(3));
    p.disc(80, 70, 20, p.grey);
    p.box(75, 57, 10, 26, 1, p.fill(1, 0.8));
    p.box(67, 65, 26, 10, 1, p.fill(1, 0.8));
  },
  kamera: (p) => {
    p.box(22, 36, 116, 70, 8, p.grey);
    p.box(58, 22, 44, 16, 3, p.grey);
    p.disc(80, 71, 27, p.fill(0, 0.3));
    p.disc(80, 71, 13, p.fill(0, 0.5));
  },
  fahrrad: (p) => {
    p.disc(48, 78, 24);
    p.disc(114, 78, 24);
    p.path([
      [48, 78],
      [66, 42],
      [100, 42],
      [78, 78],
      [48, 78],
    ]);
    p.path([
      [78, 78],
      [62, 34],
    ]);
    p.path([
      [114, 78],
      [98, 30],
      [110, 28],
    ]);
    p.box(52, 30, 20, 6, 3, p.fill(3));
  },
  landkarte: (p) => {
    p.path(
      [
        [12, 24],
        [56, 12],
        [104, 24],
        [148, 12],
        [148, 98],
        [104, 110],
        [56, 98],
        [12, 110],
      ],
      p.fill(2, 0.25),
      true,
    );
    p.path([
      [56, 12],
      [56, 98],
    ]);
    p.path([
      [104, 24],
      [104, 110],
    ]);
    p.path([
      [34, 80],
      [80, 44],
      [126, 70],
    ]);
    p.disc(34, 80, 6, p.fill(1, 0.7));
    p.disc(80, 44, 6, p.fill(1, 0.7));
    p.disc(126, 70, 6, p.fill(1, 0.7));
  },
  werkzeug: (p) => {
    p.path([
      [52, 46],
      [52, 26],
      [108, 26],
      [108, 46],
    ]);
    p.box(24, 46, 112, 56, 5, p.fill(1));
    p.box(24, 46, 112, 16, 5, p.grey);
    p.box(72, 56, 16, 14, 2, p.fill(3));
  },
  radhelm: (p) => {
    p.path(
      [
        [28, 78],
        [36, 46],
        [64, 28],
        [100, 30],
        [126, 52],
        [134, 78],
      ],
      p.fill(1),
      true,
    );
    row(3, (i) => p.oval(56 + i * 24, 54, 6, 14, p.grey));
    p.path([
      [48, 78],
      [66, 106],
      [104, 78],
    ]);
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
  kompass: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.35));
    p.disc(80, 60, 37, p.grey);
    p.path(
      [
        [80, 28],
        [89, 60],
        [71, 60],
      ],
      p.fill(1, 0.8),
      true,
    );
    p.path(
      [
        [80, 92],
        [89, 60],
        [71, 60],
      ],
      p.fill(0, 0.6),
      true,
    );
  },
  wolke: (p) => {
    p.disc(58, 66, 20, p.fill(0, 0.25));
    p.disc(102, 66, 20, p.fill(0, 0.25));
    p.disc(80, 52, 26, p.fill(0, 0.25));
    row(3, (i) =>
      p.path([
        [60 + i * 20, 94],
        [54 + i * 20, 108],
      ]),
    );
  },
  preisschild: (p) => {
    p.path(
      [
        [20, 60],
        [50, 26],
        [144, 26],
        [144, 94],
        [50, 94],
      ],
      p.fill(3, 0.3),
      true,
    );
    p.disc(46, 60, 7, p.grey);
    p.path([
      [46, 60],
      [18, 24],
      [6, 30],
    ]);
  },
  lupe: (p) => {
    p.path([
      [94, 74],
      [130, 108],
    ]);
    p.disc(70, 50, 34, p.fill(0, 0.2));
    p.box(58, 40, 24, 20, 2, p.fill(4, 0.4));
  },
  telefonbuch: (p) => {
    p.path(
      [
        [80, 26],
        [24, 18],
        [24, 94],
        [80, 104],
        [136, 94],
        [136, 18],
      ],
      p.fill(3, 0.2),
      true,
    );
    p.path([
      [80, 26],
      [80, 104],
    ]);
    for (let i = 0; i < 5; i++) {
      const y = 34 + i * 12;
      p.path([
        [32, y],
        [52, y + 2.5],
      ]);
      p.path([
        [58, y + 3],
        [72, y + 5],
      ]);
      p.path([
        [88, y + 5],
        [108, y + 2.5],
      ]);
      p.path([
        [114, y + 2],
        [128, y],
      ]);
    }
  },
  buecherregal: (p) => {
    p.box(8, 14, 144, 92, 4, p.grey);
    row(8, (i) => p.box(16 + i * 15 + (i > 4 ? 14 : 0), 30 + (i % 3) * 5, 13, 70 - (i % 3) * 5, 2, p.fill(i % 5, 0.45)));
  },
  karteikasten: (p) => {
    row(5, (i) => p.box(30 + i * 5, 14 + i * 9, 90, 60, 3, p.fill(i % 5, 0.3)));
    p.box(24, 62, 114, 48, 4, p.fill(3, 0.5));
  },
  woerterbuch: (p) => {
    p.box(30, 20, 100, 84, 5, p.fill(0, 0.4));
    p.box(38, 26, 86, 72, 3, p.grey);
    row(4, (i) => p.box(122, 30 + i * 17, 14, 13, 2, p.fill(i, 0.5)));
  },
  griffregister: (p) => {
    p.box(34, 18, 84, 88, 4, p.fill(0));
    p.box(42, 24, 76, 76, 2, p.grey);
    row(5, (i) => p.box(116, 26 + i * 15, 14, 12, 2, p.fill(i, 0.5)));
    row(4, (i) =>
      p.path([
        [52, 40 + i * 14],
        [104 - (i % 2) * 14, 40 + i * 14],
      ]),
    );
  },
  server: (p) => {
    p.box(46, 6, 68, 108, 3, p.grey);
    row(6, (i) => {
      p.box(52, 13 + i * 16, 56, 12, 1, p.fill(0, 0.2));
      p.disc(100, 19 + i * 16, 2, p.fill(2, 0.9));
    });
  },
  strassensperre: (p) => {
    p.box(14, 34, 132, 24, 3, p.grey);
    row(4, (i) =>
      p.path(
        [
          [24 + i * 32, 58],
          [36 + i * 32, 34],
          [50 + i * 32, 34],
          [38 + i * 32, 58],
        ],
        p.fill(1, 0.7),
        true,
      ),
    );
    p.path([
      [34, 58],
      [26, 106],
    ]);
    p.path([
      [126, 58],
      [134, 106],
    ]);
  },
  waage: (p) => {
    p.path([
      [80, 24],
      [80, 102],
    ]);
    p.path([
      [30, 30],
      [130, 30],
    ]);
    p.box(56, 102, 48, 9, 3, p.fill(3, 0.6));
    for (const x of [30, 130]) {
      p.path([
        [x, 30],
        [x - 18, 66],
      ]);
      p.path([
        [x, 30],
        [x + 18, 66],
      ]);
      p.path(
        [
          [x - 20, 66],
          [x + 20, 66],
          [x + 10, 76],
          [x - 10, 76],
        ],
        p.fill(3, 0.6),
        true,
      );
    }
  },
  siegertreppchen: (p) => {
    p.box(60, 40, 40, 66, 2, p.fill(3));
    p.box(20, 60, 40, 46, 2, p.grey);
    p.box(100, 74, 40, 32, 2, p.fill(1, 0.25));
    p.path(
      [
        [70, 14],
        [90, 14],
        [86, 32],
        [74, 32],
      ],
      p.fill(3),
      true,
    );
  },
  megafon: (p) => {
    p.path(
      [
        [40, 50],
        [118, 22],
        [118, 96],
        [40, 70],
      ],
      p.fill(1),
      true,
    );
    p.box(26, 48, 16, 24, 3, p.grey);
    p.path([
      [52, 75],
      [58, 102],
      [72, 102],
      [68, 80],
    ]);
    row(2, (i) =>
      p.path([
        [128, 44 + i * 30],
        [144, 38 + i * 42],
      ]),
    );
  },
  spinnennetz: (p) => {
    row(3, (i) => p.path(ring(8, 80, 60, 20 + i * 17), undefined, true));
    ring(8, 80, 60, 56).forEach((q) => p.path([[80, 60], q]));
  },
};
