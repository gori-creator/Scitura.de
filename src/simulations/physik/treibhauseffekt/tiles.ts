/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  erde: 'erde.webp',
  sonne: 'sonne.webp',
  mond: 'mond.webp',
  eisberg: 'eisberg.webp',
  meer: 'meer.webp',
  wald: 'wald.webp',
  wolken: 'wolkenhimmel.webp',
  fossil: 'kohle-oel-gas.webp',
  winter: 'winterlandschaft.webp',
  polarmeer: 'polarmeer.webp',
  thermometer: 'thermometer.webp',
  waermebild: 'waermebild-person.webp',
  kraftwerk: 'kohlekraftwerk.webp',
  solarpanel: 'solarpanel.webp',
  windrad: 'windrad.webp',
  trockeneis: 'trockeneis.webp',
  fenster: 'fenster-beschlagen.webp',
  raureif: 'raureif.webp',
  see: 'see-sommer.webp',
  thermoskanne: 'thermoskanne.webp',
  auto: 'auto-innen.webp',
  topf: 'glastopf.webp',
  gewaechshaus: 'gewaechshaus.webp',
  venus: 'venus.webp',
  mars: 'mars.webp',
  wueste: 'wueste.webp',
  gletscher: 'gletscher.webp',
  schneefeld: 'schneefeld.webp',
  kuh: 'kuh.webp',
  reisfeld: 'reisfeld.webp',
  messstation: 'messstation.webp',
  wetterballon: 'wetterballon.webp',
  satellit: 'satellit.webp',
  sprudel: 'sprudelflasche.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Landschaftsfotos füllen die Kachel (Zuschnitt), freigestellte Gegenstände passen hinein. */
const COVER = new Set<ImageKey>(['meer', 'wald', 'wolken', 'fossil', 'winter', 'polarmeer', 'fenster', 'raureif', 'see', 'auto', 'gewaechshaus', 'wueste', 'gletscher', 'schneefeld', 'reisfeld', 'messstation']);

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift. */
  caption?: string;
}

/** Foto oder Ersatzgrafik in ein Rechteck zeichnen (ohne Unterschrift). */
export function picture(v: View, r: Rect, key: ImageKey, radius = 8): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const cover = COVER.has(key);
    const pad = cover ? 0 : 6;
    const fit = cover ? Math.max : Math.min;
    const s = fit((r.w - pad) / img.naturalWidth, (r.h - pad) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
    if (cover && th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.25);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else withPen(v, r, DRAWINGS[key]);
  g.restore();
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const capLines = caption ? wrap(v, caption, r.w - 2, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  picture(v, pic, key);
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: v.th.muted, align: 'center' }));
}

const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 2, 12).length) * 15 + 5 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes).
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 170): number {
  const avail = bottom - y;
  if (avail < 62 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 112)));
  const tw = Math.min(250, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ? v.tr(p.caption) : '', tw)));
  const withCaption = avail - capH >= 50;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, p.caption && withCaption ? v.tr(p.caption) : ''));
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

/** Himmel und Boden als Grund für Landschaften. */
const land = (p: Pen, ground: number, a = 0.45): void => {
  p.box(8, 8, 144, 104, 6, p.fill(0, 0.15));
  p.path([[8, 74], [152, 74], [152, 112], [8, 112]], p.fill(ground, a), true);
};
const sun = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.fill(3, 0.8));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    p.path([[x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)], [x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12)]]);
  }
};
const tree = (p: Pen, x: number, y: number): void => {
  p.path([[x, y + 20], [x, y + 6]]);
  p.disc(x, y, 12, p.fill(2, 0.7));
};
const cloud = (p: Pen, x: number, y: number): void => {
  p.disc(x, y, 10, p.grey);
  p.disc(x + 13, y - 5, 13, p.grey);
  p.disc(x + 27, y, 10, p.grey);
};
const globe = (p: Pen, i: number): void => {
  p.disc(80, 60, 44, p.fill(i, 0.45));
  p.path([[44, 46], [62, 40], [80, 52], [104, 44], [118, 50]]);
  p.path([[42, 74], [66, 82], [90, 72], [112, 80]]);
};
const chimney = (p: Pen, x: number): void => {
  p.box(x, 24, 12, 70, 2, p.grey);
  cloud(p, x - 6, 18);
};
const peaks = (p: Pen, i: number): void => {
  p.path([[8, 96], [50, 30], [78, 72], [102, 40], [152, 96]], p.fill(i, 0.25), true);
  p.path([[38, 49], [50, 30], [60, 46]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  erde: (p) => globe(p, 0),
  venus: (p) => globe(p, 3),
  mars: (p) => globe(p, 1),
  mond: (p) => {
    p.disc(80, 60, 44, p.grey);
    for (const [x, y, r] of [[64, 44, 9], [96, 70, 11], [70, 80, 5], [98, 40, 4]] as const) p.disc(x, y, r);
  },
  sonne: (p) => sun(p, 80, 60, 34),
  eisberg: (p) => {
    p.path([[8, 62], [152, 62]]);
    p.path([[58, 62], [74, 28], [88, 46], [96, 34], [108, 62]], p.fill(0, 0.15), true);
    p.path([[46, 62], [58, 98], [96, 108], [122, 82], [118, 62]], p.fill(0, 0.35), true);
  },
  meer: (p) => {
    land(p, 0, 0.55);
    for (let y = 84; y < 108; y += 10) p.path([[20, y], [44, y - 4], [68, y], [92, y - 4], [116, y], [140, y - 4]]);
    sun(p, 120, 34, 10);
  },
  wald: (p) => {
    land(p, 2);
    for (const x of [30, 56, 80, 104, 130]) tree(p, x, 62 + (x % 3) * 6);
  },
  wolken: (p) => {
    p.box(8, 8, 144, 104, 6, p.fill(0, 0.3));
    cloud(p, 28, 40);
    cloud(p, 92, 74);
  },
  fossil: (p) => {
    p.path([[24, 96], [34, 62], [52, 52], [68, 70], [72, 96]], p.grey, true);
    p.disc(98, 88, 16, p.fill(4, 0.6));
    p.box(114, 62, 30, 18, 6, p.grey);
  },
  winter: (p) => {
    land(p, 0, 0.08);
    for (const x of [34, 70, 118]) {
      p.path([[x, 90], [x, 52]]);
      p.path([[x - 14, 56], [x, 68], [x + 14, 54]]);
    }
  },
  polarmeer: (p) => {
    land(p, 0, 0.5);
    p.path([[24, 74], [40, 62], [58, 74]], p.grey, true);
    p.path([[90, 74], [104, 66], [126, 74]], p.grey, true);
  },
  thermometer: (p) => {
    p.box(70, 10, 20, 82, 10, p.grey);
    p.disc(80, 98, 16, p.fill(1, 0.7));
    p.box(76, 44, 8, 54, 4, p.fill(1, 0.7));
    for (let i = 0; i < 6; i++) p.path([[96, 22 + i * 11], [104, 22 + i * 11]]);
  },
  waermebild: (p) => {
    p.box(30, 8, 100, 104, 6, p.fill(4, 0.5));
    p.disc(80, 36, 15, p.fill(3, 0.9));
    p.path([[54, 108], [60, 66], [80, 54], [100, 66], [106, 108]], p.fill(1, 0.85), true);
  },
  kraftwerk: (p) => {
    p.box(26, 60, 74, 40, 2, p.grey);
    chimney(p, 112);
    p.path([[10, 102], [150, 102]]);
  },
  solarpanel: (p) => {
    p.path([[24, 80], [44, 36], [136, 36], [116, 80]], p.fill(0, 0.5), true);
    for (let i = 1; i < 4; i++) p.path([[24 + i * 23, 80], [44 + i * 23, 36]]);
    p.path([[34, 58], [126, 58]]);
    p.path([[60, 80], [60, 102]]);
    p.path([[100, 80], [100, 102]]);
  },
  windrad: (p) => {
    p.path([[76, 108], [79, 46], [81, 46], [84, 108]], p.grey, true);
    for (const [x, y] of [[80, 6], [116, 68], [44, 68]] as const) p.path([[80, 44], [x, y]]);
    p.disc(80, 44, 5, p.fill(0, 1));
  },
  trockeneis: (p) => {
    for (const [x, y] of [[40, 70], [72, 76], [56, 52], [94, 62]] as const) p.box(x, y, 34, 18, 6, p.fill(0, 0.15));
    cloud(p, 40, 36);
  },
  fenster: (p) => {
    p.box(34, 12, 92, 96, 3, p.fill(0, 0.18));
    p.path([[80, 12], [80, 108]]);
    for (const [x, y] of [[50, 40], [60, 70], [98, 34], [106, 80], [52, 90]] as const) p.disc(x, y, 3, p.fill(0, 0.8));
  },
  raureif: (p) => {
    p.path([[30, 96], [130, 30]]);
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 13;
      const y = 89 - i * 8.6;
      p.path([[x - 8, y - 12], [x, y], [x + 12, y + 6]]);
    }
  },
  see: (p) => {
    land(p, 0, 0.55);
    sun(p, 110, 36, 12);
    tree(p, 30, 58);
    tree(p, 50, 60);
  },
  thermoskanne: (p) => {
    p.box(60, 22, 40, 88, 12, p.fill(2, 0.55));
    p.box(66, 8, 28, 16, 4, p.grey);
  },
  auto: (p) => {
    p.path([[20, 80], [34, 78], [52, 44], [108, 44], [128, 78], [142, 82], [142, 96], [20, 96]], p.fill(0, 0.3), true);
    p.disc(46, 96, 12, p.grey);
    p.disc(116, 96, 12, p.grey);
    sun(p, 130, 24, 9);
  },
  topf: (p) => {
    p.box(42, 46, 76, 52, 8, p.fill(0, 0.18));
    p.path([[38, 44], [122, 44]]);
    p.path([[72, 44], [76, 34], [84, 34], [88, 44]]);
    for (const [x, y] of [[62, 80], [78, 66], [96, 84]] as const) p.disc(x, y, 4);
  },
  gewaechshaus: (p) => {
    p.path([[28, 104], [28, 52], [80, 18], [132, 52], [132, 104]], p.fill(0, 0.18), true);
    p.path([[28, 52], [132, 52]]);
    for (const x of [54, 80, 106]) p.path([[x, 52], [x, 104]]);
    for (const x of [42, 68, 94, 118]) p.disc(x, 94, 7, p.fill(2, 0.8));
  },
  wueste: (p) => {
    land(p, 3, 0.55);
    p.path([[8, 80], [50, 62], [96, 84], [130, 70], [152, 80]]);
    sun(p, 118, 34, 12);
  },
  gletscher: (p) => {
    peaks(p, 0);
    p.path([[62, 64], [76, 74], [66, 96], [104, 96], [92, 74], [98, 60]], p.fill(0, 0.45), true);
  },
  schneefeld: (p) => {
    peaks(p, 0);
    p.path([[8, 96], [60, 88], [108, 98], [152, 92], [152, 112], [8, 112]], p.grey, true);
    sun(p, 124, 28, 9);
  },
  kuh: (p) => {
    p.box(40, 46, 76, 36, 16, p.grey);
    p.box(108, 30, 30, 28, 10, p.grey);
    for (const x of [50, 64, 92, 106]) p.path([[x, 82], [x, 104]]);
    p.disc(62, 60, 9, p.fill(4, 0.7));
    p.path([[40, 52], [28, 78]]);
  },
  reisfeld: (p) => {
    land(p, 0, 0.4);
    for (let y = 84; y < 108; y += 11)
      for (let x = 22; x < 146; x += 18) {
        p.path([[x, y], [x - 3, y - 8]]);
        p.path([[x, y], [x + 3, y - 8]]);
      }
  },
  messstation: (p) => {
    peaks(p, 2);
    p.box(58, 78, 44, 24, 2, p.grey);
    p.path([[112, 102], [112, 46]]);
    p.path([[104, 52], [120, 52]]);
    p.disc(112, 42, 4, p.fill(1, 1));
  },
  wetterballon: (p) => {
    p.disc(80, 42, 32, p.fill(0, 0.2));
    p.path([[80, 74], [80, 92]]);
    p.box(70, 92, 20, 16, 2, p.fill(1, 0.6));
  },
  satellit: (p) => {
    p.box(66, 46, 28, 30, 3, p.fill(3, 0.6));
    p.box(14, 52, 46, 18, 2, p.fill(0, 0.5));
    p.box(100, 52, 46, 18, 2, p.fill(0, 0.5));
    p.path([[80, 46], [80, 28]]);
    p.disc(80, 24, 6, p.grey);
  },
  sprudel: (p) => {
    p.path([[66, 110], [66, 46], [72, 30], [72, 12], [88, 12], [88, 30], [94, 46], [94, 110]], p.fill(0, 0.18), true);
    for (const [x, y, r] of [[74, 96, 3], [84, 80, 4], [76, 64, 2.5], [86, 52, 3], [80, 38, 2]] as const) p.disc(x, y, r);
  },
};
