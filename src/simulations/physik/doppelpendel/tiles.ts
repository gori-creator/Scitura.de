/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  kugel: 'pendelkugel.webp',
  stativ: 'stativ.webp',
  gewicht: 'gewicht.webp',
  schaukel: 'schaukel.webp',
  wanduhr: 'wanduhr.webp',
  stoppuhr: 'stoppuhr.webp',
  himmel: 'wolkenhimmel.webp',
  windrad: 'windrad.webp',
  regen: 'regenwolke.webp',
  thermo: 'thermometer.webp',
  laptop: 'laptop.webp',
  server: 'server.webp',
  wuerfel: 'wuerfel.webp',
  muenze: 'muenze-kopf.webp',
  stahl: 'stahlkugel.webp',
  fahrrad: 'fahrrad.webp',
  waage: 'digitalwaage.webp',
  sanduhr: 'sanduhr.webp',
  rad: 'fahrradrad.webp',
  drehpendel: 'drehpendel.webp',
  abakus: 'abakus.webp',
  doppel: 'doppelpendel.webp',
  metronom: 'metronom.webp',
  standuhr: 'standuhr.webp',
  billard: 'billardtisch.webp',
  ballon: 'wetterballon.webp',
  station: 'wetterstation.webp',
  rauch: 'kerzenrauch.webp',
  wirbel: 'wasserwirbel.webp',
  lager: 'kugellager.webp',
  winkel: 'winkelmesser.webp',
  kaninchen: 'kaninchen.webp',
  leuchte: 'gelenkleuchte.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift (höchstens drei Zeilen). */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 2, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 14 + 3 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(24, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = th.dark ? withAlpha(th.text, 0.09) : withAlpha(th.text, 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 13 + k * 14, { size: 12, color: th.muted, align: 'center' }));
}

const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 2, 12).length) * 14 + 3 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`, jedes mit Unterschrift (Schlüssel `c_<bild>`).
 * Am Handy passen mindestens zwei bis drei nebeneinander.
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly ImageKey[], maxW = 190): void {
  const avail = bottom - y;
  if (avail < 56 || w < 90 || !list.length) return;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(maxW, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((k) => captionHeight(v, v.tr(`c_${k}`), tw)));
  const withCaption = avail - capH >= 40;
  const h = Math.min(tw * 0.8 + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((k, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, k, withCaption ? v.tr(`c_${k}`) : ''));
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  curve: (x0: number, x1: number, y: (x: number) => number) => void;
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
    curve: (x0, x1, y) => {
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) {
        if (x === x0) g.moveTo(x, y(x));
        else g.lineTo(x, y(x));
      }
      g.stroke();
    },
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const clock = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.path([[x, y - r * 0.6], [x, y], [x + r * 0.45, y + r * 0.1]]);
};
const stand = (p: Pen): void => {
  p.box(30, 102, 80, 10, 3, p.grey);
  p.path([[48, 102], [48, 12]]);
  p.path([[48, 22], [112, 22]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  kugel: (p) => {
    p.path([[80, 6], [80, 50]]);
    p.disc(80, 80, 30, p.fill(3, 0.6));
    p.disc(70, 70, 7, p.grey);
  },
  stativ: (p) => stand(p),
  gewicht: (p) => {
    p.path([[72, 22], [72, 12], [88, 12], [88, 22]]);
    p.box(62, 22, 36, 12, 4, p.fill(3, 0.5));
    p.box(52, 34, 56, 74, 6, p.fill(3, 0.6));
  },
  schaukel: (p) => {
    p.path([[14, 108], [36, 14], [124, 14], [146, 108]]);
    for (const x of [58, 98]) {
      p.path([[x - 10, 14], [x - 10, 80]]);
      p.path([[x + 10, 14], [x + 10, 80]]);
      p.box(x - 14, 80, 28, 7, 3, p.fill(0, 0.6));
    }
  },
  wanduhr: (p) => clock(p, 80, 60, 46),
  stoppuhr: (p) => {
    p.box(72, 8, 16, 14, 3, p.fill(1, 0.6));
    clock(p, 80, 66, 42);
  },
  himmel: (p) => {
    p.box(10, 16, 140, 88, 6, p.fill(0, 0.25));
    for (const [x, y] of [[50, 50], [110, 70]] as const) {
      p.disc(x, y, 14, p.grey);
      p.disc(x + 16, y + 2, 11, p.grey);
    }
  },
  windrad: (p) => {
    p.path([[76, 108], [80, 46], [84, 108]], p.grey, true);
    for (const a of [-90, 30, 150]) {
      const r = (a * Math.PI) / 180;
      p.path([[80, 46], [80 + 40 * Math.cos(r), 46 + 40 * Math.sin(r)]]);
    }
    p.disc(80, 46, 5, p.grey);
  },
  regen: (p) => {
    p.disc(68, 46, 20, p.grey);
    p.disc(94, 44, 24, p.grey);
    p.box(48, 48, 66, 18, 8, p.grey);
    for (const x of [62, 82, 102]) p.path([[x, 76], [x - 6, 96]]);
  },
  thermo: (p) => {
    p.box(74, 8, 12, 80, 6, p.grey);
    p.disc(80, 96, 14, p.fill(1, 0.8));
    p.box(77, 46, 6, 44, 3, p.fill(1, 0.8));
  },
  laptop: (p) => {
    p.box(36, 20, 88, 60, 4, p.grey);
    p.box(42, 26, 76, 48, 2, p.fill(0, 0.3));
    p.path([[18, 96], [34, 82], [126, 82], [142, 96]], p.grey, true);
  },
  server: (p) => {
    p.box(52, 8, 56, 104, 4, p.grey);
    for (let i = 0; i < 7; i++) p.path([[60, 22 + i * 12], [100, 22 + i * 12]]);
  },
  wuerfel: (p) => {
    p.box(46, 30, 68, 68, 14, p.grey);
    for (const [x, y] of [[62, 46], [80, 64], [98, 82]] as const) p.disc(x, y, 5, p.fill(0, 0.9));
  },
  muenze: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.5));
    p.disc(80, 60, 34);
  },
  stahl: (p) => {
    p.disc(80, 66, 40, p.grey);
    p.disc(66, 52, 9, p.fill(0, 0.3));
  },
  fahrrad: (p) => {
    p.disc(44, 80, 24);
    p.disc(116, 80, 24);
    p.path([[44, 80], [70, 44], [104, 44], [80, 80], [44, 80]]);
    p.path([[116, 80], [100, 34], [112, 30]]);
    p.path([[70, 44], [66, 34], [78, 34]]);
  },
  waage: (p) => {
    p.box(34, 62, 92, 40, 6, p.grey);
    p.box(46, 46, 68, 10, 4, p.grey);
    p.box(58, 72, 44, 18, 2, p.fill(0, 0.4));
  },
  sanduhr: (p) => {
    p.box(48, 8, 64, 8, 2, p.fill(3, 0.6));
    p.box(48, 104, 64, 8, 2, p.fill(3, 0.6));
    p.path([[54, 16], [106, 16], [82, 60], [106, 104], [54, 104], [78, 60]], p.grey, true);
    p.path([[62, 104], [80, 84], [98, 104]], p.fill(3, 0.7), true);
  },
  rad: (p) => {
    p.disc(80, 60, 48);
    p.disc(80, 60, 42);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80, 60], [80 + 42 * Math.cos(a), 60 + 42 * Math.sin(a)]]);
    }
  },
  drehpendel: (p) => {
    p.disc(80, 56, 46, p.fill(3, 0.4));
    p.curve(58, 102, (x) => 56 + 10 * Math.sin((x - 58) / 4));
    p.path([[40, 110], [120, 110]]);
    p.path([[80, 10], [80, 40]]);
  },
  abakus: (p) => {
    p.box(22, 16, 116, 88, 4);
    for (let row = 0; row < 4; row++) {
      const y = 30 + row * 20;
      p.path([[22, y], [138, y]]);
      for (let i = 0; i < 5; i++) p.disc(34 + i * 11 + (row % 2) * 30, y, 5, p.fill(1, 0.7));
    }
  },
  doppel: (p) => {
    stand(p);
    p.path([[104, 22], [126, 56], [106, 92]]);
    p.disc(104, 22, 4, p.grey);
    p.disc(126, 56, 8, p.fill(0, 0.8));
    p.disc(106, 92, 8, p.fill(3, 0.8));
  },
  metronom: (p) => {
    p.path([[46, 108], [66, 10], [94, 10], [114, 108]], p.fill(3, 0.4), true);
    p.path([[80, 90], [104, 28]]);
    p.box(92, 44, 12, 12, 2, p.grey);
  },
  standuhr: (p) => {
    p.box(56, 6, 48, 108, 6, p.fill(3, 0.3));
    clock(p, 80, 30, 17);
    p.box(66, 54, 28, 48, 2, p.grey);
    p.path([[80, 56], [86, 86]]);
    p.disc(86, 88, 6, p.fill(3, 0.8));
  },
  billard: (p) => {
    p.box(12, 26, 136, 70, 8, p.fill(2, 0.5));
    for (const x of [18, 80, 142]) {
      p.disc(x, 32, 5, p.grey);
      p.disc(x, 90, 5, p.grey);
    }
    p.disc(52, 62, 7, p.fill(1, 0.9));
    p.disc(98, 54, 7, p.fill(3, 0.9));
    p.disc(112, 70, 7, p.grey);
  },
  ballon: (p) => {
    p.disc(80, 38, 32, p.grey);
    p.path([[62, 64], [80, 92], [98, 64]]);
    p.box(70, 92, 20, 18, 2, p.fill(0, 0.6));
  },
  station: (p) => {
    p.path([[80, 110], [80, 24]]);
    p.path([[56, 36], [104, 36]]);
    for (const x of [56, 104]) p.disc(x, 30, 7, p.grey);
    p.box(64, 60, 32, 28, 3, p.grey);
    p.path([[80, 24], [98, 14]]);
  },
  rauch: (p) => {
    p.box(70, 74, 20, 36, 3, p.grey);
    p.curve(66, 100, (x) => 62 - (x - 66) * 1.5 + 8 * Math.sin((x - 66) / 3));
    p.path([[80, 74], [80, 68]]);
  },
  wirbel: (p) => {
    for (let k = 0; k < 4; k++) p.path([[80 + (12 + k * 12), 60], [80, 60 + (10 + k * 9)], [80 - (8 + k * 12), 60], [80, 60 - (6 + k * 9)], [80 + (4 + k * 10), 60]]);
  },
  lager: (p) => {
    p.disc(80, 60, 50, p.grey);
    p.disc(80, 60, 22);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      p.disc(80 + 36 * Math.cos(a), 60 + 36 * Math.sin(a), 9, p.fill(0, 0.4));
    }
  },
  winkel: (p) => {
    p.path([[16, 96], [26, 64], [50, 40], [80, 30], [110, 40], [134, 64], [144, 96]], p.fill(0, 0.2), true);
    for (let i = 1; i < 8; i++) {
      const a = Math.PI - (i * Math.PI) / 8;
      p.path([[80 + 54 * Math.cos(a), 96 - 54 * Math.sin(a)], [80 + 62 * Math.cos(a), 96 - 62 * Math.sin(a)]]);
    }
    p.path([[80, 96], [116, 54]]);
  },
  kaninchen: (p) => {
    p.disc(90, 78, 30, p.grey);
    p.disc(58, 56, 18, p.grey);
    p.path([[52, 40], [46, 10], [58, 12], [62, 38]], p.fill(1, 0.2), true);
    p.path([[62, 38], [70, 10], [80, 16], [70, 42]], p.fill(1, 0.2), true);
    p.disc(52, 52, 2.5, p.fill(0, 0.9));
    p.disc(120, 78, 9, p.grey);
  },
  leuchte: (p) => {
    p.box(34, 104, 56, 9, 3, p.grey);
    p.path([[62, 104], [46, 64], [84, 28]]);
    p.disc(46, 64, 4, p.grey);
    p.disc(84, 28, 4, p.grey);
    p.path([[84, 24], [120, 30], [128, 58], [100, 52]], p.fill(3, 0.5), true);
  },
};
