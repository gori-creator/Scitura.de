/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „hashwert-signatur“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Texte, Hashwerte, Bits,
 * Zertifikate und Tabellen sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  mixer: 'mixer.webp',
  wolf: 'fleischwolf.webp',
  finger: 'fingerabdruck.webp',
  fueller: 'fuellfederhalter.webp',
  urkunde: 'urkunde.webp',
  salz: 'salzstreuer.webp',
  torte: 'torte.webp',
  kartei: 'karteikasten.webp',
  siegel: 'siegelstempel.webp',
  briefsiegel: 'brief-siegel.webp',
  stempel: 'stempel.webp',
  ausweis: 'ausweiskarte.webp',
  paket: 'paket.webp',
  zahlen: 'zahlenschloss.webp',
  lupe: 'lupe.webp',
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

const envelope = (p: Pen) => {
  p.box(16, 24, 128, 76, 6, p.fill(3, 0.18));
  p.path([[16, 26], [80, 70], [144, 26]]);
};

const seal = (p: Pen, x: number, y: number) => {
  p.disc(x, y, 18, p.fill(1, 0.7));
  p.disc(x, y, 11);
  p.path([[x - 6, y], [x - 1, y + 5], [x + 7, y - 5]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  mixer: (p) => {
    p.path([[48, 14], [112, 14], [100, 74], [60, 74]], p.fill(0, 0.2), true);
    p.path([[112, 24], [128, 28], [124, 52], [106, 56]]);
    p.box(52, 6, 56, 10, 3, p.grey);
    p.path([[70, 66], [90, 58]]);
    p.path([[70, 58], [90, 66]]);
    p.box(46, 74, 68, 36, 7, p.fill(4, 0.35));
    p.disc(80, 92, 8, p.grey);
  },
  wolf: (p) => {
    p.box(30, 46, 82, 36, 12, p.fill(0, 0.25));
    p.path([[52, 46], [40, 16], [100, 16], [88, 46]], p.grey, true);
    p.disc(118, 64, 22, p.fill(4, 0.35));
    for (let i = 0; i < 5; i++) p.path([[138, 52 + i * 6], [154, 52 + i * 7]]);
    p.path([[30, 64], [12, 64], [12, 36]]);
    p.disc(12, 30, 7, p.fill(3, 0.5));
    p.box(58, 82, 26, 28, 3, p.grey);
  },
  finger: (p) => {
    for (let i = 0; i < 6; i++) {
      p.g.beginPath();
      p.g.ellipse(80, 62, 10 + i * 8, 14 + i * 8, 0, i % 2 ? 0.5 : 0, Math.PI * (i % 2 ? 2.3 : 1.85));
      p.g.stroke();
    }
    p.disc(80, 62, 3, p.fill(0, 0.6));
  },
  fueller: (p) => {
    p.g.save();
    p.g.translate(80, 62);
    p.g.rotate(-0.6);
    p.box(-20, -9, 76, 18, 9, p.fill(0, 0.4));
    p.path([[-20, -9], [-50, -4], [-64, 0], [-50, 4], [-20, 9]], p.fill(3, 0.5), true);
    p.path([[-64, 0], [-40, 0]]);
    p.g.restore();
    p.path([[24, 108], [50, 102], [70, 110], [96, 104]]);
  },
  urkunde: (p) => {
    p.box(26, 8, 108, 104, 4, p.fill(3, 0.16));
    for (const [y, w] of [[26, 68], [42, 80], [54, 74], [66, 60]] as const) p.path([[80 - w / 2, y], [80 + w / 2, y]]);
    seal(p, 104, 90);
  },
  salz: (p) => {
    p.path([[58, 40], [102, 40], [112, 108], [48, 108]], p.fill(0, 0.2), true);
    p.box(56, 18, 48, 22, 8, p.grey);
    for (const x of [68, 80, 92]) p.disc(x, 28, 2.5, p.fill(0, 0.8));
    for (const [x, y] of [[66, 82], [78, 94], [90, 78], [96, 96], [70, 100]] as const) p.disc(x, y, 3, p.grey);
  },
  torte: (p) => {
    p.box(30, 58, 100, 48, 6, p.fill(1, 0.3));
    p.path([[30, 76], [46, 84], [62, 76], [80, 84], [98, 76], [114, 84], [130, 76]]);
    for (const x of [52, 80, 108]) {
      p.box(x - 3, 34, 6, 24, 1, p.fill(0, 0.5));
      p.disc(x, 26, 5, p.fill(3, 0.8));
    }
  },
  kartei: (p) => {
    p.box(20, 40, 120, 68, 5, p.fill(3, 0.25));
    for (let i = 0; i < 4; i++) p.box(30 + i * 9, 18 + i * 8, 86, 34, 2, p.grey);
    p.box(20, 64, 120, 44, 5, p.fill(3, 0.45));
    p.box(62, 78, 36, 10, 3, p.grey);
  },
  siegel: (p) => {
    p.box(10, 62, 92, 44, 3, p.grey);
    seal(p, 56, 78);
    p.box(112, 20, 18, 46, 7, p.fill(3, 0.5));
    p.box(104, 66, 34, 14, 3, p.fill(3, 0.3));
    p.disc(121, 16, 10, p.fill(3, 0.5));
  },
  briefsiegel: (p) => {
    envelope(p);
    seal(p, 80, 70);
  },
  stempel: (p) => {
    p.disc(62, 24, 16, p.fill(3, 0.5));
    p.box(52, 36, 20, 34, 6, p.fill(3, 0.5));
    p.box(34, 70, 56, 18, 3, p.fill(3, 0.3));
    p.box(96, 74, 52, 34, 3, p.grey);
    p.path([[108, 92], [118, 100], [136, 82]]);
  },
  ausweis: (p) => {
    p.box(12, 22, 136, 80, 8, p.fill(4, 0.18));
    p.box(22, 38, 38, 48, 3, p.grey);
    p.disc(41, 54, 9, p.fill(3, 0.4));
    p.g.beginPath();
    p.g.arc(41, 84, 15, Math.PI, 0);
    p.g.stroke();
    for (const [y, w] of [[44, 66], [56, 50], [68, 58]] as const) p.path([[70, y], [70 + w, y]]);
    seal(p, 122, 86);
  },
  paket: (p) => {
    p.box(22, 30, 116, 76, 4, p.fill(3, 0.3));
    p.path([[22, 50], [138, 50]]);
    p.box(84, 60, 40, 24, 2, p.grey);
  },
  zahlen: (p) => {
    p.g.beginPath();
    p.g.moveTo(60, 56);
    p.g.lineTo(60, 36);
    p.g.arc(80, 36, 20, Math.PI, 0);
    p.g.lineTo(100, 56);
    p.g.stroke();
    p.box(42, 56, 76, 54, 8, p.fill(3, 0.4));
    for (let i = 0; i < 4; i++) p.box(50 + i * 16, 70, 12, 24, 2, p.grey);
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.14));
    p.path([[94, 78], [134, 112]]);
    p.path([[54, 44], [64, 36]]);
  },
};
