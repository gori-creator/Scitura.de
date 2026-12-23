/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  hund: 'hund.webp',
  katze: 'katze.webp',
  pfannkuchen: 'pfannkuchen.webp',
  etiketten: 'etiketten.webp',
  buchstabensteine: 'buchstabensteine.webp',
  matroschka: 'matroschka.webp',
  kartons: 'kartons.webp',
  bausteine: 'bausteine.webp',
  rohbau: 'rohbau.webp',
  baum: 'baum.webp',
  monitor: 'monitor.webp',
  notizblock: 'notizblock.webp',
  einkaufszettel: 'einkaufszettel.webp',
  farbeimer: 'farbeimer.webp',
  farbfaecher: 'farbfaecher.webp',
  tuschkasten: 'tuschkasten.webp',
  kleiderpuppe: 'kleiderpuppe.webp',
  wegweiser: 'wegweiser.webp',
  treppe: 'treppe.webp',
  schubladen: 'schubladen.webp',
  lupe: 'lupe.webp',
  zielscheibe: 'zielscheibe.webp',
  kamera: 'kamera.webp',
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

const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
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
  pfannkuchen: (p) => {
    p.oval(80, 88, 62, 16, p.grey);
    row(4, (i) => p.oval(80, 80 - i * 11, 40, 11, p.fill(3, 0.6)));
    row(3, (i) => p.disc(66 + i * 14, 43 - (i % 2) * 4, 5, p.fill(1)));
  },
  etiketten: (p) => {
    row(3, (i) => {
      const x = 22 + i * 40;
      p.path(
        [
          [x, 52],
          [x + 18, 34],
          [x + 36, 52],
          [x + 36, 100],
          [x, 100],
        ],
        p.fill([3, 0, 2][i]!),
        true,
      );
      p.disc(x + 18, 50, 4);
      p.path([
        [x + 18, 46],
        [80, 12],
      ]);
    });
  },
  buchstabensteine: (p) => {
    row(4, (i) => {
      p.box(22 + i * 30, 46 + (i % 2) * 6, 26, 30, 4, p.fill([3, 0, 2, 1][i]!));
      p.path([
        [30 + i * 30, 68 + (i % 2) * 6],
        [35 + i * 30, 53 + (i % 2) * 6],
        [40 + i * 30, 68 + (i % 2) * 6],
      ]);
    });
  },
  matroschka: (p) => {
    // Eine Puppe steckt in der anderen
    row(3, (i) => {
      const r = 34 - i * 11;
      p.oval(80, 72 + i * 6, r, r * 1.15, p.fill([1, 3, 2][i]!));
    });
    p.disc(80, 24, 15, p.fill(3, 0.3));
  },
  kartons: (p) => {
    p.box(20, 30, 120, 78, 2, p.fill(3, 0.25));
    p.box(42, 46, 76, 54, 2, p.fill(3, 0.4));
    p.box(62, 62, 36, 32, 2, p.fill(3, 0.6));
    p.path([
      [20, 30],
      [8, 16],
    ]);
    p.path([
      [140, 30],
      [152, 16],
    ]);
  },
  bausteine: (p) => {
    for (const [x, y, c] of [
      [30, 74, 0],
      [78, 74, 1],
      [54, 46, 2],
    ] as const) {
      p.box(x, y, 48, 28, 3, p.fill(c, 0.55));
      p.box(x + 8, y - 6, 12, 6, 1, p.fill(c, 0.55));
      p.box(x + 28, y - 6, 12, 6, 1, p.fill(c, 0.55));
    }
  },
  rohbau: (p) => {
    p.box(34, 52, 92, 56, 0, p.fill(1, 0.25));
    p.box(48, 66, 20, 18, 0, p.grey);
    p.box(92, 66, 18, 42, 0, p.grey);
    p.path([
      [26, 54],
      [80, 16],
      [134, 54],
    ]);
    row(3, (i) => {
      p.path([
        [53 + i * 27, i === 1 ? 16 : 35],
        [53 + i * 27, 52],
      ]);
    });
  },
  baum: (p) => {
    p.box(72, 62, 16, 46, 3, p.fill(3, 0.6));
    p.disc(80, 42, 34, p.fill(2, 0.5));
    p.disc(52, 58, 20, p.fill(2, 0.5));
    p.disc(108, 58, 20, p.fill(2, 0.5));
  },
  monitor: (p) => {
    p.box(18, 10, 124, 78, 4, p.grey);
    p.box(24, 16, 112, 66, 1, p.fill(0, 0.3));
    p.box(74, 88, 12, 16, 1, p.grey);
    p.box(52, 104, 56, 7, 2, p.grey);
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
  einkaufszettel: (p) => {
    p.box(46, 12, 68, 98, 3, p.fill(3, 0.2));
    row(5, (i) => {
      p.disc(57, 28 + i * 17, 2.5);
      p.path([
        [66, 28 + i * 17],
        [100 - (i % 2) * 12, 28 + i * 17],
      ]);
    });
  },
  farbeimer: (p) => {
    p.path(
      [
        [48, 44],
        [112, 44],
        [106, 104],
        [54, 104],
      ],
      p.grey,
      true,
    );
    p.oval(80, 44, 32, 9, p.fill(0));
    p.path([
      [48, 44],
      [60, 16],
      [100, 16],
      [112, 44],
    ]);
    p.box(66, 50, 12, 28, 6, p.fill(0));
  },
  farbfaecher: (p) => {
    row(5, (i) => {
      const a = -0.8 + i * 0.4;
      const [dx, dy] = [Math.sin(a), -Math.cos(a)];
      p.path(
        [
          [80 - 5 * dy, 106 + 5 * dx],
          [80 + 84 * dx - 13 * dy, 106 + 84 * dy + 13 * dx],
          [80 + 84 * dx + 13 * dy, 106 + 84 * dy - 13 * dx],
          [80 + 5 * dy, 106 - 5 * dx],
        ],
        p.fill(i),
        true,
      );
    });
  },
  tuschkasten: (p) => {
    p.box(20, 34, 120, 56, 6, p.grey);
    row(10, (i) => p.disc(36 + (i % 5) * 22, 50 + Math.floor(i / 5) * 24, 8, p.fill(i % 5, 0.6)));
    p.path([
      [30, 104],
      [128, 98],
    ]);
  },
  kleiderpuppe: (p) => {
    p.path(
      [
        [66, 22],
        [94, 22],
        [104, 34],
        [94, 56],
        [104, 84],
        [56, 84],
        [66, 56],
        [56, 34],
      ],
      p.fill(4),
      true,
    );
    p.box(76, 10, 8, 12, 2, p.grey);
    p.path([
      [80, 84],
      [80, 108],
    ]);
    p.path([
      [62, 112],
      [80, 104],
      [98, 112],
    ]);
  },
  wegweiser: (p) => {
    p.box(76, 14, 8, 98, 2, p.grey);
    p.path(
      [
        [84, 24],
        [126, 24],
        [138, 34],
        [126, 44],
        [84, 44],
      ],
      p.fill(3),
      true,
    );
    p.path(
      [
        [76, 52],
        [36, 52],
        [24, 62],
        [36, 72],
        [76, 72],
      ],
      p.fill(2),
      true,
    );
  },
  treppe: (p) =>
    p.path(
      [
        [14, 108],
        [14, 90],
        [40, 90],
        [40, 72],
        [66, 72],
        [66, 54],
        [92, 54],
        [92, 36],
        [118, 36],
        [118, 18],
        [146, 18],
        [146, 108],
      ],
      p.fill(3),
      true,
    ),
  schubladen: (p) => {
    p.box(34, 12, 92, 98, 3, p.fill(3));
    row(3, (i) => {
      p.box(42, 20 + i * 29, 76, 24, 2, p.grey);
      p.disc(80, 32 + i * 29, 3);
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
  zielscheibe: (p) => {
    for (const [r, i] of [
      [48, 0],
      [34, 1],
      [20, 0],
      [7, 1],
    ] as const)
      p.disc(76, 60, r, p.fill(i, 0.3));
    p.path([
      [80, 56],
      [138, 18],
    ]);
  },
  kamera: (p) => {
    p.box(22, 36, 116, 70, 8, p.grey);
    p.box(58, 22, 44, 16, 3, p.grey);
    p.disc(80, 71, 27, p.fill(0, 0.3));
    p.disc(80, 71, 13, p.fill(0, 0.5));
  },
  spinnennetz: (p) => {
    const at = (i: number, r: number): [number, number] => [80 + r * Math.cos((i * Math.PI) / 4), 60 + r * Math.sin((i * Math.PI) / 4)];
    row(8, (i) => p.path([at(i, 0), at(i, 52)]));
    for (const r of [14, 28, 42])
      p.path(
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(i, r)),
        undefined,
        true,
      );
  },
};
