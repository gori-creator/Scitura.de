/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  gaskraftwerk: 'gaskraftwerk.webp',
  kohlekraftwerk: 'kohlekraftwerk.webp',
  kuehlturm: 'kuehlturm.webp',
  turbine: 'dampfturbine.webp',
  auto: 'auto.webp',
  kuehlschrank: 'kuehlschrank.webp',
  hausheizung: 'hausheizung.webp',
  haus: 'haus.webp',
  heizluefter: 'heizluefter.webp',
  wasserkocher: 'wasserkocher.webp',
  thermometer: 'thermometer.webp',
  elektromotor: 'elektromotor.webp',
  pumpe: 'pumpe.webp',
  gaskolben: 'gaskolben.webp',
  kochtopf: 'kochtopf.webp',
  stausee: 'stausee.webp',
  thermoskanne: 'thermoskanne.webp',
  luftpumpe: 'luftpumpe.webp',
  flamme: 'erdgas.webp',
  oeltank: 'heizoeltank.webp',
  dampfmaschine: 'dampfmaschine.webp',
  stirlingmotor: 'stirlingmotor.webp',
  motorblock: 'motorblock.webp',
  aussengeraet: 'waermepumpe-aussen.webp',
  heizkessel: 'heizkessel-gas.webp',
  fussboden: 'fussbodenheizung.webp',
  heizkoerper: 'heizkoerper.webp',
  fernwaerme: 'fernwaermerohre.webp',
  flusswerk: 'kraftwerk-am-fluss.webp',
  zuendkerze: 'zuendkerze.webp',
  kompressor: 'kuehlschrank-kompressor.webp',
  rueckseite: 'kuehlschrank-rueckseite.webp',
  klima: 'klimageraet.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Schlüssel der Bildunterschrift in `strings`. */
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.08 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 6) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.2);
      g.fillRect(pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
    }
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 4, 12).length) * 15 + 5 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes). Gibt die belegte Höhe zurück.
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 150): number {
  const avail = bottom - y;
  if (avail < 56 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(230, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ? v.tr(p.caption) : '', tw)));
  const withCaption = avail - capH >= 56;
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

/** Dampfwölkchen */
const steam = (p: Pen, x: number, y: number): void => {
  p.disc(x, y, 8, p.grey);
  p.disc(x + 11, y - 7, 10, p.grey);
  p.disc(x + 25, y - 10, 12, p.grey);
};

/** Halle mit Schornstein(en): Kraftwerke */
const plant = (p: Pen, chimneys: number, color: number): void => {
  p.box(30, 68, 90, 40, 2, p.fill(color, 0.25));
  for (let i = 0; i < 5; i++) p.box(40 + i * 15, 80, 8, 12, 1, p.grey);
  for (let i = 0; i < chimneys; i++) {
    p.box(100 + i * 18, 28, 10, 40, 1, p.fill(1, 0.5));
    steam(p, 106 + i * 18, 22);
  }
  p.path([[12, 108], [150, 108]]);
};

/** Zylinder mit Kolben (Motor, Pumpe) */
const cylinder = (p: Pen, x: number, y: number, w: number, h: number, piston: number): void => {
  p.box(x, y, w, h, 3, p.grey);
  p.box(x + 3, y + piston, w - 6, 12, 2, p.fill(0, 0.5));
  p.path([[x + w / 2, y + piston + 12], [x + w / 2, y + h + 16]]);
};

/** Rippen eines Wärmetauschers */
const fins = (p: Pen, x: number, y: number, n: number, h: number, color: number): void => {
  for (let i = 0; i < n; i++) p.box(x + i * 14, y, 8, h, 4, p.fill(color, 0.4));
  p.path([[x - 6, y + 8], [x + n * 14, y + 8]]);
  p.path([[x - 6, y + h - 8], [x + n * 14, y + h - 8]]);
};

const flame = (p: Pen, x: number, y: number, s: number): void => {
  p.path([[x, y - 30 * s], [x + 14 * s, y - 8 * s], [x + 10 * s, y + 8 * s], [x, y + 12 * s], [x - 10 * s, y + 8 * s], [x - 14 * s, y - 8 * s]], p.fill(3, 0.8), true);
};

const car = (p: Pen): void => {
  p.path([[14, 82], [20, 64], [48, 58], [66, 40], [108, 40], [126, 60], [146, 66], [148, 82]], p.fill(0, 0.5), true);
  p.path([[70, 46], [104, 46], [116, 60], [62, 60]], p.grey, true);
  p.disc(42, 84, 14, p.grey);
  p.disc(120, 84, 14, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  gaskraftwerk: (p) => plant(p, 2, 0),
  kohlekraftwerk: (p) => {
    plant(p, 1, 3);
    p.path([[14, 108], [30, 84], [46, 108]], p.fill(4, 0.6), true);
  },
  kuehlturm: (p) => {
    p.path([[46, 108], [58, 70], [62, 36], [98, 36], [102, 70], [114, 108]], p.grey, true);
    steam(p, 70, 26);
  },
  turbine: (p) => {
    p.box(20, 56, 120, 10, 5, p.grey);
    for (let i = 0; i < 7; i++) {
      const h = 18 + i * 6;
      p.box(34 + i * 13, 61 - h / 2, 8, h, 3, p.fill(0, 0.3));
    }
  },
  auto: car,
  kuehlschrank: (p) => {
    p.box(52, 8, 56, 106, 6, p.grey);
    p.path([[52, 46], [108, 46]]);
    p.path([[60, 22], [60, 36]]);
    p.path([[60, 56], [60, 78]]);
  },
  hausheizung: (p) => {
    p.box(52, 16, 56, 96, 5, p.grey);
    p.box(62, 30, 36, 14, 2, p.fill(0, 0.4));
    p.path([[66, 16], [66, 4]]);
    p.path([[94, 16], [94, 4]]);
  },
  haus: (p) => {
    p.path([[30, 58], [80, 18], [130, 58]], p.fill(1, 0.45), true);
    p.box(40, 58, 80, 52, 2, p.grey);
    p.box(72, 80, 18, 30, 2, p.fill(3, 0.5));
    p.box(48, 70, 16, 16, 1, p.fill(0, 0.4));
    p.box(96, 70, 16, 16, 1, p.fill(0, 0.4));
  },
  heizluefter: (p) => {
    p.box(44, 30, 72, 78, 30, p.grey);
    for (let i = 0; i < 6; i++) p.path([[58, 46 + i * 8], [102, 46 + i * 8]]);
    p.disc(68, 98, 4, p.fill(1, 0.8));
  },
  wasserkocher: (p) => {
    p.path([[50, 106], [58, 36], [102, 36], [112, 106]], p.grey, true);
    p.path([[102, 46], [132, 54], [110, 82]]);
    p.path([[58, 40], [34, 30], [58, 56]], p.grey, true);
    p.box(70, 26, 22, 10, 3, p.fill(1, 0.5));
  },
  thermometer: (p) => {
    p.box(70, 10, 20, 82, 10, p.grey);
    p.disc(80, 98, 16, p.fill(1, 0.7));
    p.box(76, 44, 8, 54, 4, p.fill(1, 0.7));
    for (let i = 0; i < 6; i++) p.path([[96, 22 + i * 11], [104, 22 + i * 11]]);
  },
  elektromotor: (p) => {
    p.box(42, 38, 76, 56, 10, p.grey);
    for (let i = 0; i < 4; i++) p.box(54 + i * 15, 46, 8, 40, 2, p.fill(3, 0.4));
    p.box(118, 60, 24, 10, 3, p.fill(0, 0.5));
    p.path([[58, 94], [48, 108], [112, 108], [102, 94]]);
  },
  pumpe: (p) => {
    p.disc(56, 66, 28, p.fill(0, 0.4));
    p.disc(56, 66, 10, p.grey);
    p.box(78, 50, 62, 32, 8, p.fill(0, 0.25));
    p.box(46, 20, 20, 20, 3, p.grey);
  },
  gaskolben: (p) => {
    cylinder(p, 58, 26, 44, 70, 24);
    p.path([[58, 26], [58, 18], [102, 18], [102, 26]]);
  },
  kochtopf: (p) => {
    p.box(40, 56, 80, 44, 6, p.grey);
    p.path([[34, 56], [126, 56]]);
    p.box(70, 46, 20, 8, 3, p.grey);
    for (let i = 0; i < 3; i++) p.path([[58 + i * 22, 36], [52 + i * 22, 24], [60 + i * 22, 14]]);
    p.path([[30, 108], [130, 108]]);
  },
  stausee: (p) => {
    p.path([[4, 70], [40, 30], [70, 62], [110, 24], [156, 70]], p.fill(2, 0.45), true);
    p.path([[4, 70], [156, 70], [156, 108], [4, 108]], p.fill(0, 0.35), true);
    for (let i = 0; i < 3; i++) p.path([[30 + i * 40, 84], [50 + i * 40, 84]]);
  },
  thermoskanne: (p) => {
    p.box(62, 24, 36, 90, 8, p.fill(2, 0.6));
    p.box(68, 8, 24, 16, 4, p.grey);
  },
  luftpumpe: (p) => {
    p.box(68, 40, 20, 66, 4, p.grey);
    p.path([[78, 40], [78, 14]]);
    p.path([[56, 14], [100, 14]]);
    p.path([[52, 108], [110, 108]]);
    p.path([[88, 92], [116, 92], [118, 70]]);
  },
  flamme: (p) => {
    p.path([[66, 108], [94, 108]]);
    p.box(74, 62, 12, 46, 2, p.grey);
    flame(p, 80, 46, 1.1);
  },
  oeltank: (p) => {
    p.box(48, 20, 64, 90, 12, p.grey);
    p.box(52, 52, 56, 54, 4, p.fill(3, 0.35));
    p.path([[80, 20], [80, 8], [120, 8]]);
  },
  dampfmaschine: (p) => {
    p.box(14, 56, 52, 32, 14, p.fill(3, 0.4));
    p.box(22, 30, 9, 26, 1, p.grey);
    steam(p, 30, 22);
    p.disc(120, 70, 34, p.grey);
    p.disc(120, 70, 5);
    for (let i = 0; i < 4; i++) p.path([[120, 70], [120 + 32 * Math.cos(i * 1.57 + 0.4), 70 + 32 * Math.sin(i * 1.57 + 0.4)]]);
    p.path([[66, 72], [120, 70]]);
    p.path([[10, 108], [150, 108]]);
  },
  stirlingmotor: (p) => {
    cylinder(p, 30, 44, 30, 46, 14);
    cylinder(p, 68, 56, 30, 34, 8);
    p.disc(126, 66, 28, p.grey);
    p.disc(126, 66, 4);
    flame(p, 45, 106, 0.5);
    p.path([[20, 114], [150, 114]]);
  },
  motorblock: (p) => {
    p.box(36, 46, 88, 56, 4, p.grey);
    for (let i = 0; i < 4; i++) {
      p.disc(50 + i * 20, 46, 8, p.fill(0, 0.4));
      p.box(46 + i * 20, 22, 8, 16, 2, p.fill(3, 0.5));
    }
    p.disc(36, 86, 14, p.fill(4, 0.3));
  },
  aussengeraet: (p) => {
    p.box(24, 32, 112, 76, 6, p.grey);
    p.disc(70, 70, 28, p.fill(0, 0.2));
    for (let i = 0; i < 3; i++) p.path([[70, 70], [70 + 26 * Math.cos(i * 2.09), 70 + 26 * Math.sin(i * 2.09)]]);
    for (let i = 0; i < 6; i++) p.path([[108, 46 + i * 10], [128, 46 + i * 10]]);
  },
  heizkessel: (p) => {
    p.box(50, 14, 60, 96, 6, p.grey);
    p.box(62, 66, 36, 26, 3, p.fill(3, 0.2));
    flame(p, 80, 80, 0.5);
    p.path([[66, 14], [66, 4]]);
  },
  fussboden: (p) => {
    p.path([[10, 106], [42, 58], [118, 58], [150, 106]], p.grey, true);
    for (let i = 0; i < 4; i++) p.path([[30 + i * 4, 96 - i * 9], [130 - i * 4, 96 - i * 9]]);
    for (let i = 0; i < 4; i++) p.path([[52 + i * 18, 46], [56 + i * 18, 34], [52 + i * 18, 22]]);
  },
  heizkoerper: (p) => {
    fins(p, 34, 28, 7, 74, 1);
    p.path([[24, 102], [24, 114]]);
  },
  fernwaerme: (p) => {
    p.box(8, 40, 144, 22, 11, p.fill(1, 0.4));
    p.box(8, 72, 144, 22, 11, p.fill(0, 0.4));
    for (let i = 0; i < 3; i++) p.box(36 + i * 40, 36, 8, 62, 2, p.grey);
  },
  flusswerk: (p) => {
    plant(p, 1, 0);
    p.path([[4, 112], [40, 116], [80, 110], [120, 116], [156, 112]], p.fill(0, 0.4));
  },
  zuendkerze: (p) => {
    p.box(72, 8, 16, 24, 3, p.grey);
    p.box(68, 30, 24, 30, 3, p.fill(3, 0.2));
    p.box(62, 60, 36, 14, 2, p.grey);
    p.box(70, 74, 20, 22, 2, p.grey);
    p.path([[76, 96], [76, 108]]);
    p.path([[90, 96], [90, 112], [80, 112]]);
  },
  kompressor: (p) => {
    p.box(46, 44, 68, 56, 26, p.fill(4, 0.4));
    p.path([[58, 48], [58, 22], [24, 22]]);
    p.path([[104, 52], [104, 14], [140, 14]]);
    p.path([[52, 104], [108, 104]]);
  },
  rueckseite: (p) => {
    p.box(40, 8, 80, 106, 4, p.grey);
    for (let i = 0; i < 8; i++) p.path([[50, 20 + i * 11], [110, 20 + i * 11]]);
    p.disc(62, 104, 8, p.fill(4, 0.5));
  },
  klima: (p) => {
    p.box(18, 34, 124, 40, 12, p.grey);
    p.path([[30, 64], [130, 64]]);
    for (let i = 0; i < 4; i++) p.path([[40 + i * 26, 82], [36 + i * 26, 98], [44 + i * 26, 108]]);
  },
};
