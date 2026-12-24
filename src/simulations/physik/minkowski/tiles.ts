/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  zug: 'zug.webp',
  tunnel: 'tunnel.webp',
  gps: 'gps-satellit.webp',
  station: 'raumstation.webp',
  erde: 'erde.webp',
  flugzeug: 'flugzeug.webp',
  sonne: 'sonne.webp',
  mond: 'mond.webp',
  sterne: 'sternenhimmel.webp',
  galaxie: 'galaxie-spirale.webp',
  lampe: 'lampe.webp',
  stoppuhr: 'stoppuhr.webp',
  uhr: 'wanduhr.webp',
  lineal: 'lineal.webp',
  taschenlampe: 'taschenlampe.webp',
  laser: 'laser.webp',
  person: 'person-steht.webp',
  vorne: 'person-vorne.webp',
  fahrrad: 'fahrrad.webp',
  schuessel: 'satellitenschuessel.webp',
  sanduhr: 'sanduhr.webp',
  auto: 'auto.webp',
  rakete: 'rakete.webp',
  blitz: 'blitz.webp',
  bahnhofsuhr: 'bahnhofsuhr.webp',
  signallampe: 'signallampe.webp',
  atomuhr: 'atomuhr.webp',
  radioteleskop: 'radioteleskop.webp',
  teleskop: 'teleskop.webp',
  ring: 'ringbeschleuniger.webp',
  helm: 'raumhelm.webp',
  torte: 'geburtstagstorte.webp',
  glasfaser: 'glasfaser.webp',
  sonde: 'raumsonde.webp',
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  zug: (p) => {
    p.box(10, 46, 118, 40, 8, p.grey);
    p.path([[128, 46], [152, 76], [152, 86], [128, 86]], p.grey, true);
    for (let i = 0; i < 4; i++) p.box(20 + i * 26, 54, 18, 14, 3, p.fill(0, 0.4));
    for (const x of [30, 56, 100, 126]) p.disc(x, 92, 7, p.fill(4, 0.6));
  },
  tunnel: (p) => {
    p.path([[8, 100], [36, 40], [80, 22], [124, 40], [152, 100]], p.fill(2, 0.4), true);
    p.path([[56, 100], [56, 72], [80, 54], [104, 72], [104, 100]], p.fill(4, 0.8), true);
  },
  gps: (p) => {
    p.box(62, 46, 36, 32, 4, p.fill(3, 0.7));
    p.box(10, 52, 46, 20, 2, p.fill(0, 0.55));
    p.box(104, 52, 46, 20, 2, p.fill(0, 0.55));
    p.disc(80, 92, 9, p.grey);
  },
  station: (p) => {
    p.path([[20, 60], [140, 60]]);
    p.box(66, 46, 28, 28, 8, p.grey);
    for (const x of [14, 36, 110, 132]) p.box(x, 24, 16, 72, 2, p.fill(0, 0.5));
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
  sonne: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.7));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + Math.cos(a) * 38, 60 + Math.sin(a) * 38], [80 + Math.cos(a) * 52, 60 + Math.sin(a) * 52]]);
    }
  },
  mond: (p) => {
    p.disc(80, 60, 44, p.grey);
    for (const [x, y, r] of [[66, 46, 9], [96, 70, 12], [70, 82, 6], [100, 40, 5]] as const) p.disc(x, y, r, p.fill(4, 0.25));
  },
  sterne: (p) => {
    p.box(14, 14, 132, 92, 6, p.fill(4, 0.35));
    for (const [x, y] of [[34, 30], [60, 76], [88, 40], [112, 84], [128, 34], [44, 92], [100, 62], [72, 24]] as const) p.disc(x, y, 2.5, p.fill(3, 1));
  },
  galaxie: (p) => {
    p.disc(80, 60, 12, p.fill(3, 0.7));
    for (const s of [1, -1]) p.path([[80, 60 - 14 * s], [112 * 1, 60 - 6 * s], [120, 60 + 18 * s], [92, 60 + 40 * s], [56, 60 + 34 * s]]);
  },
  lampe: (p) => {
    p.path([[40, 40], [104, 30], [104, 90], [40, 80]], p.grey, true);
    p.path([[104, 30], [146, 14], [146, 106], [104, 90]], p.fill(3, 0.3), true);
    p.path([[40, 60], [14, 60], [14, 104]]);
  },
  stoppuhr: (p) => {
    p.disc(80, 66, 42, p.grey);
    p.box(72, 8, 16, 14, 2, p.fill(1, 0.6));
    p.path([[80, 66], [102, 46]]);
  },
  uhr: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.path([[80, 60], [80, 28]]);
    p.path([[80, 60], [104, 70]]);
  },
  lineal: (p) => {
    p.box(8, 48, 144, 24, 3, p.fill(3, 0.3));
    for (let i = 0; i < 14; i++) p.path([[16 + i * 10, 48], [16 + i * 10, i % 5 ? 56 : 62]]);
  },
  taschenlampe: (p) => {
    p.box(18, 50, 76, 22, 8, p.grey);
    p.path([[94, 50], [122, 38], [122, 84], [94, 72]], p.fill(0, 0.45), true);
    p.path([[122, 40], [150, 24]]);
    p.path([[122, 82], [150, 98]]);
  },
  laser: (p) => {
    p.box(20, 48, 90, 26, 6, p.grey);
    p.box(110, 52, 12, 18, 2, p.fill(4, 0.5));
    p.path([[122, 61], [154, 61]], p.fill(1, 1));
  },
  person: (p) => {
    p.disc(80, 24, 14, p.fill(3, 0.5));
    p.box(64, 40, 32, 46, 12, p.fill(0, 0.5));
    p.box(66, 84, 12, 30, 4, p.grey);
    p.box(82, 84, 12, 30, 4, p.grey);
  },
  vorne: (p) => {
    p.disc(80, 22, 13, p.fill(3, 0.5));
    p.box(56, 38, 48, 44, 12, p.fill(0, 0.5));
    p.box(64, 80, 13, 34, 4, p.grey);
    p.box(83, 80, 13, 34, 4, p.grey);
  },
  fahrrad: (p) => {
    p.disc(40, 80, 26);
    p.disc(120, 80, 26);
    p.path([[40, 80], [68, 48], [104, 48], [80, 80], [40, 80], [68, 48]]);
    p.path([[104, 48], [120, 80]]);
    p.path([[60, 38], [76, 38]]);
    p.path([[104, 48], [100, 30], [116, 28]]);
  },
  schuessel: (p) => {
    p.path([[46, 20], [78, 30], [96, 60], [92, 96], [68, 100], [46, 70]], p.grey, true);
    p.path([[72, 58], [126, 44]]);
    p.disc(128, 43, 7, p.fill(1, 0.6));
    p.path([[60, 90], [56, 112], [80, 112]]);
  },
  sanduhr: (p) => {
    p.box(44, 10, 72, 10, 3, p.fill(3, 0.6));
    p.box(44, 100, 72, 10, 3, p.fill(3, 0.6));
    p.path([[54, 20], [106, 20], [84, 60], [106, 100], [54, 100], [76, 60]], p.grey, true);
    p.path([[66, 90], [80, 74], [94, 90], [100, 100], [60, 100]], p.fill(3, 0.7), true);
  },
  auto: (p) => {
    p.path([[18, 82], [20, 60], [44, 56], [62, 36], [108, 36], [126, 58], [148, 64], [148, 82]], p.fill(0, 0.45), true);
    p.disc(46, 84, 14, p.grey);
    p.disc(118, 84, 14, p.grey);
  },
  rakete: (p) => {
    p.path([[30, 46], [96, 46], [140, 60], [96, 74], [30, 74]], p.grey, true);
    p.path([[30, 46], [14, 26], [52, 46]], p.fill(1, 0.6), true);
    p.path([[30, 74], [14, 94], [52, 74]], p.fill(1, 0.6), true);
    p.disc(94, 60, 8, p.fill(0, 0.5));
    p.path([[30, 52], [4, 60], [30, 68]], p.fill(3, 0.8), true);
  },
  blitz: (p) => p.path([[90, 6], [44, 66], [74, 66], [62, 114], [118, 48], [86, 48], [106, 6]], p.fill(3, 0.8), true),
  bahnhofsuhr: (p) => {
    p.path([[80, 4], [80, 22]]);
    p.disc(80, 66, 44, p.grey);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.path([[80 + Math.cos(a) * 34, 66 + Math.sin(a) * 34], [80 + Math.cos(a) * 40, 66 + Math.sin(a) * 40]]);
    }
    p.path([[80, 66], [80, 36]]);
    p.path([[80, 66], [104, 66]]);
  },
  signallampe: (p) => {
    p.box(50, 20, 60, 66, 14, p.grey);
    p.disc(80, 52, 24, p.fill(3, 0.7));
    p.path([[80, 86], [80, 102]]);
    p.box(50, 102, 60, 10, 3, p.grey);
  },
  atomuhr: (p) => {
    p.box(20, 34, 120, 56, 6, p.grey);
    p.box(32, 46, 46, 20, 3, p.fill(2, 0.35));
    for (const x of [96, 112, 128]) p.disc(x, 56, 5, p.fill(0, 0.6));
    p.path([[36, 78], [44, 72], [52, 84], [60, 72], [68, 84], [76, 78]]);
  },
  radioteleskop: (p) => {
    p.path([[24, 30], [66, 62], [128, 58], [140, 30], [84, 36]], p.grey, true);
    p.path([[80, 60], [66, 112], [98, 112]], p.fill(4, 0.3), true);
    p.path([[82, 46], [96, 12]]);
    p.disc(97, 11, 6, p.fill(1, 0.6));
  },
  teleskop: (p) => {
    p.path([[24, 66], [120, 20], [134, 46], [38, 90]], p.grey, true);
    p.path([[120, 20], [134, 46]], p.fill(0, 0.5));
    p.path([[72, 66], [52, 114]]);
    p.path([[72, 66], [96, 114]]);
    p.path([[72, 66], [72, 112]]);
  },
  ring: (p) => {
    p.disc(80, 62, 48, p.fill(0, 0.2));
    p.disc(80, 62, 32, p.grey);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.box(80 + Math.cos(a) * 40 - 6, 62 + Math.sin(a) * 40 - 6, 12, 12, 2, p.fill(1, 0.6));
    }
  },
  helm: (p) => {
    p.disc(80, 58, 46, p.grey);
    p.path([[52, 46], [80, 34], [108, 46], [110, 68], [80, 82], [50, 68]], p.fill(3, 0.45), true);
    p.box(46, 98, 68, 14, 6, p.fill(0, 0.4));
  },
  torte: (p) => {
    p.box(34, 66, 92, 40, 6, p.fill(1, 0.4));
    p.box(34, 60, 92, 14, 6, p.grey);
    for (const x of [56, 80, 104]) {
      p.box(x - 3, 36, 6, 24, 1, p.fill(0, 0.6));
      p.path([[x, 22], [x + 5, 30], [x, 35], [x - 5, 30]], p.fill(3, 0.9), true);
    }
  },
  glasfaser: (p) => {
    for (const [y, c] of [[30, 0], [52, 2], [74, 3]] as const) {
      p.path([[8, y], [60, y + 4], [104, y + 18], [150, y + 16]]);
      p.disc(150, y + 16, 5, p.fill(c, 0.9));
    }
    p.box(8, 34, 26, 44, 6, p.grey);
  },
  sonde: (p) => {
    p.path([[30, 30], [58, 60], [30, 90]], p.grey, true);
    p.box(58, 46, 36, 30, 3, p.fill(3, 0.5));
    p.path([[94, 60], [152, 60]]);
    p.path([[76, 46], [76, 14]]);
    p.path([[76, 76], [88, 108]]);
  },
};
