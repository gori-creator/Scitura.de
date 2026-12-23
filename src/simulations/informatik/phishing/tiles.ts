/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „phishing“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Nachrichten, Adressen und
 * Kalender sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  briefkasten: 'briefkasten.webp',
  umschlag: 'briefumschlag.webp',
  paket: 'paket.webp',
  handy: 'handy.webp',
  laptop: 'laptop.webp',
  server: 'server.webp',
  siegel: 'siegelstempel.webp',
  lupe: 'lupe.webp',
  ausweis: 'ausweis.webp',
  bund: 'schluesselbund-gross.webp',
  haustuer: 'haustuer.webp',
  zahlenschloss: 'zahlenschloss.webp',
  angelhaken: 'angelhaken.webp',
  platte: 'externe-festplatte.webp',
  tresor: 'tresor.webp',
  rauchmelder: 'rauchmelder.webp',
  koffer: 'notfallkoffer.webp',
  pinnwand: 'pinnwand.webp',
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
  briefkasten: (p) => {
    p.box(42, 12, 76, 96, 6, p.fill(0, 0.28));
    p.box(54, 26, 52, 9, 2, p.grey);
    p.disc(80, 72, 7, p.grey);
    p.path([[50, 50], [110, 50]]);
  },
  umschlag: (p) => {
    p.box(18, 28, 124, 76, 5, p.grey);
    p.path([[18, 30], [80, 74], [142, 30]]);
  },
  paket: (p) => {
    p.box(24, 38, 112, 66, 5, p.fill(3, 0.22));
    p.path([[24, 58], [136, 58]]);
    p.box(70, 38, 20, 66, 0, p.fill(3, 0.45));
  },
  handy: (p) => {
    p.box(52, 6, 56, 108, 9, p.grey);
    p.box(57, 18, 46, 82, 3, p.fill(0, 0.3));
    p.path([[72, 12], [88, 12]]);
    p.disc(80, 107, 4);
  },
  laptop: (p) => {
    p.box(36, 18, 88, 62, 5, p.grey);
    p.box(43, 25, 74, 48, 2, p.fill(0, 0.3));
    p.path([[18, 98], [36, 82], [124, 82], [142, 98]], p.grey, true);
  },
  server: (p) => {
    p.box(44, 6, 72, 108, 5, p.grey);
    for (let i = 0; i < 5; i++) {
      p.box(52, 14 + i * 19, 56, 15, 2, p.fill(0, 0.3));
      p.disc(60, 21.5 + i * 19, 2.5, p.fill(2, 0.9));
    }
  },
  siegel: (p) => {
    p.box(10, 62, 92, 44, 3, p.grey);
    p.disc(56, 82, 18, p.fill(1, 0.7));
    p.path([[50, 82], [55, 87], [63, 77]]);
    p.box(112, 20, 18, 46, 7, p.fill(3, 0.5));
    p.box(104, 66, 34, 14, 3, p.fill(3, 0.3));
  },
  lupe: (p) => {
    p.disc(66, 52, 34, p.fill(0, 0.18));
    p.g.save();
    p.g.lineWidth = 10;
    p.path([[92, 78], [132, 108]]);
    p.g.restore();
    p.label('a.b', 66, 53, 18);
  },
  ausweis: (p) => {
    p.box(20, 26, 120, 76, 8, p.grey);
    p.disc(52, 56, 12, p.fill(0, 0.4));
    p.box(36, 72, 32, 18, 7, p.fill(0, 0.4));
    for (const y of [48, 62, 76]) p.path([[82, y], [126, y]]);
  },
  bund: (p) => {
    p.g.save();
    p.g.lineWidth = 5;
    p.disc(80, 34, 20);
    p.g.restore();
    for (const [x, y] of [[50, 104], [80, 110], [110, 104]] as const) {
      p.path([[80, 54], [x, y]]);
      p.path([[x, y - 8], [x + 8, y - 6]]);
    }
  },
  haustuer: (p) => {
    p.box(46, 6, 68, 108, 4, p.fill(3, 0.4));
    p.box(56, 18, 48, 34, 3, p.grey);
    p.box(56, 62, 48, 40, 3, p.grey);
    p.disc(100, 62, 4, p.fill(2, 0.9));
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
  angelhaken: (p) => {
    p.g.save();
    p.g.lineWidth = 6;
    p.g.beginPath();
    p.g.moveTo(88, 8);
    p.g.lineTo(88, 74);
    p.g.arc(70, 76, 18, 0, Math.PI, false);
    p.g.lineTo(52, 60);
    p.g.stroke();
    p.g.restore();
    p.path([[52, 60], [62, 72]]);
    p.disc(88, 10, 6, p.grey);
    p.box(96, 70, 40, 20, 10, p.fill(1, 0.45));
    p.disc(126, 77, 2.5, p.grey);
  },
  platte: (p) => {
    p.box(30, 26, 100, 70, 9, p.fill(0, 0.3));
    p.box(40, 36, 80, 36, 3, p.grey);
    p.disc(114, 84, 3.5, p.fill(2, 0.9));
    p.path([[30, 80], [8, 80], [8, 108]]);
  },
  tresor: (p) => {
    p.box(30, 12, 100, 90, 7, p.fill(0, 0.3));
    p.box(40, 22, 80, 70, 4, p.grey);
    p.disc(72, 57, 18, p.fill(3, 0.4));
    p.disc(72, 57, 5);
    p.path([[104, 42], [104, 74]]);
    p.box(40, 102, 12, 10, 2, p.grey);
    p.box(108, 102, 12, 10, 2, p.grey);
  },
  rauchmelder: (p) => {
    p.disc(80, 58, 44, p.grey);
    p.disc(80, 58, 24, p.fill(0, 0.2));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + 30 * Math.cos(a), 58 + 30 * Math.sin(a)], [80 + 39 * Math.cos(a), 58 + 39 * Math.sin(a)]]);
    }
    p.disc(80, 58, 6, p.fill(1, 0.9));
  },
  koffer: (p) => {
    p.box(62, 16, 36, 18, 6);
    p.box(24, 30, 112, 76, 8, p.fill(1, 0.4));
    p.box(72, 50, 16, 40, 2, p.grey);
    p.box(60, 62, 40, 16, 2, p.grey);
  },
  pinnwand: (p) => {
    p.box(14, 10, 132, 100, 5, p.fill(3, 0.3));
    p.box(48, 24, 64, 72, 2, p.grey);
    p.disc(80, 26, 4, p.fill(1, 0.9));
    for (let i = 0; i < 25; i++) if ((i * 7) % 5 < 3) p.box(64 + (i % 5) * 7, 46 + Math.floor(i / 5) * 7, 6, 6, 0, p.fill(0, 0.9));
  },
};
