/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „rsa“). Fehlt ein Foto,
 * zeichnet die Kachel die Ersatzgrafik. Zahlen, Tabellen, Schlüssel und
 * Namensschilder sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  schloesser: 'offene-schloesser.webp',
  paket: 'kiste-mit-schloss.webp',
  briefkasten: 'briefkasten.webp',
  bund: 'schluesselbund-gross.webp',
  siegel: 'siegelstempel.webp',
  zahnraeder: 'zahnraeder.webp',
  zahlenschloss: 'zahlenschloss.webp',
  brief: 'brief-siegel.webp',
  lupe: 'lupe.webp',
  rechner: 'taschenrechner.webp',
  tresor: 'tresor.webp',
  fueller: 'fueller-urkunde.webp',
  server: 'serverschrank.webp',
  kryostat: 'kryostat.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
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
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  schloesser: (p) => {
    [
      [40, 66, -0.15],
      [82, 54, 0.1],
      [122, 70, 0.2],
    ].forEach(([x, y, a]) => {
      p.g.save();
      p.g.translate(x!, y!);
      p.g.rotate(a!);
      p.g.save();
      p.g.lineWidth = 5;
      p.g.beginPath();
      p.g.moveTo(-11, 0);
      p.g.lineTo(-11, -14);
      p.g.arc(0, -16, 11, Math.PI, -0.2);
      p.g.stroke();
      p.g.restore();
      p.box(-18, 0, 36, 30, 4, p.fill(3, 0.45));
      p.disc(0, 12, 3.5, p.grey);
      p.path([
        [0, 15],
        [0, 22],
      ]);
      p.g.restore();
    });
  },

  paket: (p) => {
    p.box(24, 38, 112, 66, 5, p.fill(3, 0.22));
    p.path([
      [24, 58],
      [136, 58],
    ]);
    p.path([
      [40, 38],
      [40, 104],
    ]);
    p.path([
      [120, 38],
      [120, 104],
    ]);
    p.g.save();
    p.g.lineWidth = 4;
    p.g.beginPath();
    p.g.arc(80, 54, 9, Math.PI, 0);
    p.g.stroke();
    p.g.restore();
    p.box(66, 54, 28, 24, 3, p.fill(3, 0.6));
    p.disc(80, 64, 3, p.grey);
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

  bund: (p) => {
    p.g.save();
    p.g.lineWidth = 5;
    p.disc(80, 32, 21);
    p.g.restore();
    for (let i = 0; i < 9; i++) {
      const a = 0.1 + (i * (Math.PI - 0.2)) / 8;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [80 + 23 * dx, 32 + 23 * dy];
      p.g.save();
      p.g.lineWidth = 4;
      p.g.strokeStyle = p.fill(2, 0.7);
      p.path([
        [x, y],
        [x + 42 * dx, y + 42 * dy],
      ]);
      p.path([
        [x + 36 * dx, y + 36 * dy],
        [x + 36 * dx - 7 * dy, y + 36 * dy + 7 * dx],
      ]);
      p.g.restore();
      p.disc(x + 5 * dx, y + 5 * dy, 6, p.fill(2, 0.4));
    }
  },

  siegel: (p) => {
    // Siegelwachs mit Stempel daneben
    p.box(10, 62, 92, 44, 3, p.grey);
    p.disc(56, 78, 18, p.fill(1, 0.7));
    p.disc(56, 78, 11);
    p.path([
      [50, 78],
      [55, 83],
      [63, 73],
    ]);
    p.box(112, 20, 18, 46, 7, p.fill(3, 0.5));
    p.box(104, 66, 34, 14, 3, p.fill(3, 0.3));
    p.disc(121, 16, 10, p.fill(3, 0.5));
  },

  zahnraeder: (p) => {
    for (const [x, y, r, k] of [
      [58, 66, 30, 0],
      [108, 46, 22, 3],
    ] as const) {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        p.disc(x + (r + 3) * Math.cos(a), y + (r + 3) * Math.sin(a), 6, p.fill(k, 0.45));
      }
      p.disc(x, y, r, p.fill(k, 0.45));
      p.disc(x, y, r / 3, p.grey);
    }
  },
  zahlenschloss: (p) => {
    p.g.save();
    p.g.lineWidth = 8;
    p.g.beginPath();
    p.g.arc(80, 48, 28, Math.PI, 0);
    p.g.stroke();
    p.g.restore();
    p.box(36, 46, 88, 62, 9, p.fill(3, 0.4));
    ['3', '7', '1'].forEach((d, i) => {
      p.box(46 + i * 24, 62, 20, 30, 3, p.grey);
      p.label(d, 56 + i * 24, 77, 16);
    });
  },
  brief: (p) => {
    p.box(18, 28, 124, 76, 5, p.grey);
    p.path([
      [18, 30],
      [80, 74],
      [142, 30],
    ]);
    p.disc(80, 72, 14, p.fill(1, 0.7));
  },
  lupe: (p) => {
    p.disc(66, 52, 34, p.fill(0, 0.18));
    p.g.save();
    p.g.lineWidth = 10;
    p.path([
      [92, 78],
      [132, 108],
    ]);
    p.g.restore();
    p.label('p·q', 66, 53, 18);
  },
  rechner: (p) => {
    p.box(42, 6, 76, 108, 9, p.grey);
    p.box(50, 14, 60, 24, 3, p.fill(2, 0.35));
    for (let i = 0; i < 16; i++) p.box(50 + (i % 4) * 16, 46 + Math.floor(i / 4) * 16, 12, 11, 2, i % 4 === 3 ? p.fill(3, 0.5) : p.fill(0, 0.2));
  },
  tresor: (p) => {
    p.box(30, 12, 100, 90, 7, p.fill(0, 0.3));
    p.box(40, 22, 80, 70, 4, p.grey);
    p.disc(72, 57, 18, p.fill(3, 0.4));
    p.disc(72, 57, 5);
    p.path([
      [104, 42],
      [104, 74],
    ]);
    p.box(40, 102, 12, 10, 2, p.grey);
    p.box(108, 102, 12, 10, 2, p.grey);
  },
  fueller: (p) => {
    p.box(20, 10, 90, 100, 4, p.grey);
    for (const y of [28, 40, 52]) p.path([
      [32, y],
      [98, y],
    ]);
    p.g.beginPath();
    p.g.moveTo(34, 84);
    p.g.bezierCurveTo(48, 62, 54, 108, 66, 80);
    p.g.bezierCurveTo(70, 72, 78, 88, 88, 80);
    p.g.stroke();
    p.path([
      [90, 80],
      [134, 30],
      [146, 40],
      [104, 90],
    ], p.fill(4, 0.5), true);
    p.path([
      [90, 80],
      [88, 96],
      [104, 90],
    ], p.fill(3, 0.6), true);
  },
  server: (p) => {
    p.box(44, 6, 72, 108, 5, p.grey);
    for (let i = 0; i < 5; i++) {
      p.box(52, 14 + i * 19, 56, 15, 2, p.fill(0, 0.3));
      p.disc(60, 21.5 + i * 19, 2.5, p.fill(2, 0.9));
      p.path([
        [72, 21.5 + i * 19],
        [100, 21.5 + i * 19],
      ]);
    }
  },
  kryostat: (p) => {
    for (const [y, w] of [
      [12, 100],
      [36, 76],
      [60, 56],
      [84, 36],
    ] as const) p.box(80 - w / 2, y, w, 8, 3, p.fill(3, 0.6));
    for (const x of [62, 80, 98]) p.path([
      [x, 20],
      [x, 84],
    ]);
    p.box(70, 96, 20, 14, 3, p.fill(0, 0.4));
  },
};
