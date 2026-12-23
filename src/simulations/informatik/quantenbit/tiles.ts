/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, wrap, type View } from './common';

export const IMAGES = {
  muenze: 'muenze-kopf.webp',
  zahl: 'muenze-zahl.webp',
  wuerfel: 'spielwuerfel.webp',
  kompass: 'kompass.webp',
  uhr: 'wanduhr.webp',
  brille: 'sonnenbrille.webp',
  schalter: 'lichtschalter.webp',
  kuehlschrank: 'kuehlschrank.webp',
  thermometer: 'thermometer.webp',
  laptop: 'laptop.webp',
  server: 'server.webp',
  lupe: 'lupe.webp',
  schloss: 'zahlenschloss.webp',
  brief: 'briefumschlag.webp',
  labyrinth: 'heckenlabyrinth.webp',
  chip: 'chip.webp',
  luft: 'muenze-im-flug.webp',
  filter: 'polfilter.webp',
  kryostat: 'kryostat.webp',
  quantenchip: 'quantenchip.webp',
  wellen: 'wasserwellen.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift. */
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 6) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(4, wrap(v, caption, w - 4, 12).length) * 15 + 5 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes).
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 180): number {
  const avail = bottom - y;
  if (avail < 62 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 112)));
  const tw = Math.min(260, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ? v.tr(p.caption) : '', tw)));
  const withCaption = avail - capH >= 56;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, p.caption && withCaption ? v.tr(p.caption) : ''));
  return h;
}

/** Foto mit Text daneben, wenn für eine Reihe kein Platz ist. */
export function photoBeside(v: View, r: Rect, key: ImageKey, caption: string): void {
  const pw = Math.min(r.w * 0.38, r.h * 1.3);
  drawTile(v, { x: r.x, y: r.y, w: pw, h: r.h }, key);
  const lines = wrap(v, v.tr(caption), r.w - pw - 8, 12);
  const y = r.y + r.h / 2 - ((lines.length - 1) * 15) / 2 + 4;
  lines.forEach((ln, k) => {
    if (y + k * 15 < r.y + r.h && measure(v, ln, 12) <= r.w) text(v, ln, r.x + pw + 8, y + k * 15, { size: 12, color: v.th.muted });
  });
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

const coin = (p: Pen, x: number, y: number, rx: number, ry: number): void => {
  const g = p.g;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = p.fill(3, 0.45);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(x, y, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
  g.stroke();
};
const rack = (p: Pen, x: number, rows: number): void => {
  p.box(x, 14, 46, 92, 3, p.grey);
  for (let i = 0; i < rows; i++) {
    p.box(x + 5, 20 + i * 14, 36, 9, 1, p.fill(0, 0.25));
    p.disc(x + 36, 24.5 + i * 14, 1.6, p.fill(2, 1));
  }
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  muenze: (p) => coin(p, 80, 60, 40, 40),
  zahl: (p) => {
    coin(p, 80, 60, 40, 40);
    p.path([[72, 46], [88, 46], [72, 76], [88, 76]]);
  },
  wuerfel: (p) => {
    p.box(46, 34, 58, 58, 9, p.fill(1, 0.35));
    for (const [x, y] of [[60, 48], [90, 78], [75, 63], [90, 48], [60, 78]] as const) p.disc(x, y, 4, p.grey);
  },
  kompass: (p) => {
    p.disc(80, 62, 46, p.grey);
    p.disc(80, 62, 36, p.fill(3, 0.2));
    p.path([[80, 30], [88, 62], [72, 62]], p.fill(1, 0.8), true);
    p.path([[80, 94], [88, 62], [72, 62]], p.grey, true);
  },
  uhr: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.path([[80, 60], [80, 28]]);
    p.path([[80, 60], [104, 70]]);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.path([[80 + Math.cos(a) * 39, 60 + Math.sin(a) * 39], [80 + Math.cos(a) * 43, 60 + Math.sin(a) * 43]]);
    }
  },
  brille: (p) => {
    p.box(22, 44, 50, 32, 12, p.fill(4, 0.6));
    p.box(88, 44, 50, 32, 12, p.fill(4, 0.6));
    p.path([[72, 54], [80, 49], [88, 54]]);
    p.path([[22, 52], [8, 40]]);
    p.path([[138, 52], [152, 40]]);
  },
  schalter: (p) => {
    p.box(50, 16, 60, 90, 8, p.grey);
    p.box(66, 32, 28, 56, 6, p.fill(0, 0.3));
    p.path([[66, 60], [94, 60]]);
    p.disc(80, 46, 4);
  },
  kuehlschrank: (p) => {
    p.box(52, 8, 56, 106, 6, p.grey);
    p.path([[52, 46], [108, 46]]);
    p.path([[60, 22], [60, 36]]);
    p.path([[60, 56], [60, 78]]);
  },
  thermometer: (p) => {
    p.box(70, 10, 20, 82, 10, p.grey);
    p.disc(80, 98, 16, p.fill(1, 0.7));
    p.box(76, 44, 8, 54, 4, p.fill(1, 0.7));
    for (let i = 0; i < 6; i++) p.path([[96, 22 + i * 11], [104, 22 + i * 11]]);
  },
  laptop: (p) => {
    p.box(36, 22, 88, 60, 4, p.grey);
    p.box(43, 29, 74, 46, 2, p.fill(0, 0.25));
    p.path([[24, 96], [36, 82], [124, 82], [136, 96]], p.grey, true);
  },
  server: (p) => {
    rack(p, 28, 6);
    rack(p, 86, 6);
  },
  lupe: (p) => {
    p.disc(68, 52, 32, p.fill(0, 0.18));
    p.path([[92, 76], [128, 108]]);
    p.disc(68, 52, 24);
  },
  schloss: (p) => {
    p.box(40, 52, 80, 56, 8, p.fill(3, 0.35));
    p.path([[58, 52], [58, 28], [68, 18], [92, 18], [102, 28], [102, 52]]);
    for (let i = 0; i < 4; i++) p.box(50 + i * 16, 68, 12, 24, 2, p.grey);
  },
  brief: (p) => {
    p.box(24, 28, 112, 70, 4, p.grey);
    p.path([[24, 30], [80, 70], [136, 30]]);
    p.path([[24, 96], [62, 58]]);
    p.path([[136, 96], [98, 58]]);
  },
  labyrinth: (p) => {
    p.box(30, 12, 100, 96, 2, p.fill(2, 0.2));
    p.path([[30, 36], [100, 36]]);
    p.path([[52, 60], [130, 60]]);
    p.path([[30, 84], [106, 84]]);
    p.path([[80, 60], [80, 84]]);
  },
  chip: (p) => {
    p.box(36, 36, 88, 48, 4, p.grey);
    p.disc(46, 46, 3);
    for (let i = 0; i < 7; i++) {
      p.path([[44 + i * 12, 36], [44 + i * 12, 24]]);
      p.path([[44 + i * 12, 84], [44 + i * 12, 96]]);
    }
  },
  luft: (p) => {
    coin(p, 80, 48, 34, 16);
    p.path([[50, 76], [60, 88], [70, 94]]);
    p.path([[110, 76], [100, 88], [90, 94]]);
    p.path([[30, 108], [130, 108]]);
  },
  filter: (p) => {
    for (const [x, c] of [[60, 0], [100, 4]] as const) {
      p.disc(x, 60, 36, p.fill(c, 0.28));
      for (let i = -2; i <= 2; i++) p.path(c === 0 ? [[x - 26, 60 + i * 11], [x + 26, 60 + i * 11]] : [[x + i * 11, 34], [x + i * 11, 86]]);
    }
  },
  kryostat: (p) => {
    p.box(46, 8, 68, 10, 3, p.fill(3, 0.5));
    for (let i = 0; i < 4; i++) {
      p.path([[62 + i * 3, 18 + i * 24], [62 + i * 3, 36 + i * 24]]);
      p.path([[98 - i * 3, 18 + i * 24], [98 - i * 3, 36 + i * 24]]);
      p.box(50 + i * 6, 36 + i * 24, 60 - i * 12, 6, 2, p.fill(3, 0.5));
    }
  },
  quantenchip: (p) => {
    p.box(38, 18, 84, 84, 6, p.grey);
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 3; k++) {
        p.disc(58 + i * 22, 38 + k * 22, 6, p.fill(4, 0.6));
        if (i < 2) p.path([[64 + i * 22, 38 + k * 22], [74 + i * 22, 38 + k * 22]]);
        if (k < 2) p.path([[58 + i * 22, 44 + k * 22], [58 + i * 22, 54 + k * 22]]);
      }
  },
  wellen: (p) => {
    for (const x of [56, 104]) for (let r = 10; r <= 46; r += 12) p.disc(x, 60, r);
    p.disc(56, 60, 4, p.fill(0, 1));
    p.disc(104, 60, 4, p.fill(0, 1));
  },
};
