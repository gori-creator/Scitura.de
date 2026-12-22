/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  weggabelung: 'weggabelung.webp',
  schatztruhe: 'schatztruhe.webp',
  setzling: 'setzling.webp',
  buecherregal: 'buecherregal.webp',
  gartenschere: 'gartenschere.webp',
  blatt: 'blatt.webp',
  wurzelwerk: 'wurzelwerk.webp',
  inhaltsverzeichnis: 'inhaltsverzeichnis.webp',
  woerterbuch: 'woerterbuch.webp',
  umzugskisten: 'umzugskisten.webp',
  taschenrechner: 'taschenrechner.webp',
  mobile: 'mobile.webp',
  kettenglieder: 'kettenglieder.webp',
  pokal: 'pokal.webp',
  spielkarten: 'spielkarten-faecher.webp',
  karteikasten: 'karteikasten.webp',
  matroschka: 'matroschka.webp',
  apfel: 'apfel.webp',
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

/** Regelmäßige Reihe von Kästen. */
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  weggabelung: (p) => {
    p.path(
      [
        [70, 116],
        [70, 70],
        [24, 14],
        [44, 8],
        [80, 52],
        [116, 8],
        [136, 14],
        [90, 70],
        [90, 116],
      ],
      p.grey,
      true,
    );
    p.path([
      [80, 108],
      [80, 74],
      [38, 18],
    ]);
    p.path([
      [80, 74],
      [122, 18],
    ]);
  },
  setzling: (p) => {
    p.path(
      [
        [48, 74],
        [112, 74],
        [102, 114],
        [58, 114],
      ],
      p.fill(3, 0.45),
      true,
    );
    p.path([
      [80, 74],
      [80, 30],
    ]);
    p.oval(64, 38, 16, 9, p.fill(2));
    p.oval(97, 28, 17, 9, p.fill(2));
  },
  gartenschere: (p) => {
    p.path(
      [
        [66, 60],
        [18, 26],
        [24, 14],
        [84, 52],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [66, 56],
        [14, 76],
        [20, 90],
        [84, 68],
      ],
      p.grey,
      true,
    );
    p.path(
      [
        [80, 50],
        [146, 26],
        [152, 40],
        [86, 66],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.path(
      [
        [80, 58],
        [146, 96],
        [138, 108],
        [76, 70],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.disc(78, 60, 6, p.grey);
  },
  blatt: (p) => {
    p.path(
      [
        [24, 100],
        [40, 44],
        [84, 18],
        [136, 16],
        [130, 66],
        [98, 100],
        [50, 104],
      ],
      p.fill(2),
      true,
    );
    p.path([
      [14, 112],
      [120, 28],
    ]);
    p.path([
      [60, 74],
      [58, 48],
    ]);
    p.path([
      [60, 74],
      [90, 84],
    ]);
  },
  wurzelwerk: (p) => {
    p.disc(80, 30, 26, p.fill(2));
    p.box(73, 52, 14, 28, 2, p.fill(3, 0.5));
    p.path([
      [8, 80],
      [152, 80],
    ]);
    p.path([
      [80, 80],
      [80, 114],
    ]);
    p.path([
      [78, 80],
      [44, 96],
      [28, 114],
    ]);
    p.path([
      [82, 80],
      [116, 96],
      [132, 114],
    ]);
  },
  inhaltsverzeichnis: (p) => {
    p.path(
      [
        [80, 24],
        [16, 16],
        [16, 100],
        [80, 108],
        [144, 100],
        [144, 16],
      ],
      p.grey,
      true,
    );
    p.path([
      [80, 24],
      [80, 108],
    ]);
    row(4, (i) =>
      p.path([
        [90 + (i % 2) * 10, 38 + i * 15],
        [134, 34 + i * 15],
      ]),
    );
    row(4, (i) =>
      p.path([
        [26 + (i % 2) * 10, 34 + i * 15],
        [70, 38 + i * 15],
      ]),
    );
  },
  woerterbuch: (p) => {
    p.box(30, 20, 100, 84, 5, p.fill(0, 0.4));
    p.box(38, 26, 86, 72, 3, p.grey);
    row(4, (i) => p.box(122, 30 + i * 17, 14, 13, 2, p.fill(i, 0.5)));
  },
  taschenrechner: (p) => {
    p.box(44, 6, 72, 108, 8, p.grey);
    p.box(52, 14, 56, 20, 3, p.fill(2, 0.3));
    row(12, (i) => p.box(53 + (i % 3) * 19, 42 + Math.floor(i / 3) * 17, 15, 12, 2, p.fill(i % 3 === 2 ? 3 : 0, 0.35)));
  },
  mobile: (p) => {
    p.path([
      [80, 4],
      [80, 22],
    ]);
    p.path([
      [30, 26],
      [80, 22],
      [130, 26],
    ]);
    row(2, (i) => {
      const x = 30 + i * 100;
      p.path([
        [x, 26],
        [x, 52],
      ]);
      p.path([
        [x - 22, 56],
        [x, 52],
        [x + 22, 56],
      ]);
      p.path([
        [x - 22, 56],
        [x - 22, 78],
      ]);
      p.path([
        [x + 22, 56],
        [x + 22, 78],
      ]);
      p.disc(x - 22, 90, 12, p.fill(i * 2, 0.5));
      p.disc(x + 22, 90, 12, p.fill(i * 2 + 1, 0.5));
    });
  },
  pokal: (p) => {
    p.path(
      [
        [50, 12],
        [110, 12],
        [102, 56],
        [88, 70],
        [72, 70],
        [58, 56],
      ],
      p.fill(3),
      true,
    );
    p.path([
      [52, 22],
      [30, 22],
      [34, 44],
      [57, 50],
    ]);
    p.path([
      [108, 22],
      [130, 22],
      [126, 44],
      [103, 50],
    ]);
    p.box(74, 70, 12, 22, 2, p.fill(3));
    p.box(54, 92, 52, 16, 3, p.grey);
  },
  spielkarten: (p) => row(5, (i) => p.box(22 + i * 22, 24 + Math.abs(i - 2) * 6, 40, 62, 4, p.fill(i % 2, 0.35))),
  apfel: (p) => {
    p.disc(66, 66, 34, p.fill(1));
    p.disc(94, 66, 34, p.fill(1));
    p.path([
      [80, 36],
      [86, 12],
    ]);
    p.oval(102, 18, 14, 7, p.fill(2));
  },
  schatztruhe: (p) => {
    p.box(22, 18, 116, 44, 18, p.fill(3, 0.5));
    p.box(22, 54, 116, 52, 4, p.fill(3, 0.35));
    p.box(70, 48, 20, 22, 3, p.fill(1, 0.5));
  },
  buecherregal: (p) => {
    p.box(8, 14, 144, 92, 4, p.grey);
    row(8, (i) => p.box(16 + i * 15 + (i > 4 ? 14 : 0), 30 + (i % 3) * 5, 13, 70 - (i % 3) * 5, 2, p.fill(i % 5, 0.45)));
  },
  karteikasten: (p) => {
    row(5, (i) => p.box(30 + i * 5, 14 + i * 9, 90, 60, 3, p.fill(i % 5, 0.3)));
    p.box(24, 62, 114, 48, 4, p.fill(3, 0.5));
  },
  umzugskisten: (p) => row(3, (i) => p.box(44 + (i % 2) * 6, 78 - i * 34, 66, 32, 3, p.fill(3, 0.45))),
  kettenglieder: (p) => row(4, (i) => p.box(8 + i * 34, i % 2 ? 50 : 42, 44, i % 2 ? 18 : 34, i % 2 ? 9 : 17, p.fill(4, 0.18))),
  matroschka: (p) =>
    row(3, (i) => {
      const [x, h] = [34 + i * 46, 92 - i * 24];
      p.box(x - h * 0.24, 110 - h * 0.62, h * 0.48, h * 0.62, h * 0.2, p.fill(i === 1 ? 3 : 1, 0.5));
      p.disc(x, 110 - h * 0.74, h * 0.2, p.fill(3, 0.4));
    }),
};
