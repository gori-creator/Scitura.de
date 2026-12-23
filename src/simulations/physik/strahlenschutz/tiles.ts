/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  zaehlrohr: 'zaehlrohr.webp',
  zaehlgeraet: 'zaehlgeraet.webp',
  papier: 'papier.webp',
  aluplatte: 'aluplatte.webp',
  bleiblock: 'bleiblock.webp',
  roentgen: 'roentgengeraet.webp',
  sonne: 'sonne.webp',
  erde: 'erde.webp',
  flugzeug: 'flugzeug.webp',
  haus: 'haus.webp',
  berg: 'berg.webp',
  banane: 'banane.webp',
  brot: 'brot.webp',
  kartoffel: 'kartoffel.webp',
  milch: 'milch.webp',
  wasser: 'wasser.webp',
  apfel: 'apfel.webp',
  lineal: 'lineal.webp',
  uhr: 'wanduhr.webp',
  stoppuhr: 'stoppuhr.webp',
  boden: 'profil.webp',
  krankenwagen: 'krankenwagen.webp',
  dosimeter: 'dosimeter.webp',
  radonmesser: 'radonmessgeraet.webp',
  beton: 'betonstein.webp',
  plexi: 'plexiglasscheibe.webp',
  behaelter: 'bleibehaelter.webp',
  ct: 'ct-geraet.webp',
  zahn: 'zahnroentgen.webp',
  fenster: 'fenster-gekippt.webp',
  granit: 'granit.webp',
  pilze: 'pilze.webp',
  zeichen: 'strahlenwarnzeichen.webp',
  handschuhe: 'schutzhandschuhe.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Fertige Bildunterschrift in der Sprache der Seite. */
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
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ?? '', tw)));
  const withCaption = avail - capH >= 56;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, withCaption ? (p.caption ?? '') : ''));
  return h;
}

/**
 * Mehrere Fotoreihen, solange Platz ist: Jede Reihe ist mindestens 115 px hoch,
 * sodass große Bühnen mit Bildern gefüllt werden und am Handy eine Reihe bleibt.
 */
export function photoGrid(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 180): number {
  const per = Math.max(1, Math.min(4, Math.floor((w + 8) / 112)));
  const avail = bottom - y;
  const rows = Math.max(1, Math.min(Math.ceil(list.length / per), Math.floor((avail + 8) / 128)));
  const rowH = Math.min(maxH + 40, (avail - (rows - 1) * 8) / rows);
  let used = 0;
  for (let k = 0; k < rows; k++) {
    const part = list.slice(k * per, (k + 1) * per);
    if (!part.length) break;
    const top = y + used;
    const h = photos(v, x, top, w, Math.min(bottom, top + rowH), part, maxH);
    if (!h) break;
    used += h + 8;
  }
  return used;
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

const tube = (p: Pen): void => {
  p.box(16, 46, 118, 28, 12, p.grey);
  p.box(22, 50, 20, 20, 3, p.fill(3, 0.3));
  p.path([[134, 60], [150, 60]]);
};
const glass = (p: Pen, level: number, color: number): void => {
  p.path([[52, 20], [60, 108], [100, 108], [108, 20]], p.grey, true);
  p.path([[55, level], [61, 104], [99, 104], [105, level]], p.fill(color, 0.35), true);
};
const slab = (p: Pen, color: string): void => {
  p.path([[50, 24], [100, 14], [100, 100], [50, 112]], color, true);
  p.path([[100, 14], [112, 20], [112, 106], [100, 100]], p.grey, true);
};
const house = (p: Pen): void => {
  p.box(42, 56, 76, 52, 2, p.grey);
  p.path([[32, 60], [80, 18], [128, 60]], p.fill(1, 0.45), true);
  p.box(70, 78, 20, 30, 2, p.fill(3, 0.4));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  zaehlrohr: tube,
  zaehlgeraet: (p) => {
    p.box(30, 20, 100, 82, 8, p.grey);
    p.box(40, 30, 80, 38, 3, p.fill(2, 0.3));
    p.disc(56, 86, 7, p.fill(1, 0.8));
    p.box(88, 80, 14, 16, 3);
  },
  papier: (p) => {
    p.path([[30, 40], [112, 26], [132, 80], [48, 98]], p.grey, true);
    p.path([[30, 40], [48, 98], [48, 104], [30, 46]], p.grey, true);
  },
  aluplatte: (p) => slab(p, p.fill(0, 0.18)),
  bleiblock: (p) => {
    p.path([[40, 34], [98, 34], [98, 106], [40, 106]], p.fill(0, 0.45), true);
    p.path([[40, 34], [62, 16], [120, 16], [98, 34]], p.fill(0, 0.3), true);
    p.path([[98, 34], [120, 16], [120, 88], [98, 106]], p.fill(0, 0.6), true);
  },
  roentgen: (p) => {
    p.path([[20, 14], [140, 14]]);
    p.path([[60, 14], [60, 40], [96, 40]]);
    p.box(92, 30, 22, 24, 3, p.grey);
    p.box(24, 76, 112, 10, 3, p.fill(0, 0.3));
    p.box(56, 86, 48, 26, 3, p.grey);
  },
  sonne: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.7));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + Math.cos(a) * 38, 60 + Math.sin(a) * 38], [80 + Math.cos(a) * 52, 60 + Math.sin(a) * 52]]);
    }
  },
  erde: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.35));
    p.path([[58, 30], [82, 34], [90, 52], [70, 60], [52, 48]], p.fill(2, 0.55), true);
    p.path([[88, 68], [112, 72], [100, 96], [86, 86]], p.fill(2, 0.55), true);
  },
  flugzeug: (p) => {
    p.box(20, 54, 116, 18, 9, p.grey);
    p.path([[64, 62], [92, 62], [72, 96], [60, 96]], p.fill(0, 0.4), true);
    p.path([[26, 56], [22, 30], [36, 30], [46, 56]], p.fill(0, 0.4), true);
  },
  haus: house,
  berg: (p) => {
    p.path([[10, 106], [60, 24], [86, 62], [108, 36], [150, 106]], p.grey, true);
    p.path([[46, 47], [60, 24], [72, 43], [62, 40], [54, 50]], p.fill(0, 0.25), true);
  },
  banane: (p) => p.path([[36, 82], [62, 96], [100, 88], [120, 52], [124, 28], [112, 36], [104, 58], [80, 72], [52, 72]], p.fill(3, 0.7), true),
  brot: (p) => {
    p.path([[42, 46], [42, 104], [118, 104], [118, 46], [132, 34], [118, 20], [42, 20], [28, 34]], p.fill(3, 0.4), true);
    p.path([[50, 36], [50, 96], [110, 96], [110, 36]]);
  },
  kartoffel: (p) => {
    p.disc(62, 62, 34, p.fill(3, 0.45));
    p.disc(108, 72, 26, p.fill(3, 0.25));
    for (const [x, y] of [[52, 54], [70, 74], [68, 46]] as const) p.disc(x, y, 2, p.grey);
  },
  milch: (p) => glass(p, 40, 4),
  wasser: (p) => glass(p, 50, 0),
  apfel: (p) => {
    p.disc(70, 66, 30, p.fill(1, 0.55));
    p.disc(92, 66, 30, p.fill(1, 0.55));
    p.path([[81, 40], [84, 18]]);
    p.path([[84, 24], [104, 14], [100, 30]], p.fill(2, 0.7), true);
  },
  lineal: (p) => {
    p.box(8, 48, 144, 24, 3, p.fill(3, 0.3));
    for (let i = 0; i < 14; i++) p.path([[16 + i * 10, 48], [16 + i * 10, i % 5 ? 56 : 62]]);
  },
  uhr: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.path([[80, 60], [80, 28]]);
    p.path([[80, 60], [104, 70]]);
  },
  stoppuhr: (p) => {
    p.disc(80, 66, 42, p.grey);
    p.box(72, 8, 16, 14, 2, p.fill(1, 0.6));
    p.path([[80, 66], [102, 46]]);
  },
  boden: (p) => {
    p.box(16, 16, 128, 14, 1, p.fill(2, 0.5));
    p.box(16, 30, 128, 34, 1, p.fill(3, 0.5));
    p.box(16, 64, 128, 42, 1, p.fill(1, 0.3));
    for (const [x, y] of [[44, 82], [90, 92], [116, 74]] as const) p.disc(x, y, 5, p.grey);
  },
  krankenwagen: (p) => {
    p.box(20, 36, 92, 56, 6, p.grey);
    p.path([[112, 48], [134, 50], [146, 72], [146, 92], [112, 92]], p.grey, true);
    p.box(58, 50, 14, 30, 2, p.fill(1, 0.8));
    p.box(50, 58, 30, 14, 2, p.fill(1, 0.8));
    p.disc(46, 94, 11, p.fill(0, 0.6));
    p.disc(122, 94, 11, p.fill(0, 0.6));
  },
  dosimeter: (p) => {
    p.box(52, 14, 56, 96, 8, p.grey);
    p.box(60, 28, 40, 28, 3, p.fill(2, 0.35));
    p.disc(80, 78, 8, p.fill(0, 0.6));
    p.path([[66, 14], [66, 4], [94, 4], [94, 14]]);
  },
  radonmesser: (p) => {
    p.box(34, 34, 92, 70, 10, p.grey);
    p.box(46, 46, 46, 28, 3, p.fill(2, 0.35));
    for (let i = 0; i < 4; i++) p.path([[100 + i * 6, 48], [100 + i * 6, 90]]);
  },
  beton: (p) => {
    p.box(30, 30, 100, 70, 3, p.grey);
    for (const [x, y] of [[48, 48], [76, 70], [104, 50], [96, 84], [56, 82], [116, 78]] as const) p.disc(x, y, 4, p.fill(4, 0.3));
  },
  plexi: (p) => slab(p, p.fill(5, 0.18)),
  behaelter: (p) => {
    p.box(44, 40, 72, 68, 8, p.fill(0, 0.45));
    p.box(36, 28, 88, 14, 5, p.fill(0, 0.6));
    p.box(68, 16, 24, 12, 4, p.grey);
  },
  ct: (p) => {
    p.disc(70, 54, 46, p.grey);
    p.disc(70, 54, 24, p.fill(0, 0.2));
    p.box(58, 70, 92, 12, 4, p.fill(0, 0.4));
    p.box(100, 82, 14, 28, 2, p.grey);
  },
  zahn: (p) => {
    p.box(26, 20, 108, 80, 6, p.fill(4, 0.45));
    for (const x of [52, 80, 108]) p.path([[x - 12, 40], [x, 34], [x + 12, 40], [x + 8, 62], [x + 6, 86], [x, 66], [x - 6, 86], [x - 8, 62]], p.grey, true);
  },
  fenster: (p) => {
    p.box(42, 12, 76, 98, 3, p.grey);
    p.path([[50, 24], [110, 20], [110, 102], [50, 102]], p.fill(0, 0.2), true);
    p.path([[80, 22], [80, 102]]);
    p.path([[118, 12], [132, 30], [122, 34]]);
  },
  granit: (p) => {
    p.path([[30, 70], [52, 32], [96, 22], [130, 54], [122, 96], [60, 104]], p.fill(1, 0.22), true);
    for (const [x, y] of [[60, 52], [84, 40], [100, 66], [72, 78], [110, 82], [50, 74]] as const) p.disc(x, y, 3.5, p.grey);
  },
  pilze: (p) => {
    for (const [x, s] of [[62, 1], [108, 0.7]] as const) {
      p.box(x - 8 * s, 106 - 46 * s, 16 * s, 46 * s, 4, p.grey);
      p.path([[x - 32 * s, 106 - 42 * s], [x - 20 * s, 106 - 66 * s], [x, 106 - 74 * s], [x + 20 * s, 106 - 66 * s], [x + 32 * s, 106 - 42 * s]], p.fill(3, 0.6), true);
    }
  },
  zeichen: (p) => {
    p.path([[80, 10], [146, 108], [14, 108]], p.fill(3, 0.65), true);
    p.disc(80, 76, 6, p.fill(4, 1));
    for (const a of [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6]) {
      const at = (r: number, d: number): [number, number] => [80 + Math.cos(a + d) * r, 76 + Math.sin(a + d) * r];
      p.path([at(10, -0.5), at(26, -0.5), at(26, 0.5), at(10, 0.5)], p.fill(4, 1), true);
    }
  },
  handschuhe: (p) => {
    p.path([[40, 108], [40, 56], [28, 40], [40, 32], [52, 48], [52, 18], [62, 18], [64, 46], [68, 12], [78, 12], [80, 46], [86, 20], [96, 22], [92, 56], [88, 108]], p.fill(0, 0.45), true);
    p.path([[40, 94], [88, 94]]);
  },
};
