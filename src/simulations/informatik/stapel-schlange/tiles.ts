/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  tellerstapel: 'tellerstapel.webp',
  untersetzer: 'untersetzer-stapel.webp',
  notizblock: 'notizblock.webp',
  tennisballroehre: 'tennisballroehre.webp',
  kassenband: 'kassenband.webp',
  autoschlange: 'autoschlange.webp',
  nummernspender: 'nummernspender.webp',
  rangiergleis: 'rangiergleis.webp',
  gueterzug: 'gueterzug.webp',
  matroschka: 'matroschka.webp',
  holzklammern: 'holzklammern.webp',
  radiergummi: 'radiergummi.webp',
  zauberwuerfel: 'zauberwuerfel.webp',
  drucker: 'drucker.webp',
  karussell: 'karussell.webp',
  kettenglieder: 'kettenglieder.webp',
  umzugskisten: 'umzugskisten.webp',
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
  gueterzug: (p) => {
    row(3, (i) => {
      const x = 6 + i * 51;
      p.box(x, 40, 44, 34, 3, p.fill(i, 0.45));
      p.disc(x + 10, 80, 7, p.grey);
      p.disc(x + 34, 80, 7, p.grey);
      if (i < 2)
        p.path([
          [x + 44, 68],
          [x + 51, 68],
        ]);
    });
    p.path([
      [2, 88],
      [158, 88],
    ]);
  },
  kettenglieder: (p) => row(4, (i) => p.box(8 + i * 34, i % 2 ? 50 : 42, 44, i % 2 ? 18 : 34, i % 2 ? 9 : 17, p.fill(4, 0.18))),
  tellerstapel: (p) => row(6, (i) => p.oval(80, 98 - i * 13, 58, 13, p.fill(0, 0.18 + i * 0.05))),
  untersetzer: (p) => row(7, (i) => p.box(34, 94 - i * 13, 92, 11, 3, p.fill(i % 5, 0.45))),
  notizblock: (p) => {
    row(4, (i) => p.box(38 - i * 3, 30 - i * 5, 84, 78, 3, p.fill(3, 0.3)));
    row(3, (i) =>
      p.path([
        [42, 38 + i * 18],
        [98, 38 + i * 18],
      ]),
    );
  },
  tennisballroehre: (p) => {
    p.box(56, 6, 48, 108, 8, p.grey);
    row(3, (i) => p.disc(80, 92 - i * 35, 17, p.fill(2, 0.5)));
  },
  kassenband: (p) => {
    p.box(6, 74, 148, 18, 9, p.grey);
    p.box(20, 44, 24, 30, 3, p.fill(1, 0.5));
    p.disc(66, 60, 14, p.fill(2, 0.5));
    p.box(92, 34, 16, 40, 5, p.fill(0, 0.5));
    p.box(120, 50, 26, 24, 3, p.fill(3, 0.5));
  },
  autoschlange: (p) =>
    row(4, (i) => {
      const x = 6 + i * 38;
      p.box(x + 7, 46, 20, 16, 5, p.fill(i, 0.25));
      p.box(x, 58, 34, 18, 5, p.fill(i, 0.5));
      p.disc(x + 8, 78, 5, p.grey);
      p.disc(x + 26, 78, 5, p.grey);
    }),
  nummernspender: (p) => {
    p.disc(80, 46, 38, p.fill(1, 0.5));
    p.disc(80, 46, 16, p.grey);
    p.box(64, 78, 32, 34, 2, p.fill(3, 0.35));
  },
  rangiergleis: (p) => {
    p.path([
      [4, 36],
      [156, 36],
    ]);
    p.path([
      [80, 36],
      [96, 60],
      [96, 114],
    ]);
    p.box(10, 14, 28, 20, 3, p.fill(2, 0.5));
    p.box(122, 14, 28, 20, 3, p.fill(0, 0.5));
    p.box(84, 62, 24, 22, 3, p.fill(3, 0.5));
    p.box(84, 88, 24, 22, 3, p.fill(1, 0.5));
  },
  matroschka: (p) =>
    row(3, (i) => {
      const [x, h] = [34 + i * 46, 92 - i * 24];
      p.box(x - h * 0.24, 110 - h * 0.62, h * 0.48, h * 0.62, h * 0.2, p.fill(i === 1 ? 3 : 1, 0.5));
      p.disc(x, 110 - h * 0.74, h * 0.2, p.fill(3, 0.4));
    }),
  holzklammern: (p) => {
    row(3, (i) => {
      const a = 14 + i * 20;
      const w = 7;
      p.path([
        [a + w, 20 + i * 8],
        [a, 20 + i * 8],
        [a, 100 - i * 8],
        [a + w, 100 - i * 8],
      ]);
      p.path([
        [160 - a - w, 20 + i * 8],
        [160 - a, 20 + i * 8],
        [160 - a, 100 - i * 8],
        [160 - a - w, 100 - i * 8],
      ]);
    });
    p.disc(80, 60, 9, p.fill(1, 0.5));
  },
  radiergummi: (p) => {
    p.box(36, 40, 88, 42, 7, p.fill(1, 0.35));
    p.box(36, 40, 40, 42, 7, p.fill(0, 0.5));
    p.path([
      [20, 98],
      [140, 98],
    ]);
  },
  zauberwuerfel: (p) => row(9, (i) => p.box(38 + (i % 3) * 29, 18 + Math.floor(i / 3) * 29, 26, 26, 4, p.fill((i * 2) % 5, 0.55))),
  drucker: (p) => {
    p.box(50, 8, 60, 34, 2, p.fill(3, 0.2));
    p.box(22, 40, 116, 42, 7, p.fill(0, 0.35));
    p.box(44, 70, 72, 40, 2, p.grey);
    p.disc(124, 52, 4, p.fill(2, 0.8));
  },
  karussell: (p) => {
    p.disc(80, 60, 50, p.grey);
    row(6, (i) => p.disc(80 + 36 * Math.cos((i * Math.PI) / 3), 60 + 36 * Math.sin((i * Math.PI) / 3), 11, p.fill(i % 5, 0.5)));
    p.disc(80, 60, 8, p.fill(3, 0.6));
  },
  umzugskisten: (p) => row(3, (i) => p.box(44 + (i % 2) * 6, 78 - i * 34, 66, 32, 3, p.fill(3, 0.45))),
};
