/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  eisbecher: 'eisbecher.webp',
  eistuete: 'eistuete.webp',
  thermometer: 'thermometer.webp',
  sonnenblume: 'sonnenblume.webp',
  lineal: 'lineal.webp',
  fahrrad: 'fahrrad.webp',
  heizkoerper: 'heizkoerper.webp',
  giesskanne: 'giesskanne.webp',
  sonnenbrille: 'sonnenbrille.webp',
  sonne: 'sonne.webp',
  berg: 'berg.webp',
  kompass: 'kompass.webp',
  taschenrechner: 'taschenrechner.webp',
  laptop: 'laptop.webp',
  turnschuh: 'turnschuh.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

const isImage = (key: string): key is ImageKey => key in IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: string, caption = ''): void {
  if (!isImage(key) || r.w < 30 || r.h < 26) return;
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  // Dunkel heller, damit dunkle Gegenstände (Fahrrad, Brille) erkennbar bleiben
  g.fillStyle = withAlpha(th.text, th.dark ? 0.3 : 0.035);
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

/** Mehrere Kacheln nebeneinander; bei zu wenig Platz entfällt die Reihe. */
export function photos(v: View, r: Rect, keys: readonly string[], maxH = 170): number {
  const h = Math.min(maxH, r.h);
  if (h < 60 || r.w < 80 || !keys.length) return 0;
  const n = Math.min(keys.length, Math.max(1, Math.floor((r.w + 8) / 100)));
  const tw = Math.min(260, (r.w - (n - 1) * 8) / n);
  const start = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  keys.slice(0, n).forEach((k, i) => drawTile(v, { x: start + i * (tw + 8), y: r.y, w: tw, h }, k));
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

const wheel = (p: Pen, x: number, y: number): void => {
  p.disc(x, y, 27);
  p.disc(x, y, 3, p.grey);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    p.path([
      [x - 25 * Math.cos(a), y - 25 * Math.sin(a)],
      [x + 25 * Math.cos(a), y + 25 * Math.sin(a)],
    ]);
  }
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  eisbecher: (p) => {
    p.disc(62, 50, 19, p.fill(1, 0.6));
    p.disc(98, 50, 19, p.fill(3, 0.6));
    p.disc(80, 32, 19, p.fill(2, 0.6));
    p.path([[36, 62], [124, 62], [104, 92], [56, 92]], p.fill(0, 0.35), true);
    p.box(74, 92, 12, 14, 2, p.grey);
    p.box(56, 106, 48, 7, 3, p.grey);
  },
  eistuete: (p) => {
    p.disc(80, 36, 25, p.fill(1, 0.6));
    p.path([[55, 46], [105, 46], [80, 112]], p.fill(3, 0.55), true);
    p.path([[64, 68], [92, 58]]);
    p.path([[72, 88], [86, 82]]);
  },
  thermometer: (p) => {
    p.box(72, 10, 16, 84, 8, p.grey);
    p.disc(80, 96, 16, p.fill(1, 0.75));
    p.box(76, 44, 8, 48, 3, p.fill(1, 0.75));
    for (let y = 22; y < 80; y += 12)
      p.path([[90, y], [100, y]]);
  },
  sonnenblume: (p) => {
    p.path([[80, 50], [80, 114]]);
    p.path([[80, 92], [58, 78], [62, 96], [80, 100]], p.fill(2, 0.6), true);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      p.disc(80 + 26 * Math.cos(a), 40 + 26 * Math.sin(a), 9, p.fill(3, 0.75));
    }
    p.disc(80, 40, 18, p.fill(1, 0.5));
  },
  lineal: (p) => {
    p.box(10, 46, 140, 30, 3, p.fill(3, 0.45));
    for (let i = 0; i <= 13; i++)
      p.path([[18 + i * 10, 46], [18 + i * 10, i % 5 ? 54 : 60]]);
  },
  fahrrad: (p) => {
    wheel(p, 40, 80);
    wheel(p, 120, 80);
    p.path([[40, 80], [66, 48], [104, 48], [80, 80], [40, 80]], p.grey, true);
    p.path([[66, 48], [80, 80]]);
    p.path([[120, 80], [100, 34], [112, 30]]);
    p.path([[58, 42], [74, 42]]);
  },
  heizkoerper: (p) => {
    for (let i = 0; i < 7; i++) p.box(24 + i * 16, 30, 13, 70, 6, p.fill(1, 0.3));
    p.path([[14, 40], [24, 40]]);
    p.path([[136, 90], [148, 90]]);
    p.disc(14, 40, 7, p.grey);
  },
  giesskanne: (p) => {
    p.box(58, 44, 56, 60, 8, p.fill(2, 0.45));
    p.path([[58, 76], [20, 44], [14, 52], [58, 92]], p.fill(2, 0.45), true);
    p.path([[72, 44], [78, 24], [106, 24], [112, 44]]);
    for (const [x, y] of [[14, 68], [22, 76], [10, 82]] as const) p.disc(x, y, 2.5, p.fill(0, 0.8));
  },
  sonnenbrille: (p) => {
    p.box(22, 46, 48, 34, 14, p.fill(4, 0.6));
    p.box(90, 46, 48, 34, 14, p.fill(4, 0.6));
    p.path([[70, 56], [90, 56]]);
    p.path([[22, 54], [8, 40]]);
    p.path([[138, 54], [152, 40]]);
  },
  sonne: (p) => {
    p.disc(80, 60, 28, p.fill(3, 0.75));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + 36 * Math.cos(a), 60 + 36 * Math.sin(a)], [80 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)]]);
    }
  },
  berg: (p) => {
    p.path([[10, 106], [56, 40], [78, 68], [104, 20], [150, 106]], p.fill(2, 0.35), true);
    p.path([[92, 42], [104, 20], [118, 46], [104, 40]], p.grey, true);
    p.path([[104, 46], [86, 66], [100, 82], [72, 106]]);
  },
  kompass: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.35));
    p.disc(80, 60, 37, p.grey);
    p.path([[80, 28], [89, 60], [71, 60]], p.fill(1, 0.8), true);
    p.path([[80, 92], [89, 60], [71, 60]], p.fill(0, 0.6), true);
  },
  taschenrechner: (p) => {
    p.box(48, 8, 64, 104, 8, p.grey);
    p.box(56, 18, 48, 20, 3, p.fill(2, 0.4));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) p.box(56 + x * 17, 46 + y * 15, 14, 11, 3, p.fill(x === 2 ? 1 : 0, 0.4));
  },
  laptop: (p) => {
    p.box(34, 22, 92, 62, 6, p.fill(0, 0.35));
    p.path([[34, 86], [126, 86], [146, 100], [14, 100]], p.grey, true);
  },
  turnschuh: (p) => {
    p.path([[18, 66], [42, 46], [68, 62], [128, 76], [142, 90], [18, 90]], p.fill(0, 0.35), true);
    p.box(18, 90, 124, 9, 4, p.grey);
    for (const x of [58, 70, 82])
      p.path([[x, 60], [x - 8, 72]]);
  },
};
