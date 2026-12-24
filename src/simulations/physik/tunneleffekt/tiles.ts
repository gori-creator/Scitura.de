/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';
import type { Txt } from './tasks';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  chip: 'chip.webp',
  wafer: 'siliciumscheibe.webp',
  lupe: 'lupe.webp',
  oszi: 'oszilloskop.webp',
  sonne: 'sonne.webp',
  uranerz: 'uranerz.webp',
  zaehlrohr: 'zaehlrohr.webp',
  goldfolie: 'goldfolie.webp',
  berg: 'berg.webp',
  fussball: 'fussball.webp',
  handy: 'handy.webp',
  steckbrett: 'steckbrett.webp',
  sdkarte: 'speicherkarte.webp',
  laptop: 'laptop.webp',
  kamera: 'kamera.webp',
  germanium: 'germanium.webp',
  graphit: 'graphit.webp',
  gold: 'goldbarren.webp',
  kupfer: 'kupferdraht.webp',
  wolfram: 'wolfram.webp',
  papier: 'papier.webp',
  blei: 'bleiblock.webp',
  tennis: 'tennis.webp',
  salz: 'salzkristall.webp',
  batterie: 'batterie.webp',
  // eigene Fotos (Runde 158)
  rampe: 'skateboard-rampe.webp',
  murmelbahn: 'murmelbahn.webp',
  rtm: 'rtm-geraet.webp',
  spitze: 'wolframspitze.webp',
  vakuum: 'vakuumkammer.webp',
  piezo: 'piezoelement.webp',
  usbstick: 'usb-stick.webp',
  ssd: 'ssd.webp',
  diode: 'tunneldiode.webp',
  gluehstrumpf: 'gluehstrumpf.webp',
  granit: 'granitstein.webp',
  tokamak: 'tokamak.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Shot {
  key: ImageKey;
  caption: Txt;
}

const t = (de: string, en: string): Txt => ({ de, en });
/** Bildunterschriften; die Kachel darf keine Lösung verraten. */
export const CAPTIONS: Record<ImageKey, Txt> = {
  chip: t('Mikrochip', 'microchip'),
  wafer: t('Siliciumscheibe', 'silicon wafer'),
  lupe: t('genau hinsehen', 'look closely'),
  oszi: t('Signal messen', 'measuring a signal'),
  sonne: t('die Sonne', 'the Sun'),
  uranerz: t('Uranerz', 'uranium ore'),
  zaehlrohr: t('Zählrohr', 'Geiger tube'),
  goldfolie: t('Goldfolie', 'gold foil'),
  berg: t('ein Berg', 'a mountain'),
  fussball: t('Ball', 'ball'),
  handy: t('Handy', 'phone'),
  steckbrett: t('Schaltung', 'circuit'),
  sdkarte: t('Speicherkarte', 'memory card'),
  laptop: t('Laptop', 'laptop'),
  kamera: t('Kamera', 'camera'),
  germanium: t('Germanium', 'germanium'),
  graphit: t('Graphit', 'graphite'),
  gold: t('Gold', 'gold'),
  kupfer: t('Kupfer', 'copper'),
  wolfram: t('Wolfram', 'tungsten'),
  papier: t('ein Blatt Papier', 'a sheet of paper'),
  blei: t('Blei', 'lead'),
  tennis: t('Tennisschläger', 'tennis racket'),
  salz: t('Kristallgitter', 'crystal lattice'),
  batterie: t('Spannungsquelle', 'power source'),
  rampe: t('Rampe mit Skateboard', 'ramp with skateboard'),
  murmelbahn: t('Murmelbahn', 'marble run'),
  rtm: t('Rastertunnelmikroskop', 'scanning tunnelling microscope'),
  spitze: t('feine Wolframspitze', 'sharp tungsten tip'),
  vakuum: t('Vakuumkammer', 'vacuum chamber'),
  piezo: t('Piezokristall', 'piezo crystal'),
  usbstick: t('USB-Stick', 'USB stick'),
  ssd: t('SSD-Speicher', 'solid-state drive'),
  diode: t('Tunneldiode', 'tunnel diode'),
  gluehstrumpf: t('Gas-Glühstrumpf', 'gas mantle'),
  granit: t('Granit', 'granite'),
  tokamak: t('Fusionsanlage', 'fusion device'),
};

export const shot = (key: ImageKey, caption?: Txt): Shot => ({ key, caption: caption ?? CAPTIONS[key] });

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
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

const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 4, 12).length) * 15 + 5 : 0);

/** Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die Reihe. */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Shot[], maxH = 180): number {
  const avail = bottom - y;
  if (avail < 62 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 112)));
  const tw = Math.min(260, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption[v.lang], tw)));
  const withCaption = avail - capH >= 50;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, withCaption ? p.caption[v.lang] : ''));
  return h;
}

/** Mehrere Fotoreihen, solange Platz ist; am Handy bleibt meist eine Reihe. */
export function photoGrid(v: View, x: number, y: number, w: number, bottom: number, list: readonly Shot[], maxH = 180): number {
  const per = Math.max(1, Math.min(4, Math.floor((w + 8) / 112)));
  const avail = bottom - y;
  const rows = Math.max(1, Math.min(Math.ceil(list.length / per), Math.floor((avail + 8) / 126)));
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

const lump = (p: Pen, color: string): void => {
  p.path([[30, 92], [22, 66], [46, 36], [84, 24], [120, 40], [140, 72], [126, 96], [78, 104]], color, true);
  p.path([[46, 36], [72, 62], [120, 40]]);
  p.path([[72, 62], [78, 104]]);
};
const bar = (p: Pen, color: string): void => p.path([[24, 80], [52, 46], [136, 46], [128, 80], [110, 88], [32, 88]], color, true);
const chipShape = (p: Pen): void => {
  p.box(36, 34, 88, 52, 4, p.fill(4, 0.55));
  for (let k = 0; k < 6; k++) {
    p.path([[44 + k * 14, 34], [44 + k * 14, 20]]);
    p.path([[44 + k * 14, 86], [44 + k * 14, 100]]);
  }
};
const phone = (p: Pen): void => {
  p.box(54, 10, 52, 100, 10, p.grey);
  p.box(60, 20, 40, 76, 3, p.fill(0, 0.2));
};
const coil = (p: Pen, color: string): void => {
  for (let k = 0; k < 4; k++) p.disc(80, 60, 40 - k * 6);
  p.disc(80, 60, 14, color);
  p.path([[116, 46], [146, 22]]);
};
const card = (p: Pen): void => {
  p.path([[48, 14], [98, 14], [112, 30], [112, 106], [48, 106]], p.grey, true);
  for (let k = 0; k < 5; k++) p.box(56 + k * 10, 22, 6, 16, 1, p.fill(3, 0.7));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  chip: chipShape,
  wafer: (p) => {
    p.disc(80, 60, 48, p.fill(4, 0.3));
    for (let k = -2; k <= 2; k++) {
      p.path([[80 + k * 16, 16], [80 + k * 16, 104]]);
      p.path([[36, 60 + k * 16], [124, 60 + k * 16]]);
    }
  },
  lupe: (p) => {
    p.disc(68, 50, 32, p.fill(0, 0.18));
    p.path([[91, 73], [124, 106]]);
  },
  oszi: (p) => {
    p.box(18, 28, 124, 70, 6, p.grey);
    p.box(28, 38, 68, 48, 2, p.fill(2, 0.2));
    p.path([[30, 62], [42, 46], [54, 78], [66, 46], [78, 78], [94, 62]]);
    p.disc(114, 52, 7);
    p.disc(114, 76, 7);
  },
  sonne: (p) => {
    p.disc(80, 60, 44, p.fill(3, 0.75));
    for (let a = 0; a < 8; a++) {
      const w = (a * Math.PI) / 4;
      p.path([[80 + 49 * Math.cos(w), 60 + 49 * Math.sin(w)], [80 + 58 * Math.cos(w), 60 + 58 * Math.sin(w)]]);
    }
  },
  uranerz: (p) => {
    lump(p, p.fill(4, 0.55));
    p.disc(56, 56, 6, p.fill(2, 0.8));
    p.disc(108, 72, 8, p.fill(2, 0.8));
  },
  zaehlrohr: (p) => {
    p.box(20, 40, 70, 56, 6, p.grey);
    p.box(30, 50, 50, 20, 2, p.fill(2, 0.25));
    p.box(108, 24, 24, 78, 10, p.grey);
    p.path([[90, 70], [100, 110], [118, 102]]);
  },
  goldfolie: (p) => p.path([[24, 40], [72, 26], [138, 38], [128, 90], [70, 100], [30, 84]], p.fill(3, 0.6), true),
  berg: (p) => {
    p.path([[10, 100], [62, 24], [90, 62], [106, 44], [150, 100]], p.grey, true);
    p.path([[48, 44], [62, 24], [76, 44], [68, 40], [60, 48]], p.fill(0, 0.3), true);
  },
  fussball: (p) => {
    p.disc(80, 60, 44, p.grey);
    p.path([[80, 42], [98, 55], [91, 76], [69, 76], [62, 55]], p.fill(4, 0.7), true);
    for (const [a, b] of [[80, 16], [122, 46], [106, 96], [54, 96], [38, 46]] as const) p.path([[80 + (a - 80) * 0.42, 60 + (b - 60) * 0.42], [a, b]]);
  },
  handy: phone,
  steckbrett: (p) => {
    p.box(16, 30, 128, 66, 4, p.grey);
    for (let x = 26; x <= 134; x += 12) for (let y = 40; y <= 86; y += 15) p.disc(x, y, 1.6);
    p.box(60, 52, 40, 20, 2, p.fill(4, 0.7));
    p.path([[30, 40], [44, 16], [96, 16], [110, 40]]);
  },
  sdkarte: card,
  laptop: (p) => {
    p.box(34, 22, 92, 62, 4, p.fill(0, 0.3));
    p.path([[14, 98], [34, 84], [126, 84], [146, 98]], p.grey, true);
  },
  kamera: (p) => {
    p.box(18, 38, 124, 66, 8, p.grey);
    p.box(36, 26, 34, 14, 3, p.grey);
    p.disc(92, 70, 24, p.fill(4, 0.4));
    p.disc(92, 70, 13, p.fill(0, 0.5));
  },
  germanium: (p) => lump(p, p.fill(4, 0.2)),
  graphit: (p) => lump(p, p.fill(4, 0.75)),
  gold: (p) => bar(p, p.fill(3, 0.75)),
  kupfer: (p) => coil(p, p.fill(3, 0.5)),
  wolfram: (p) => {
    p.path([[24, 66], [104, 30], [118, 54], [38, 90]], p.fill(4, 0.45), true);
    p.disc(111, 42, 13, p.fill(4, 0.3));
    p.box(106, 68, 30, 30, 2, p.fill(4, 0.5));
  },
  papier: (p) => p.path([[20, 68], [70, 30], [142, 52], [92, 94]], p.grey, true),
  blei: (p) => {
    p.box(46, 34, 56, 70, 3, p.fill(4, 0.5));
    p.path([[46, 34], [66, 18], [122, 18], [102, 34]], p.fill(4, 0.3), true);
    p.path([[122, 18], [122, 88], [102, 104]], p.fill(4, 0.6));
  },
  tennis: (p) => {
    p.disc(62, 46, 32, p.fill(0, 0.15));
    p.path([[84, 68], [128, 108]]);
    p.disc(114, 46, 14, p.fill(3, 0.8));
    for (let k = -2; k <= 2; k++) p.path([[62 + k * 11, 18], [62 + k * 11, 74]]);
  },
  salz: (p) => {
    p.box(38, 36, 62, 62, 2, p.fill(0, 0.15));
    p.path([[38, 36], [62, 16], [124, 16], [100, 36]], p.fill(0, 0.25), true);
    p.path([[124, 16], [124, 76], [100, 98]], p.fill(0, 0.3));
  },
  batterie: (p) => {
    p.box(40, 30, 80, 80, 6, p.fill(4, 0.45));
    p.box(52, 16, 14, 14, 2, p.fill(3, 0.8));
    p.box(94, 16, 14, 14, 2, p.fill(3, 0.8));
  },
  rampe: (p) => {
    p.path([[10, 40], [34, 40], [52, 80], [80, 94], [108, 80], [126, 40], [150, 40], [150, 106], [10, 106]], p.fill(3, 0.3), true);
    p.box(64, 76, 34, 8, 4, p.fill(1, 0.7));
    p.disc(71, 89, 4, p.fill(4, 0.9));
    p.disc(91, 89, 4, p.fill(4, 0.9));
  },
  murmelbahn: (p) => {
    p.path([[10, 40], [50, 80], [80, 56], [112, 92], [150, 92]]);
    p.path([[30, 106], [30, 66]]);
    p.path([[130, 106], [130, 92]]);
    p.disc(26, 46, 9, p.fill(0, 0.8));
  },
  rtm: (p) => {
    p.box(24, 86, 112, 20, 4, p.grey);
    p.box(40, 70, 80, 16, 3, p.fill(4, 0.3));
    p.box(30, 20, 14, 66, 2, p.grey);
    p.box(30, 20, 70, 12, 2, p.grey);
    p.path([[74, 32], [90, 32], [82, 68]], p.fill(4, 0.8), true);
  },
  spitze: (p) => {
    p.path([[54, 10], [106, 10], [106, 44], [80, 108], [54, 44]], p.fill(4, 0.45), true);
    p.path([[54, 44], [106, 44]]);
  },
  vakuum: (p) => {
    p.disc(80, 58, 42, p.grey);
    p.disc(80, 58, 22, p.fill(0, 0.3));
    for (let a = 0; a < 6; a++) {
      const w = (a * Math.PI) / 3;
      p.disc(80 + 34 * Math.cos(w), 58 + 34 * Math.sin(w), 4, p.fill(4, 0.8));
    }
    p.box(56, 100, 48, 10, 3, p.grey);
  },
  piezo: (p) => {
    p.disc(80, 60, 42, p.fill(3, 0.45));
    p.disc(80, 60, 30, p.grey);
    p.path([[104, 40], [140, 16]]);
    p.path([[108, 72], [144, 92]]);
  },
  usbstick: (p) => {
    p.box(26, 44, 80, 32, 6, p.fill(0, 0.45));
    p.box(106, 48, 34, 24, 2, p.grey);
    p.box(116, 54, 8, 4, 0);
    p.box(116, 64, 8, 4, 0);
  },
  ssd: (p) => {
    p.box(30, 20, 100, 80, 7, p.grey);
    p.box(46, 36, 68, 48, 3, p.fill(4, 0.25));
    for (const [a, b] of [[38, 28], [122, 28], [38, 92], [122, 92]] as const) p.disc(a, b, 3);
  },
  diode: (p) => {
    p.disc(80, 46, 28, p.grey);
    p.disc(80, 46, 18, p.fill(4, 0.3));
    p.path([[68, 72], [68, 108]]);
    p.path([[92, 72], [92, 108]]);
  },
  gluehstrumpf: (p) => {
    p.path([[60, 20], [100, 20], [112, 70], [80, 100], [48, 70]], p.fill(3, 0.2), true);
    for (let k = 1; k < 5; k++) p.path([[60 - k * 2, 20 + k * 14], [100 + k * 2, 20 + k * 14]]);
    p.path([[80, 4], [80, 20]]);
  },
  granit: (p) => {
    lump(p, p.fill(1, 0.2));
    for (const [a, b] of [[48, 56], [70, 82], [96, 52], [112, 78], [82, 40], [58, 90]] as const) p.disc(a, b, 4, p.fill(4, 0.6));
  },
  tokamak: (p) => {
    p.disc(80, 60, 48, p.grey);
    p.disc(80, 60, 18, p.fill(4, 0.3));
    p.g.save();
    p.g.lineWidth = 9;
    p.g.strokeStyle = p.fill(5, 0.8);
    p.g.beginPath();
    p.g.arc(80, 60, 33, 0, Math.PI * 2);
    p.g.stroke();
    p.g.restore();
  },
};
