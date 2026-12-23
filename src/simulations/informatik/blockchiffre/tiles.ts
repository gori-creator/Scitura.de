/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  karten: 'kartenfaecher.webp',
  stempel: 'stempel.webp',
  mixer: 'mixer.webp',
  teig: 'teig-kneten.webp',
  zahlenschloss: 'zahlenschloss.webp',
  tresor: 'tresor.webp',
  stick: 'usb-stick.webp',
  festplatte: 'festplatte.webp',
  laptop: 'laptop.webp',
  puzzle: 'puzzle.webp',
  schluessel: 'schluesselbund.webp',
  siegel: 'siegel.webp',
  brief: 'brief-siegel.webp',
  lupe: 'lupe.webp',
  uhr: 'stoppuhr.webp',
  wuerfel: 'spielwuerfel.webp',
  bausteine: 'bausteine.webp',
  chip: 'chipkarte.webp',
  kiste: 'kiste-mit-schloss.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  caption: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, { size: 12 }).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 4) / img.naturalWidth, (pic.h - 4) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes). Gibt die Höhe zurück.
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 190): number {
  const h = Math.min(maxH, bottom - y);
  if (h < 80 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 114)));
  const tw = Math.min(260, (w - (n - 1) * 8) / n);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  list.slice(0, n).forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, h > 100 ? v.tr(p.caption) : ''));
  return h;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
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
  g.strokeStyle = withAlpha(th.text, 0.6);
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
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const key = (p: Pen, x: number, y: number, c: number): void => {
  p.disc(x, y, 14, p.fill(c, 0.6));
  p.disc(x, y, 5);
  p.path([[x + 14, y], [x + 62, y], [x + 62, y + 12]]);
  p.path([[x + 48, y], [x + 48, y + 9]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  karten: (p) => {
    for (let i = 0; i < 4; i++) {
      const x = 28 + i * 24;
      p.box(x, 26 + Math.abs(i - 1.5) * 8, 40, 64, 5, p.fill(i, 0.45));
      p.disc(x + 12, 42 + Math.abs(i - 1.5) * 8, 5, p.grey);
    }
  },
  stempel: (p) => {
    p.disc(80, 26, 16, p.fill(3, 0.6));
    p.path([[72, 40], [88, 40], [92, 68], [68, 68]], p.grey, true);
    p.box(46, 68, 68, 18, 4, p.fill(0, 0.5));
    p.box(40, 100, 80, 8, 2, p.fill(1, 0.4));
  },
  mixer: (p) => {
    p.path([[54, 20], [106, 20], [96, 78], [64, 78]], p.fill(0, 0.3), true);
    p.box(56, 78, 48, 28, 6, p.grey);
    p.disc(80, 92, 6, p.fill(1, 0.7));
    p.path([[68, 64], [92, 54]]);
    p.path([[68, 54], [92, 64]]);
  },
  teig: (p) => {
    p.box(18, 92, 124, 12, 4, p.grey);
    p.path([[32, 92], [38, 62], [62, 46], [92, 52], [122, 66], [128, 92]], p.fill(3, 0.45), true);
    p.path([[50, 74], [78, 62], [102, 76]]);
  },
  zahlenschloss: (p) => {
    p.path([[58, 56], [58, 30], [66, 20], [94, 20], [102, 30], [102, 56]]);
    p.box(44, 52, 72, 52, 8, p.fill(3, 0.5));
    for (let i = 0; i < 4; i++) p.box(52 + i * 15, 68, 11, 22, 2, p.grey);
  },
  tresor: (p) => {
    p.box(30, 18, 100, 84, 6, p.grey);
    p.box(40, 28, 80, 64, 3, p.fill(0, 0.3));
    p.disc(72, 60, 14, p.fill(3, 0.6));
    p.path([[72, 46], [72, 74]]);
    p.path([[58, 60], [86, 60]]);
    p.path([[104, 46], [104, 74]]);
  },
  stick: (p) => {
    p.box(30, 46, 74, 30, 6, p.fill(0, 0.5));
    p.box(104, 50, 26, 22, 2, p.grey);
    p.box(112, 55, 6, 4, 0);
    p.box(112, 63, 6, 4, 0);
  },
  festplatte: (p) => {
    p.box(36, 14, 88, 92, 6, p.grey);
    p.disc(80, 52, 32, p.fill(0, 0.3));
    p.disc(80, 52, 6, p.fill(3, 0.7));
    p.path([[108, 96], [88, 66]]);
    p.disc(108, 96, 6, p.fill(1, 0.6));
  },
  laptop: (p) => {
    p.box(36, 22, 88, 60, 5, p.fill(0, 0.3));
    p.path([[22, 100], [36, 82], [124, 82], [138, 100]], p.grey, true);
  },
  puzzle: (p) => {
    for (const [x, y, c] of [[34, 24, 0], [82, 24, 1], [34, 68, 2], [82, 68, 0]] as const) {
      p.box(x, y, 44, 40, 4, p.fill(c, 0.4));
      p.disc(x + 44, y + 20, 7, p.fill(c, 0.6));
    }
  },
  schluessel: (p) => {
    key(p, 46, 40, 3);
    key(p, 56, 80, 0);
  },
  siegel: (p) => {
    p.disc(80, 62, 38, p.fill(1, 0.45));
    p.disc(80, 62, 24);
    p.path([[68, 62], [77, 72], [94, 52]]);
  },
  brief: (p) => {
    p.box(24, 30, 112, 70, 4, p.grey);
    p.path([[24, 32], [80, 70], [136, 32]]);
    p.disc(80, 72, 12, p.fill(1, 0.7));
  },
  lupe: (p) => {
    p.disc(68, 52, 32, p.fill(0, 0.25));
    p.path([[92, 76], [128, 108]]);
  },
  uhr: (p) => {
    p.disc(80, 64, 40, p.grey);
    p.box(72, 10, 16, 12, 3, p.fill(3, 0.6));
    p.path([[80, 64], [80, 34]]);
    p.path([[80, 64], [102, 74]]);
  },
  wuerfel: (p) => {
    for (const [x, y, c] of [[28, 44, 0], [86, 34, 1]] as const) {
      p.box(x, y, 46, 46, 9, p.fill(c, 0.45));
      for (const [a, b] of [[13, 13], [23, 23], [33, 33]] as const) p.disc(x + a, y + b, 3.5, p.grey);
    }
  },
  bausteine: (p) => {
    for (const [x, y, c] of [[30, 74, 0], [78, 74, 1], [54, 46, 2]] as const) {
      p.box(x, y, 48, 28, 3, p.fill(c, 0.55));
      p.box(x + 8, y - 6, 12, 6, 1, p.fill(c, 0.55));
      p.box(x + 28, y - 6, 12, 6, 1, p.fill(c, 0.55));
    }
  },
  chip: (p) => {
    p.box(22, 28, 116, 74, 9, p.fill(0, 0.3));
    p.box(36, 50, 32, 26, 4, p.fill(3, 0.75));
    p.path([[36, 63], [68, 63]]);
    p.path([[52, 50], [52, 76]]);
    p.path([[84, 82], [124, 82]]);
  },
  kiste: (p) => {
    p.box(28, 44, 104, 58, 5, p.fill(3, 0.4));
    p.path([[28, 44], [38, 26], [122, 26], [132, 44]], p.fill(3, 0.6), true);
    p.path([[72, 66], [72, 54], [88, 54], [88, 66]]);
    p.box(68, 66, 24, 20, 3, p.grey);
  },
};
