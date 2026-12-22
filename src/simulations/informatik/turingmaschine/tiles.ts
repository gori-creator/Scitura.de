/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „turingmaschine“). Fehlt
 * ein Foto, zeichnet die Kachel die Ersatzgrafik. Band, Kopf, Tabellen und
 * Diagramme sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  inc: 'zaehlwerk.webp',
  flip: 'kippschalter.webp',
  even: 'sockenpaare.webp',
  add: 'murmeln.webp',
  double: 'dominosteine.webp',
  copy: 'durchschlagblock.webp',
  anbn: 'muenzstapel.webp',
  abc: 'bausteintuerme.webp',
  pal: 'handspiegel.webp',
  pendel: 'metronom.webp',
  rolle: 'papierstreifen.webp',
  stift: 'bleistift-radierer.webp',
  biber: 'biber.webp',
  damm: 'biberdamm.webp',
  werkbank: 'werkzeugkasten.webp',
  uhr: 'stoppuhr.webp',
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
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight) * 0.94;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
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
/* Ersatzgrafiken auf einer Fläche von 160 × 120                       */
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  inc: (p) => {
    p.box(14, 34, 132, 52, 8, p.grey);
    ['0', '1', '9', '9'].forEach((d, i) => {
      p.box(24 + i * 29, 42, 24, 36, 4, p.fill(i === 3 ? 3 : 0, 0.3));
      p.label(d, 36 + i * 29, 61, 20);
    });
    p.path([[146, 46], [154, 60], [146, 74]]);
  },
  flip: (p) => {
    [30, 80, 130].forEach((x, i) => {
      p.box(x - 18, 26, 36, 68, 6, p.grey);
      p.box(x - 10, i % 2 ? 60 : 36, 20, 24, 4, p.fill(i % 2 ? 3 : 2, 0.8));
      p.label(i % 2 ? '0' : '1', x, 108, 14);
    });
  },
  even: (p) => {
    [28, 88].forEach((x, i) => {
      for (const d of [0, 22]) p.path([[x + d, 22], [x + d + 16, 22], [x + d + 16, 72], [x + d + 34, 84], [x + d + 26, 100], [x + d, 84]], p.fill(i ? 4 : 0, 0.55), true);
    });
  },
  add: (p) => {
    for (const x of [24, 46, 68]) p.disc(x, 60, 10, p.fill(0, 0.7));
    p.label('+', 90, 61, 22);
    for (const x of [114, 136]) p.disc(x, 60, 10, p.fill(3, 0.7));
    p.path([[10, 84], [150, 84]]);
  },
  double: (p) => {
    for (const x of [24, 90]) {
      p.box(x, 24, 46, 80, 7, p.fill(3, 0.18));
      p.path([[x + 4, 64], [x + 42, 64]]);
      for (const [a, b] of [[14, 36], [32, 52], [14, 76], [32, 92], [23, 84]] as const) p.disc(x + a, b, 4, p.fill(0, 0.9));
    }
  },
  copy: (p) => {
    p.box(48, 14, 80, 92, 4, p.fill(5, 0.2));
    p.box(30, 24, 80, 92, 4, p.grey);
    for (const y of [44, 58, 72, 86]) p.path([[40, y], [98, y]]);
    p.path([[116, 112], [146, 60], [153, 64], [123, 116]], p.fill(3, 0.6), true);
  },
  anbn: (p) => {
    for (const [x, c] of [[50, 0], [110, 3]] as const)
      for (let i = 0; i < 4; i++) p.box(x - 24, 92 - i * 16, 48, 13, 6, p.fill(c, 0.65));
    p.path([[14, 108], [146, 108]]);
  },
  abc: (p) => {
    for (const [x, c, s] of [[36, 0, 'a'], [80, 4, 'b'], [124, 2, 'c']] as const)
      for (let i = 0; i < 3; i++) {
        p.box(x - 17, 80 - i * 30, 34, 28, 4, p.fill(c, 0.45));
        p.label(s, x, 95 - i * 30, 14);
      }
  },
  pal: (p) => {
    p.disc(80, 50, 36, p.fill(0, 0.18));
    p.disc(80, 50, 29, p.grey);
    p.box(73, 86, 14, 28, 6, p.fill(3, 0.6));
    p.label('a b b a', 80, 51, 15);
  },
  pendel: (p) => {
    p.path([[56, 108], [72, 14], [88, 14], [104, 108]], p.fill(3, 0.35), true);
    p.path([[80, 96], [108, 24]]);
    p.box(94, 42, 18, 12, 3, p.fill(0, 0.85));
    p.disc(80, 96, 6, p.grey);
  },
  rolle: (p) => {
    p.disc(30, 58, 24, p.grey);
    p.disc(30, 58, 8, p.fill(3, 0.6));
    p.box(30, 82, 120, 24, 2, p.fill(5, 0.18));
    for (let i = 1; i < 6; i++) p.path([[30 + i * 20, 82], [30 + i * 20, 106]]);
    for (const [s, x] of [['1', 40], ['0', 60], ['1', 80], ['1', 100]] as const) p.label(s, x, 95, 14);
  },
  stift: (p) => {
    p.path([[20, 96], [28, 74], [112, 20], [126, 40], [42, 94]], p.fill(3, 0.6), true);
    p.path([[28, 74], [42, 94]]);
    p.box(96, 76, 50, 26, 6, p.fill(1, 0.4));
    p.path([[120, 76], [120, 102]]);
  },
  biber: (p) => {
    p.box(96, 80, 56, 24, 10, p.fill(3, 0.35));
    for (const x of [108, 122, 136]) p.path([[x, 82], [x - 8, 102]]);
    p.disc(66, 76, 34, p.fill(3, 0.7));
    p.disc(56, 42, 24, p.fill(3, 0.7));
    p.disc(38, 24, 7, p.fill(3, 0.9));
    p.disc(72, 23, 7, p.fill(3, 0.9));
    for (const x of [47, 65]) p.disc(x, 38, 3, p.fill(0, 1));
    p.disc(56, 50, 5, p.grey);
    p.box(50, 58, 6, 11, 1, p.grey);
    p.box(57, 58, 6, 11, 1, p.grey);
  },
  damm: (p) => {
    p.box(6, 82, 148, 30, 4, p.fill(0, 0.3));
    for (const [x, y, w] of [[20, 72, 70], [66, 66, 76], [30, 56, 72], [62, 46, 62], [44, 36, 56]] as const) p.box(x, y, w, 11, 6, p.fill(3, 0.6));
    for (const x of [18, 60, 108]) p.path([[x, 98], [x + 14, 94], [x + 28, 98]]);
  },
  werkbank: (p) => {
    p.box(24, 52, 112, 54, 6, p.fill(1, 0.4));
    p.path([[56, 52], [56, 34], [104, 34], [104, 52]]);
    p.path([[24, 70], [136, 70]]);
    p.box(70, 62, 20, 16, 3, p.grey);
  },
  uhr: (p) => {
    p.box(72, 8, 16, 12, 3, p.grey);
    p.disc(80, 66, 46, p.grey);
    p.disc(80, 66, 37, p.fill(0, 0.12));
    p.path([[80, 66], [102, 46]]);
    p.disc(80, 66, 4, p.fill(3, 0.9));
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.15));
    p.disc(68, 52, 28);
    p.path([[94, 76], [132, 110], [142, 100], [104, 68]], p.fill(3, 0.6), true);
    p.label('?', 68, 54, 28);
  },
};

function drawFallback(v: View, r: Rect, key: ImageKey): void {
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
  DRAWINGS[key]({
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
