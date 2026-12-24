/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  thermometer: 'thermometer.webp',
  wasserkocher: 'wasserkocher.webp',
  kuehlschrank: 'kuehlschrank.webp',
  heizluefter: 'heizluefter.webp',
  heizung: 'hausheizung.webp',
  waschmaschine: 'waschmaschine.webp',
  buegeleisen: 'buegeleisen.webp',
  bruecke: 'bruecke.webp',
  widerstand: 'widerstand.webp',
  steckbrett: 'steckbrett.webp',
  messgeraet: 'messgeraet.webp',
  gartenleuchte: 'gartenleuchte.webp',
  sonne: 'sonne.webp',
  mond: 'mond.webp',
  handy: 'handy.webp',
  personenwaage: 'personenwaage.webp',
  digitalwaage: 'digitalwaage.webp',
  gewicht: 'gewicht.webp',
  fahrradrad: 'fahrradrad.webp',
  delfin: 'delfin.webp',
  fledermaus: 'fledermaus.webp',
  stabmagnet: 'stabmagnet.webp',
  haengelampe: 'haengelampe.webp',
  motor: 'ventilator.webp',
  auto: 'auto.webp',
  haustuer: 'haustuer.webp',
  parkhaus: 'parkhaus.webp',
  becherglas: 'becherglas.webp',
  heizplatte: 'heizplatte.webp',
  lineal: 'lineal.webp',
  kraftmesser: 'kraftmesser.webp',
  klingel: 'klingel.webp',
  lautsprecher: 'lautsprecher.webp',
  // eigene Fotos (Runde 154)
  ntc: 'heissleiter.webp',
  pt100: 'platin-messfuehler.webp',
  ldr: 'fotowiderstand.webp',
  thermostat: 'raumthermostat.webp',
  laterne: 'strassenlaterne.webp',
  ultraschall: 'ultraschall-sensormodul.webp',
  parksensor: 'parksensor.webp',
  dms: 'dehnungsmessstreifen.webp',
  reed: 'reedkontakt.webp',
  tacho: 'fahrradcomputer.webp',
  hall: 'hallsensor.webp',
  kuechenwaage: 'kuechenwaage.webp',
  fieber: 'fieberthermometer.webp',
  melder: 'bewegungsmelder.webp',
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


const box3 = (p: Pen): void => {
  p.box(34, 14, 92, 92, 8, p.grey);
  p.box(44, 24, 72, 30, 3, p.fill(0, 0.2));
};
const scale = (p: Pen): void => {
  p.box(24, 56, 112, 42, 10, p.grey);
  p.box(32, 34, 96, 16, 6, p.fill(4, 0.3));
  p.box(58, 68, 44, 18, 3, p.fill(0, 0.2));
};
const legs = (p: Pen, x: number, y: number): void => {
  p.path([[x - 10, y], [x - 10, 112]]);
  p.path([[x + 10, y], [x + 10, 112]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  thermometer: (p) => {
    p.box(72, 8, 16, 84, 8, p.grey);
    p.disc(80, 98, 16, p.fill(1, 0.6));
    p.box(76, 44, 8, 50, 3, p.fill(1, 0.6));
  },
  wasserkocher: (p) => {
    p.path([[52, 108], [60, 34], [108, 34], [116, 108]], p.grey, true);
    p.path([[60, 44], [34, 30], [46, 62]], p.grey);
    p.path([[108, 42], [140, 52], [136, 86], [114, 92]]);
    p.box(70, 22, 28, 12, 5, p.fill(4, 0.3));
  },
  kuehlschrank: (p) => {
    p.box(42, 8, 76, 104, 6, p.grey);
    p.path([[42, 40], [118, 40]]);
    p.path([[104, 52], [104, 74]]);
    p.path([[104, 20], [104, 32]]);
  },
  heizluefter: (p) => {
    p.box(36, 20, 88, 88, 24, p.grey);
    for (let y = 40; y <= 78; y += 9) p.path([[50, y], [110, y]]);
  },
  heizung: (p) => {
    for (let i = 0; i < 6; i++) p.box(24 + i * 20, 30, 14, 70, 7, p.fill(5, 0.2));
    p.path([[14, 44], [146, 44]]);
  },
  waschmaschine: (p) => {
    p.box(36, 8, 88, 104, 6, p.grey);
    p.disc(80, 68, 30, p.fill(0, 0.2));
    p.path([[44, 28], [116, 28]]);
  },
  buegeleisen: (p) => {
    p.path([[14, 90], [146, 90], [130, 56], [60, 46], [30, 66]], p.grey, true);
    p.path([[62, 46], [72, 26], [126, 30], [130, 56]]);
  },
  bruecke: (p) => {
    p.box(6, 34, 148, 14, 2, p.grey);
    for (const x of [30, 80, 130]) p.box(x - 6, 48, 12, 54, 2, p.grey);
  },
  widerstand: (p) => {
    p.path([[8, 60], [46, 60]]);
    p.path([[114, 60], [152, 60]]);
    p.box(46, 44, 68, 32, 12, p.fill(3, 0.4));
    for (const x of [60, 74, 88]) p.path([[x, 45], [x, 75]]);
  },
  steckbrett: (p) => {
    p.box(14, 24, 132, 72, 4, p.grey);
    for (let x = 26; x <= 134; x += 12) for (let y = 36; y <= 84; y += 12) p.disc(x, y, 1.6);
    p.path([[38, 48], [62, 36], [98, 60]]);
    p.box(70, 52, 30, 16, 2, p.fill(4, 0.6));
  },
  messgeraet: (p) => {
    p.box(28, 14, 104, 92, 8, p.grey);
    p.disc(80, 66, 34, p.fill(0, 0.12));
    p.path([[80, 70], [98, 46]]);
  },
  gartenleuchte: (p) => {
    p.box(58, 18, 44, 12, 4, p.fill(4, 0.6));
    p.path([[62, 30], [98, 30], [90, 62], [70, 62]], p.fill(3, 0.5), true);
    p.path([[80, 62], [80, 112]]);
  },
  sonne: (p) => {
    p.disc(80, 60, 36, p.fill(3, 0.75));
    for (let a = 0; a < 8; a++) {
      const w = (a * Math.PI) / 4;
      p.path([[80 + 42 * Math.cos(w), 60 + 42 * Math.sin(w)], [80 + 54 * Math.cos(w), 60 + 54 * Math.sin(w)]]);
    }
  },
  mond: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.disc(64, 46, 9, p.fill(4, 0.3));
    p.disc(96, 74, 12, p.fill(4, 0.3));
  },
  handy: (p) => {
    p.box(56, 8, 48, 104, 8, p.grey);
    p.box(61, 18, 38, 80, 2, p.fill(0, 0.2));
  },
  personenwaage: (p) => {
    p.path([[20, 90], [40, 40], [120, 40], [140, 90]], p.grey, true);
    p.box(62, 46, 36, 14, 2, p.fill(0, 0.3));
  },
  digitalwaage: scale,
  gewicht: (p) => {
    p.box(56, 40, 48, 66, 6, p.fill(3, 0.45));
    p.box(72, 26, 16, 14, 3, p.fill(3, 0.45));
    p.path([[80, 26], [80, 14], [90, 14], [90, 20]]);
  },
  fahrradrad: (p) => {
    p.disc(80, 60, 48);
    p.disc(80, 60, 6, p.grey);
    for (let a = 0; a < 10; a++) {
      const w = (a * Math.PI) / 5;
      p.path([[80, 60], [80 + 46 * Math.cos(w), 60 + 46 * Math.sin(w)]]);
    }
  },
  delfin: (p) => {
    p.path([[20, 90], [44, 50], [84, 34], [104, 16], [106, 36], [146, 46], [112, 56], [80, 66], [48, 76], [40, 100], [34, 82]], p.fill(0, 0.35), true);
    p.disc(122, 45, 2, p.fill(4, 0.9));
  },
  fledermaus: (p) => {
    p.path([[10, 40], [40, 34], [66, 54], [80, 44], [94, 54], [120, 34], [150, 40], [128, 78], [106, 66], [92, 86], [80, 72], [68, 86], [54, 66], [32, 78]], p.fill(4, 0.45), true);
  },
  stabmagnet: (p) => {
    p.box(16, 46, 64, 28, 2, p.fill(1, 0.7));
    p.box(80, 46, 64, 28, 2, p.fill(2, 0.7));
  },
  haengelampe: (p) => {
    p.path([[80, 6], [80, 44]]);
    p.path([[38, 82], [62, 44], [98, 44], [122, 82]], p.fill(4, 0.6), true);
    p.disc(80, 86, 10, p.fill(3, 0.8));
  },
  motor: (p) => {
    p.box(52, 22, 56, 54, 16, p.grey);
    p.disc(80, 49, 9, p.fill(4, 0.6));
    p.box(68, 76, 24, 26, 2, p.fill(3, 0.6));
    p.box(36, 102, 88, 12, 3, p.fill(3, 0.6));
  },
  auto: (p) => {
    p.path([[14, 84], [20, 62], [48, 58], [64, 34], [110, 34], [130, 58], [148, 64], [146, 84]], p.fill(0, 0.4), true);
    p.disc(44, 86, 14, p.grey);
    p.disc(116, 86, 14, p.grey);
  },
  haustuer: (p) => {
    p.box(50, 6, 60, 108, 2, p.fill(1, 0.4));
    p.box(60, 18, 40, 34, 2);
    p.box(60, 64, 40, 38, 2);
    p.disc(100, 60, 3, p.fill(3, 0.9));
  },
  parkhaus: (p) => {
    p.box(12, 26, 136, 12, 2, p.grey);
    p.path([[24, 38], [24, 100]]);
    p.path([[136, 38], [136, 100]]);
    p.path([[12, 102], [148, 102]]);
    p.disc(80, 46, 6, p.fill(2, 0.8));
  },
  becherglas: (p) => {
    p.path([[44, 16], [50, 20], [50, 108], [112, 108], [112, 16]]);
    p.box(50, 58, 62, 50, 2, p.fill(0, 0.2));
  },
  heizplatte: (p) => {
    p.box(18, 62, 124, 30, 5, p.grey);
    p.box(24, 52, 112, 10, 3, p.fill(4, 0.6));
    p.disc(122, 77, 7);
  },
  lineal: (p) => {
    p.box(12, 48, 136, 26, 2, p.fill(3, 0.45));
    for (let x = 20; x <= 140; x += 10) p.path([[x, 48], [x, x % 20 ? 58 : 62]]);
  },
  kraftmesser: (p) => {
    p.disc(80, 14, 8);
    p.box(68, 22, 24, 74, 6, p.grey);
    p.path([[72, 40], [88, 46], [72, 52], [88, 58], [72, 64]]);
    p.path([[80, 96], [80, 112], [90, 112]]);
  },
  klingel: (p) => {
    p.disc(80, 42, 34, p.fill(3, 0.6));
    p.box(58, 78, 44, 34, 3, p.grey);
  },
  lautsprecher: (p) => {
    p.box(48, 8, 64, 104, 6, p.grey);
    p.disc(80, 34, 12, p.fill(4, 0.6));
    p.disc(80, 80, 24, p.fill(4, 0.6));
  },
  ntc: (p) => {
    p.disc(80, 40, 24, p.fill(4, 0.75));
    legs(p, 80, 62);
  },
  pt100: (p) => {
    p.box(14, 52, 100, 18, 8, p.grey);
    p.box(112, 54, 20, 14, 3, p.fill(4, 0.6));
    p.path([[132, 61], [152, 61], [146, 90]]);
  },
  ldr: (p) => {
    p.disc(80, 46, 30, p.fill(1, 0.35));
    p.path([[62, 34], [98, 34], [98, 42], [62, 42], [62, 50], [98, 50], [98, 58], [62, 58]]);
    legs(p, 80, 76);
  },
  thermostat: (p) => {
    p.box(36, 14, 88, 92, 12, p.grey);
    p.disc(80, 62, 28, p.fill(0, 0.2));
    p.path([[80, 62], [96, 46]]);
  },
  laterne: (p) => {
    p.path([[58, 114], [58, 26], [96, 18]]);
    p.path([[88, 14], [128, 18], [122, 34], [92, 30]], p.fill(4, 0.5), true);
    p.path([[96, 34], [116, 36]]);
  },
  ultraschall: (p) => {
    p.box(18, 28, 124, 62, 4, p.fill(0, 0.3));
    p.disc(52, 59, 22, p.grey);
    p.disc(108, 59, 22, p.grey);
    p.disc(52, 59, 10, p.fill(4, 0.5));
    p.disc(108, 59, 10, p.fill(4, 0.5));
    for (const x of [62, 74, 86, 98]) p.path([[x, 90], [x, 110]]);
  },
  parksensor: (p) => {
    p.path([[10, 40], [150, 34], [146, 90], [14, 96]], p.fill(0, 0.3), true);
    for (const x of [42, 80, 118]) p.disc(x, 66, 9, p.fill(4, 0.7));
  },
  dms: (p) => {
    p.box(30, 28, 100, 64, 4, p.fill(3, 0.3));
    p.path([[48, 104], [56, 80], [56, 40], [64, 40], [64, 76], [72, 76], [72, 40], [80, 40], [80, 76], [88, 76], [88, 40], [96, 40], [96, 76], [104, 76], [104, 40], [104, 80], [112, 104]]);
  },
  reed: (p) => {
    p.box(34, 46, 92, 28, 14, p.fill(0, 0.15));
    p.path([[8, 60], [84, 58]]);
    p.path([[152, 60], [76, 64]]);
  },
  tacho: (p) => {
    box3(p);
    p.disc(80, 82, 12, p.fill(1, 0.5));
  },
  hall: (p) => {
    p.box(56, 22, 48, 48, 4, p.fill(4, 0.8));
    for (const x of [66, 80, 94]) p.path([[x, 70], [x, 110]]);
  },
  kuechenwaage: scale,
  fieber: (p) => {
    p.path([[16, 72], [100, 46], [140, 40], [148, 52], [112, 68], [24, 84]], p.grey, true);
    p.box(84, 54, 30, 12, 3, p.fill(2, 0.35));
  },
  melder: (p) => {
    p.box(46, 16, 68, 88, 16, p.grey);
    p.disc(80, 70, 26, p.fill(0, 0.15));
    for (const x of [68, 80, 92]) p.path([[x, 50], [x, 90]]);
  },
};
