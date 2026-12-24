/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  schulmodul: 'solarmodul.webp',
  panel: 'solarpanel.webp',
  zelle: 'solarzelle.webp',
  wafer: 'siliciumscheibe.webp',
  gartenleuchte: 'gartenleuchte.webp',
  netzgeraet: 'netzgeraet.webp',
  widerstand: 'widerstand.webp',
  gluehlampe: 'gluehlampe.webp',
  halogen: 'halogenlampe.webp',
  batterie: 'batterie.webp',
  autobatterie: 'autobatterie.webp',
  sonne: 'sonne.webp',
  wolken: 'wolkenhimmel.webp',
  winter: 'winterlandschaft.webp',
  speicher: 'batteriespeicher.webp',
  mast: 'hochspannungsmast.webp',
  eauto: 'e-auto.webp',
  ladegeraet: 'ladegeraet.webp',
  haus: 'haus.webp',
  thermometer: 'thermometer.webp',
  motor: 'elektromotor.webp',
  // eigene Fotos (Runde 156)
  balkon: 'balkonkraftwerk.webp',
  dach: 'dachanlage.webp',
  wechselrichter: 'wechselrichter.webp',
  zaehler: 'stromzaehler.webp',
  schieber: 'schiebewiderstand.webp',
  schornstein: 'schornstein-dach.webp',
  laub: 'laub-auf-modul.webp',
  dose: 'anschlussdose.webp',
  rechner: 'solarrechner.webp',
  powerbank: 'solar-powerbank.webp',
  automat: 'parkscheinautomat.webp',
  satellit: 'satellit-solarfluegel.webp',
  neigung: 'neigungsmesser.webp',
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


const cells = (p: Pen, x: number, y: number, w: number, h: number, cols: number, rows: number, color: string): void => {
  p.box(x - 3, y - 3, w + 6, h + 6, 3, p.grey);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) p.box(x + (c * w) / cols + 1, y + (r * h) / rows + 1, w / cols - 2, h / rows - 2, 1, color);
};
const lamp = (p: Pen, color: string): void => {
  p.disc(80, 46, 34, color);
  p.box(66, 80, 28, 26, 3, p.grey);
};
const car = (p: Pen, color: string): void => {
  p.path([[14, 82], [20, 62], [50, 58], [66, 38], [112, 40], [134, 60], [148, 66], [148, 82]], color, true);
  p.disc(46, 84, 14, p.grey);
  p.disc(118, 84, 14, p.grey);
};
const accu = (p: Pen, color: string): void => {
  p.box(34, 38, 92, 66, 8, color);
  p.box(48, 26, 14, 12, 2, p.grey);
  p.box(98, 26, 14, 12, 2, p.grey);
  p.path([[50, 56], [62, 56]]);
  p.path([[98, 56], [110, 56]]);
  p.path([[104, 50], [104, 62]]);
};
const house = (p: Pen): void => {
  p.path([[24, 56], [80, 16], [136, 56]], p.fill(1, 0.45), true);
  p.box(36, 56, 88, 50, 2, p.grey);
  p.box(70, 74, 20, 32, 2, p.fill(3, 0.45));
};
const device = (p: Pen): void => {
  p.box(26, 26, 108, 70, 8, p.grey);
  p.box(40, 36, 80, 24, 3, p.fill(2, 0.3));
  p.disc(56, 78, 7, p.fill(1, 0.7));
  p.disc(104, 78, 7, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  schulmodul: (p) => {
    cells(p, 36, 24, 92, 60, 3, 2, p.fill(0, 0.55));
    p.path([[60, 87], [56, 110]]);
    p.path([[100, 87], [106, 110]]);
  },
  panel: (p) => {
    cells(p, 16, 30, 128, 56, 4, 2, p.fill(0, 0.55));
    p.path([[34, 89], [34, 108]]);
    p.path([[126, 89], [126, 108]]);
  },
  zelle: (p) => {
    p.path([[46, 20], [114, 20], [128, 34], [128, 90], [114, 104], [46, 104], [32, 90], [32, 34]], p.fill(0, 0.6), true);
    p.path([[62, 20], [62, 104]]);
    p.path([[98, 20], [98, 104]]);
  },
  wafer: (p) => {
    p.disc(80, 60, 48, p.fill(4, 0.3));
    p.path([[54, 100], [106, 100]]);
  },
  gartenleuchte: (p) => {
    p.path([[56, 16], [104, 16], [112, 28], [48, 28]], p.grey, true);
    p.path([[60, 28], [66, 60], [94, 60], [100, 28]], p.fill(3, 0.5), true);
    p.box(76, 60, 8, 40, 1, p.grey);
    p.path([[76, 100], [80, 116], [84, 100]]);
  },
  netzgeraet: device,
  widerstand: (p) => {
    p.path([[8, 60], [44, 60]]);
    p.path([[116, 60], [152, 60]]);
    p.box(44, 46, 72, 28, 10, p.fill(3, 0.35));
    for (const x of [58, 72, 86]) p.path([[x, 46], [x, 74]]);
  },
  gluehlampe: (p) => {
    lamp(p, p.fill(3, 0.3));
    p.path([[70, 76], [72, 46], [76, 54], [80, 44], [84, 54], [88, 46], [90, 76]]);
  },
  halogen: (p) => {
    lamp(p, p.fill(3, 0.2));
    p.box(72, 34, 16, 34, 4, p.fill(3, 0.6));
  },
  batterie: (p) => accu(p, p.grey),
  autobatterie: (p) => accu(p, p.fill(4, 0.3)),
  sonne: (p) => {
    p.disc(80, 60, 42, p.fill(3, 0.75));
    for (let a = 0; a < 8; a++) {
      const w = (a * Math.PI) / 4;
      p.path([[80 + 47 * Math.cos(w), 60 + 47 * Math.sin(w)], [80 + 57 * Math.cos(w), 60 + 57 * Math.sin(w)]]);
    }
  },
  wolken: (p) => {
    p.box(8, 12, 144, 96, 6, p.fill(0, 0.25));
    for (const [x, y, r] of [[56, 62, 18], [78, 52, 22], [102, 64, 17], [112, 34, 9], [126, 36, 11]] as const) p.disc(x, y, r, p.grey);
  },
  winter: (p) => {
    p.box(8, 12, 144, 96, 6, p.fill(0, 0.18));
    p.path([[8, 82], [50, 74], [100, 86], [152, 76]]);
    p.path([[46, 76], [46, 40], [34, 30]]);
    p.path([[46, 52], [60, 38]]);
  },
  speicher: (p) => {
    p.box(12, 30, 136, 66, 4, p.grey);
    for (let x = 38; x < 140; x += 26) p.path([[x, 30], [x, 96]]);
    p.box(20, 40, 10, 16, 2, p.fill(2, 0.7));
  },
  mast: (p) => {
    p.path([[50, 112], [74, 14], [86, 14], [110, 112]]);
    for (const y of [28, 48]) p.path([[36, y], [124, y]]);
    p.path([[62, 64], [101, 82], [54, 96]]);
  },
  eauto: (p) => car(p, p.fill(0, 0.35)),
  ladegeraet: device,
  haus: house,
  thermometer: (p) => {
    p.box(72, 10, 16, 80, 8, p.grey);
    p.disc(80, 96, 16, p.fill(1, 0.8));
    p.box(76, 44, 8, 44, 3, p.fill(1, 0.8));
  },
  motor: (p) => {
    p.box(36, 38, 80, 46, 10, p.grey);
    p.box(116, 56, 28, 10, 2, p.grey);
    p.path([[52, 38], [52, 84]]);
  },
  balkon: (p) => {
    p.path([[10, 40], [150, 40]]);
    for (let x = 18; x <= 146; x += 16) p.path([[x, 40], [x, 108]]);
    p.path([[10, 108], [150, 108]]);
    cells(p, 26, 52, 50, 46, 3, 3, p.fill(0, 0.6));
    cells(p, 86, 52, 50, 46, 3, 3, p.fill(0, 0.6));
  },
  dach: (p) => {
    house(p);
    p.path([[88, 28], [124, 54], [116, 54], [82, 30]], p.fill(0, 0.8), true);
    p.path([[72, 28], [36, 54], [44, 54], [78, 30]], p.fill(0, 0.8), true);
  },
  wechselrichter: (p) => {
    p.box(40, 14, 80, 92, 8, p.grey);
    p.box(56, 28, 48, 24, 3, p.fill(2, 0.3));
    p.path([[58, 70], [68, 62], [78, 70], [88, 78], [98, 70]]);
    p.path([[62, 106], [62, 116]]);
    p.path([[98, 106], [98, 116]]);
  },
  zaehler: (p) => {
    p.box(36, 10, 88, 100, 8, p.grey);
    p.box(48, 24, 64, 26, 3, p.fill(2, 0.3));
    p.path([[54, 74], [78, 74], [72, 68]]);
    p.path([[106, 90], [82, 90], [88, 96]]);
  },
  schieber: (p) => {
    p.box(16, 62, 128, 24, 8, p.fill(3, 0.25));
    for (let x = 26; x < 140; x += 8) p.path([[x, 62], [x + 4, 86]]);
    p.path([[16, 40], [144, 40]]);
    p.box(70, 30, 20, 32, 3, p.grey);
    p.path([[20, 86], [20, 104]]);
    p.path([[140, 86], [140, 104]]);
  },
  schornstein: (p) => {
    p.path([[10, 108], [10, 72], [150, 38], [150, 108]], p.fill(1, 0.3), true);
    p.box(40, 24, 24, 42, 2, p.fill(1, 0.6));
    p.path([[72, 62], [140, 45], [140, 72], [72, 89]], p.fill(0, 0.6), true);
  },
  laub: (p) => {
    cells(p, 22, 28, 116, 64, 4, 2, p.fill(0, 0.55));
    p.path([[58, 62], [82, 40], [112, 52], [96, 76], [70, 78]], p.fill(3, 0.85), true);
    p.path([[58, 62], [100, 58]]);
  },
  dose: (p) => {
    p.box(28, 34, 104, 56, 6, p.grey);
    for (const x of [46, 72, 98]) {
      p.path([[x, 52], [x, 72], [x + 16, 62]], p.fill(4, 0.6), true);
      p.path([[x + 16, 52], [x + 16, 72]]);
    }
    p.path([[44, 90], [30, 112]]);
    p.path([[116, 90], [130, 112]]);
  },
  rechner: (p) => {
    p.box(46, 8, 68, 106, 8, p.grey);
    cells(p, 60, 18, 40, 12, 4, 1, p.fill(0, 0.6));
    p.box(56, 38, 48, 20, 2, p.fill(2, 0.3));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p.box(57 + c * 17, 66 + r * 14, 12, 9, 2);
  },
  powerbank: (p) => {
    p.box(36, 16, 88, 92, 12, p.grey);
    cells(p, 48, 28, 64, 56, 2, 3, p.fill(0, 0.6));
    p.disc(80, 98, 4, p.fill(2, 0.8));
  },
  automat: (p) => {
    p.box(52, 36, 56, 78, 5, p.grey);
    p.path([[44, 26], [112, 8], [118, 18], [50, 36]], p.fill(0, 0.6), true);
    p.box(62, 46, 36, 20, 2, p.fill(2, 0.3));
    p.box(68, 78, 24, 6, 1);
  },
  satellit: (p) => {
    p.box(64, 42, 32, 36, 3, p.fill(3, 0.4));
    cells(p, 8, 48, 44, 24, 4, 2, p.fill(0, 0.65));
    cells(p, 108, 48, 44, 24, 4, 2, p.fill(0, 0.65));
    p.path([[52, 60], [64, 60]]);
    p.path([[96, 60], [108, 60]]);
    // Antennenschüssel nach unten zur Erde
    p.path([[80, 78], [80, 88]]);
    p.path([[66, 98], [72, 90], [88, 90], [94, 98]], p.grey, true);
  },
  neigung: (p) => {
    p.path([[16, 100], [144, 100], [144, 42]], p.fill(0, 0.2), true);
    p.box(64, 52, 40, 24, 4, p.grey);
    p.disc(84, 64, 7, p.fill(2, 0.6));
  },
};
